"""
Retriever — recherche vectorielle (le « R » de RAG)
---------------------------------------------------
Étant donné une question en langage naturel :

    1. on la projette dans le même espace vectoriel que les chunks
       (Google gemini-embedding-001, ramené à 768 dimensions) ;
    2. on cherche les k chunks les plus proches au sens de la distance
       cosinus, via l'opérateur `<=>` de pgvector et l'index HNSW.

C'est volontairement le seul module qui connaît à la fois le modèle
d'embedding et le SQL vectoriel : toute la logique de retrieval est ici.
"""

import json
import os

from langchain_google_genai import GoogleGenerativeAIEmbeddings

from database import get_pool

# ── Configuration RAG (source unique de vérité) ──────────────────────────────
# Le modèle d'embedding et sa dimension sont fixés ensemble : la dimension du
# vecteur (768) DOIT correspondre à la colonne `vector(768)` de setup_rag.sql.
# gemini-embedding-001 sort 3072 dims par défaut ; on le ramène à 768 via
# `output_dimensionality` (Matryoshka Representation Learning) — ce qui garde le
# schéma compatible avec l'index HNSW de pgvector (plafonné à 2000 dims).
EMBEDDING_MODEL = "models/gemini-embedding-001"
EMBEDDING_DIM = 768
DEFAULT_TOP_K = 3

# Une seule instance partagée du modèle d'embedding (réutilisée à chaque requête).
_embeddings = GoogleGenerativeAIEmbeddings(
    model=EMBEDDING_MODEL,
    google_api_key=os.environ.get("GOOGLE_API_KEY"),
    output_dimensionality=EMBEDDING_DIM,
)


def get_embeddings() -> GoogleGenerativeAIEmbeddings:
    """Expose le modèle d'embedding pour le script d'ingestion (rag/ingest.py)."""
    return _embeddings


async def retrieve(question: str, k: int = DEFAULT_TOP_K) -> list[str]:
    """Retourne les `k` chunks les plus pertinents (contenu brut)."""
    pool = get_pool()

    # 1. Embedding de la question (même modèle que celui utilisé à l'ingestion).
    query_vector = await _embeddings.aembed_query(question)

    # 2. Recherche du plus proche voisin par distance cosinus.
    #    `<=>` = opérateur de distance cosinus de pgvector (0 = identique).
    #    `$1::vector` force le cast du texte JSON vers le type vector.
    #    L'ORDER BY ... LIMIT k déclenche l'usage de l'index HNSW.
    rows = await pool.fetch(
        """
        SELECT content
        FROM safar_chunks
        ORDER BY embedding <=> $1::vector
        LIMIT $2
        """,
        json.dumps(query_vector),
        k,
    )
    return [r["content"] for r in rows]


async def retrieve_context(question: str, k: int = DEFAULT_TOP_K) -> str:
    """
    Version « prête pour le prompt » : concatène les chunks récupérés en un seul
    bloc de contexte, séparés par un délimiteur lisible.
    """
    chunks = await retrieve(question, k)
    return "\n---\n".join(chunks)
