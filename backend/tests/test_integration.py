"""
Test d'intégration — couche base de données réelle (PostgreSQL + pgvector).
--------------------------------------------------------------------------
Exécute pour de vrai :
  • les requêtes asyncpg de auth.py (guest / register / login / me) ;
  • le SQL du retriever (cast `::vector`, opérateur cosinus `<=>`, index HNSW),
    avec un embedding STUB (déterministe, sans appel réseau Google).

Ce qui N'EST PAS couvert ici (→ test e2e manuel avec clé Google) : l'appel réel
à gemini-embedding-001 et la génération Mistral.

    DATABASE_URL=postgresql://postgres@localhost:5432/ramai \
        python tests/test_integration.py

Si la base est injoignable, le test se SKIP proprement (exit 0).
"""

import asyncio
import json
import os
import sys

_BACKEND_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, _BACKEND_ROOT)
os.environ.setdefault("GOOGLE_API_KEY", "dummy-key-for-import-only")
os.environ.setdefault("MISTRAL_API_KEY", "dummy-key-for-import-only")

import database                       # noqa: E402
import auth                           # noqa: E402
from auth import Credentials          # noqa: E402
from rag import retriever             # noqa: E402

_failures: list[str] = []


def chk(name: str, cond: bool) -> None:
    print(f"  {'✅' if cond else '❌'} {name}")
    if not cond:
        _failures.append(name)


class _StubEmbeddings:
    """Embedder déterministe : remplace le modèle Google pour tester le SQL seul."""
    def __init__(self, vector):
        self._vector = vector

    async def aembed_query(self, _text):
        return self._vector


async def main() -> None:
    try:
        await database.create_pool()
    except Exception as e:  # base absente → skip, pas échec
        print(f"⏭️  SKIP : base injoignable ({type(e).__name__}: {str(e)[:60]})")
        return
    pool = database.get_pool()

    # ── AUTH : vraies requêtes asyncpg ───────────────────────────────────────
    print("\n[A] auth.py — requêtes réelles sur table users")
    await pool.execute("TRUNCATE users")

    g = await auth.guest()
    chk("guest → token + rôle GUEST", bool(g["token"]) and g["user"]["role"] == "GUEST")

    me = await auth.get_current_user("Bearer " + g["token"])
    chk("me résout bien l'invité créé", me["id"] == g["user"]["id"])

    r = await auth.register(Credentials(email="demo@safar.ma", password="secret123"))
    chk("register → rôle USER + email", r["user"]["role"] == "USER" and r["user"]["email"] == "demo@safar.ma")

    l = await auth.login(Credentials(email="demo@safar.ma", password="secret123"))
    chk("login bon mot de passe → token", bool(l["token"]))

    try:
        await auth.login(Credentials(email="demo@safar.ma", password="MAUVAIS"))
        chk("login mauvais mdp rejeté (401)", False)
    except Exception as e:
        chk("login mauvais mdp rejeté (401)", getattr(e, "status_code", None) == 401)

    # ── RETRIEVER : vrai pgvector (cast ::vector + <=> + HNSW) ────────────────
    print("\n[B] retriever — SQL vectoriel réel sur safar_chunks")
    await pool.execute("TRUNCATE safar_chunks RESTART IDENTITY")
    dim = retriever.EMBEDDING_DIM

    def onehot(i: int) -> list[float]:
        v = [0.0] * dim
        v[i] = 1.0
        return v

    for i, txt in enumerate(["CHUNK-A", "CHUNK-B", "CHUNK-C"]):
        await pool.execute(
            "INSERT INTO safar_chunks (content, source, embedding) VALUES ($1, 't', $2::vector)",
            txt, json.dumps(onehot(i)),
        )

    # Requête proche de CHUNK-B → doit ressortir en tête (distance cosinus).
    retriever._embeddings = _StubEmbeddings(onehot(1))
    ctx = await retriever.retrieve_context("peu importe", k=1)
    chk("::vector + <=> renvoient le plus proche (CHUNK-B)", ctx.strip() == "CHUNK-B")

    top3 = await retriever.retrieve("peu importe", k=3)
    chk("top-k=3 trié, CHUNK-B en tête", len(top3) == 3 and top3[0] == "CHUNK-B")

    await database.close_pool()

    print("\n" + "=" * 52)
    if _failures:
        print(f"❌ {len(_failures)} échec(s) : {', '.join(_failures)}")
        sys.exit(1)
    print("✅ Intégration DB réelle (auth + retriever pgvector) : tout passe.")


if __name__ == "__main__":
    asyncio.run(main())
