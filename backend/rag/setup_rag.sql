-- ============================================================================
--  Schéma de la base vectorielle RAG
-- ----------------------------------------------------------------------------
--  À exécuter UNE fois sur la base PostgreSQL avant de lancer `rag/ingest.py`.
--  Prérequis : PostgreSQL 13+ avec l'extension pgvector disponible
--  (l'image Docker `pgvector/pgvector:pg15` la fournit déjà).
-- ============================================================================

-- 1. Activer l'extension pgvector (ajoute le type `vector` et l'opérateur <=>)
CREATE EXTENSION IF NOT EXISTS vector;

-- 2. Table des chunks indexés
--    embedding vector(768) : gemini-embedding-001 réduit à 768 dims (Matryoshka).
--    Stocker la dimension dans le type permet à pgvector de valider les inserts
--    et d'utiliser un index spécialisé.
CREATE TABLE IF NOT EXISTS safar_chunks (
  id        SERIAL PRIMARY KEY,
  content   TEXT        NOT NULL,                       -- le texte du chunk
  source    TEXT        NOT NULL DEFAULT 'safar_docs.txt',
  embedding vector(768) NOT NULL                        -- sa représentation dense
);

-- 3. Index HNSW pour la recherche approximative du plus proche voisin (ANN).
--    vector_cosine_ops : l'index est construit pour la distance cosinus,
--    cohérent avec l'opérateur <=> utilisé par le retriever.
--    HNSW (Hierarchical Navigable Small World) : graphe multi-couches qui
--    offre un excellent compromis vitesse/rappel sur des collections
--    petites à moyennes — bien meilleur que ivfflat ici.
CREATE INDEX IF NOT EXISTS safar_chunks_embedding_idx
  ON safar_chunks USING hnsw (embedding vector_cosine_ops);
