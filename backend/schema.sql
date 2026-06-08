-- ============================================================================
--  Schéma applicatif — table des utilisateurs (périphérie : auth)
-- ----------------------------------------------------------------------------
--  Séparé volontairement de rag/setup_rag.sql : le dossier rag/ ne contient que
--  le cœur (stockage vectoriel), tandis que l'authentification est périphérique.
--  À exécuter une fois sur la base (cf. README, section Setup).
-- ============================================================================

CREATE TABLE IF NOT EXISTS users (
  id          TEXT        PRIMARY KEY,             -- UUID généré côté application
  email       TEXT        UNIQUE,                  -- NULL pour un invité (GUEST)
  password    TEXT,                                -- hash bcrypt ; NULL pour un invité
  role        TEXT        NOT NULL DEFAULT 'GUEST', -- 'GUEST' | 'USER'
  miles       INTEGER     NOT NULL DEFAULT 0,      -- solde de miles (profil RAG)
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
