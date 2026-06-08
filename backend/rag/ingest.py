"""
Ingestion — le « I » qui peuple la base vectorielle (étape hors-ligne)
----------------------------------------------------------------------
Lit la base de connaissances `models/safar_docs.txt`, la découpe en chunks
sémantiques, calcule l'embedding de chacun (même modèle que le retriever) et
les insère dans la table `safar_chunks`.

À lancer UNE fois (puis à chaque modification du document source) :

    cd backend
    python -m rag.ingest          # recommandé
    # ou : python rag/ingest.py   (le bootstrap sys.path ci-dessous le permet)

Prérequis :
    - le schéma a été créé (`psql ... -f rag/setup_rag.sql`) ;
    - DATABASE_URL et GOOGLE_API_KEY sont définis (fichier .env).
"""

import asyncio
import json
import os
import sys

# ── Bootstrap du chemin d'import ────────────────────────────────────────────
# Permet de lancer le script aussi bien via `python -m rag.ingest` que via
# `python rag/ingest.py` en garantissant que la racine `backend/` (qui contient
# `database.py` et le package `rag`) est sur sys.path.
_BACKEND_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if _BACKEND_ROOT not in sys.path:
    sys.path.insert(0, _BACKEND_ROOT)

from dotenv import load_dotenv

load_dotenv()

import asyncpg

from database import _clean_url
from rag.retriever import get_embeddings

# Chemin de la base de connaissances, relatif à la racine backend/.
SOURCE_NAME = "safar_docs.txt"
DOCS_PATH = os.path.join(_BACKEND_ROOT, "models", SOURCE_NAME)


def chunk_document(text: str) -> list[str]:
    """
    Découpe le document en chunks sémantiques.

    `safar_docs.txt` est structuré en sections numérotées séparées par des
    lignes vides ; chaque section est autonome (un statut, un service…). On
    découpe donc sur les lignes vides — une section = un chunk.

    La toute première section est le titre global du document. On ne l'indexe
    pas seule (elle ne répond à aucune question) mais on la préfixe à chaque
    chunk pour que celui-ci garde le contexte « de quel document il vient »,
    ce qui améliore la pertinence de la recherche vectorielle.
    """
    blocks = [b.strip() for b in text.split("\n\n") if b.strip()]
    if not blocks:
        return []

    title, *sections = blocks
    # Garde-fou : si le document ne contient qu'un seul bloc, on l'indexe tel quel.
    if not sections:
        return [title]

    return [f"{title}\n\n{section}" for section in sections]


async def ingest() -> None:
    # 1. Lecture + découpage de la base de connaissances.
    with open(DOCS_PATH, encoding="utf-8") as f:
        chunks = chunk_document(f.read())

    if not chunks:
        raise SystemExit(f"Aucun chunk extrait de {DOCS_PATH} — fichier vide ?")
    print(f"📄 {len(chunks)} chunks extraits de {SOURCE_NAME}.")

    # 2. Embeddings (un appel groupé = même modèle/dimension que le retriever).
    embeddings = get_embeddings()
    vectors = await embeddings.aembed_documents(chunks)
    print(f"🧮 {len(vectors)} embeddings calculés ({len(vectors[0])} dimensions).")

    # 3. Insertion. Connexion dédiée (le script est hors du cycle de vie FastAPI).
    conn = await asyncpg.connect(_clean_url(os.environ["DATABASE_URL"]))
    try:
        # Réingestion idempotente : on repart d'une table propre à chaque exécution.
        await conn.execute("TRUNCATE safar_chunks RESTART IDENTITY")
        await conn.executemany(
            """
            INSERT INTO safar_chunks (content, source, embedding)
            VALUES ($1, $2, $3::vector)
            """,
            [(chunk, SOURCE_NAME, json.dumps(vec)) for chunk, vec in zip(chunks, vectors)],
        )
        count = await conn.fetchval("SELECT COUNT(*) FROM safar_chunks")
    finally:
        await conn.close()

    print(f"✅ Ingestion terminée : {count} chunks indexés dans safar_chunks.")


if __name__ == "__main__":
    asyncio.run(ingest())
