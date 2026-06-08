"""
Connexion PostgreSQL (pgvector)
-------------------------------
Un unique pool asyncpg partagé par toute l'application (auth + RAG).
Le pool est créé au démarrage de FastAPI (lifespan, voir main.py) et fermé
proprement à l'arrêt.
"""

import os

import asyncpg
from dotenv import load_dotenv

load_dotenv()

_pool: asyncpg.Pool | None = None


def _clean_url(url: str) -> str:
    """
    Retire le paramètre `?schema=public` (hérité de Prisma) que asyncpg
    ne sait pas interpréter, tout en gardant l'URL utilisable par d'autres
    outils.
    """
    return url.split("?")[0] if url else url


async def create_pool() -> None:
    global _pool
    _pool = await asyncpg.create_pool(_clean_url(os.environ["DATABASE_URL"]))


async def close_pool() -> None:
    if _pool:
        await _pool.close()


def get_pool() -> asyncpg.Pool:
    if _pool is None:
        raise RuntimeError("Le pool de base de données n'est pas initialisé")
    return _pool
