"""
Smoke test — logique « sensible au format », sans dépendance externe.
---------------------------------------------------------------------
Couvre ce qui compile mais peut casser au runtime SANS base ni clé Google :
parsing des messages Vercel AI SDK, assemblage du prompt RAG, chunking sur le
vrai document, seuils de statut, et invariants du retriever (dimension, SQL).

    cd backend && python tests/test_smoke.py

Ne teste PAS les embeddings, pgvector ni la génération Mistral (→ test e2e, README).
"""

import inspect
import os
import sys

# Bootstrap : racine backend/ sur sys.path + clé factice pour permettre la
# construction des clients Google à l'import (aucun appel réseau n'est fait ici).
_BACKEND_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, _BACKEND_ROOT)
os.environ.setdefault("GOOGLE_API_KEY", "dummy-key-for-import-only")
os.environ.setdefault("MISTRAL_API_KEY", "dummy-key-for-import-only")
os.environ.setdefault("DATABASE_URL", "postgresql://x:x@localhost:5432/x")

from main import _extract_text                       # noqa: E402
from auth import _tier_for, user_context             # noqa: E402
from rag import retriever                            # noqa: E402
from rag.generator import _build_messages            # noqa: E402
from rag.ingest import chunk_document                # noqa: E402

_failures: list[str] = []


def check(name: str, cond: bool, detail: str = "") -> None:
    status = "✅" if cond else "❌"
    print(f"  {status} {name}" + (f" — {detail}" if detail and not cond else ""))
    if not cond:
        _failures.append(name)


# ── 1. Parsing des messages Vercel AI SDK (deux formats) ─────────────────────
print("\n[1] _extract_text — formats AI SDK")
check("content str", _extract_text({"role": "user", "content": "bonjour"}) == "bonjour")
check("content-parts list",
      _extract_text({"role": "user", "content": [{"type": "text", "text": "a"},
                                                  {"type": "text", "text": "b"}]}) == "ab")
check("parts v5", _extract_text({"role": "user",
      "parts": [{"type": "text", "text": "x"}, {"type": "image", "url": "…"}]}) == "x")
check("vide", _extract_text({"role": "user"}) == "")

# ── 2. Seuils de statut Safar Flyer ──────────────────────────────────────────
print("\n[2] _tier_for / user_context — seuils")
check("Blue<20k", _tier_for(0) == "Blue" and _tier_for(19999) == "Blue")
check("Silver 20k", _tier_for(20000) == "Silver" and _tier_for(34999) == "Silver")
check("Gold 35k", _tier_for(35000) == "Gold" and _tier_for(66999) == "Gold")
check("Platinum 67k", _tier_for(67000) == "Platinum")
check("invité → ''", user_context(None) == "")
check("membre → Gold",
      "Gold" in user_context({"email": "a@b.c", "miles": 40000}),
      user_context({"email": "a@b.c", "miles": 40000}))

# ── 3. Assemblage du prompt RAG ──────────────────────────────────────────────
print("\n[3] _build_messages — structure du prompt")
hist = [{"role": "user", "content": "salut"}, {"role": "assistant", "content": "bonjour"}]
m_member = _build_messages("Combien pour Gold ?", "CTX-GOLD", hist,
                           user_ctx="Email: a | Miles: 40000 | Statut: Gold")
check("system en tête", m_member[0][0] == "system")
check("historique injecté", ("ai", "bonjour") in m_member and ("human", "salut") in m_member)
check("profil membre présent", any("PROFIL DU MEMBRE" in c for _, c in m_member))
check("contexte + question présents",
      any("CTX-GOLD" in c and "Combien pour Gold ?" in c for _, c in m_member))
m_guest = _build_messages("Bagages ?", "CTX", None, user_ctx="")
check("invité → pas de bloc profil", not any("PROFIL DU MEMBRE" in c for _, c in m_guest))

# ── 4. Chunking sur le VRAI document métier ──────────────────────────────────
print("\n[4] chunk_document — safar_docs.txt réel")
docs = open(os.path.join(_BACKEND_ROOT, "models", "safar_docs.txt"), encoding="utf-8").read()
chunks = chunk_document(docs)
title = docs.split("\n\n")[0].strip()
check("≥ 5 chunks", len(chunks) >= 5, f"{len(chunks)} chunks")
check("aucun chunk vide", all(c.strip() for c in chunks))
check("titre préfixé à chaque chunk", all(c.startswith(title) for c in chunks))
check("contenu Gold retrouvable", any("GOLD" in c.upper() for c in chunks))

# ── 5. Invariants du retriever (dimension + SQL vectoriel) ────────────────────
print("\n[5] retriever — invariants RAG")
check("dimension = 768", retriever.EMBEDDING_DIM == 768)
src = inspect.getsource(retriever.retrieve)
check("opérateur cosinus <=>", "<=>" in src)
check("cast ::vector", "::vector" in src)
check("modèle gemini-embedding-001", retriever.EMBEDDING_MODEL == "models/gemini-embedding-001")

# ── Bilan ────────────────────────────────────────────────────────────────────
print("\n" + "=" * 56)
if _failures:
    print(f"❌ {len(_failures)} échec(s) : {', '.join(_failures)}")
    sys.exit(1)
print("✅ Tous les smoke tests passent (logique hors-LLM validée).")
