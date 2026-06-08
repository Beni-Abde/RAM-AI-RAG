# RAM'AI — Assistant Safar Flyer par RAG

> Assistant conversationnel ancré dans une base de connaissances métier
> (programme de fidélité **Safar Flyer** de Royal Air Maroc), construit autour
> d'un pipeline **RAG** (*Retrieval-Augmented Generation*) :
> **PostgreSQL/pgvector** pour la recherche vectorielle, **embeddings Google** +
> **génération Mistral** (architecture agnostique au fournisseur), **FastAPI**
> pour l'API.

Le cœur du projet est le pipeline RAG, volontairement **isolé dans `backend/rag/`**
pour être lisible d'un coup d'œil. Le reste (auth, frontend) est de la périphérie.

---

## 1. Aperçu

Un membre pose une question en langage naturel (« Combien de miles pour passer
Gold ? »). Plutôt que de demander au LLM de répondre *de mémoire* — au risque
d'inventer des chiffres — on **récupère** d'abord les passages pertinents de la
documentation officielle, puis on **génère** une réponse *ancrée* dans ces
passages. C'est tout l'intérêt du RAG : des réponses à jour, traçables, sans
réentraîner le modèle.

![Pipeline RAG](backend/figures/rag_pipeline.png)

---

## 2. Architecture

```
ram-ai-rag/
├── README.md                  ce document (théorie RAG + archi + setup)
├── .env.example               variables d'environnement (sans valeurs)
├── docker-compose.yml         db (pgvector) + backend + frontend
│
├── backend/                   FastAPI
│   ├── main.py                app + CORS + lifespan (pool asyncpg) + routes
│   ├── database.py            connexion PostgreSQL (pool partagé)
│   ├── auth.py                périphérie : JWT, sessions invité, profil membre
│   ├── schema.sql             table `users` (auth)
│   │
│   ├── rag/                   ★ LE CŒUR — pipeline RAG isolé
│   │   ├── ingest.py          (I) chunking + embeddings + indexation
│   │   ├── retriever.py       (R) recherche vectorielle pgvector (cosinus, HNSW)
│   │   ├── generator.py       (G) génération ancrée + streaming (Mistral)
│   │   └── setup_rag.sql      schéma vector(768) + index HNSW
│   │
│   ├── models/
│   │   └── safar_docs.txt     base de connaissances métier
│   ├── figures/
│   │   ├── rag_pipeline.png   schéma du flux
│   │   └── make_pipeline_figure.py
│   ├── tests/                 smoke (sans infra) + intégration (pgvector réel)
│   ├── requirements.txt
│   └── Dockerfile
│
└── frontend/                  React + Vite + TS (vitrine de démo, secondaire)
```

**Flux d'une requête** (`POST /api/assistant/chat`) :

```
question ─► retriever.retrieve_context()   # embedding + recherche pgvector top-k
         ─► generator.stream_answer()       # prompt augmenté + Mistral
         ─► StreamingResponse (text/plain)  # réponse streamée token par token
```

Le découpage en trois modules suit littéralement l'acronyme **R-A-G** :
`retriever` (Retrieval) → `generator` (Generation), `ingest` peuplant l'index
en amont (Augmentation de la connaissance).

---

## 3. Le pipeline RAG, étape par étape (la théorie)

### 3.0 Pourquoi RAG plutôt que fine-tuning ?

Deux façons de spécialiser un LLM sur un domaine :

| | Fine-tuning | **RAG** (choisi ici) |
|---|---|---|
| Mise à jour de la connaissance | réentraînement | éditer un fichier texte + ré-ingérer |
| Traçabilité des sources | opaque | on sait *quels* passages ont servi |
| Coût | entraînement GPU | quelques appels d'embedding |
| Risque d'hallucination | élevé | réduit (réponse contrainte au contexte) |

Pour une base de connaissances qui change (statuts, barèmes de miles, offres),
**augmenter le prompt** est plus simple, moins cher et plus sûr que réentraîner.
On garde un modèle généraliste figé et on lui *fournit* la connaissance à la
volée.

### 3.1 Embeddings — projeter le texte dans un espace vectoriel sémantique

Un **embedding** est la projection d'un texte dans un espace vectoriel dense de
grande dimension, où la **proximité géométrique reflète la proximité de sens**.
« passer au statut Gold » et « atteindre le niveau supérieur » tombent proches,
même sans mot commun — contrairement à une recherche par mots-clés.

- Modèle : **Google `gemini-embedding-001`**, ramené à **768 dimensions** via
  `output_dimensionality` (*Matryoshka Representation Learning* : le modèle sort
  3072 dims dont les 768 premières forment déjà un embedding valide — ce qui
  garde la compatibilité avec l'index HNSW de pgvector, plafonné à 2000 dims).
- La **même** fonction d'embedding est utilisée à l'ingestion *et* à la requête :
  c'est indispensable pour que question et chunks vivent dans le même espace et
  soient comparables. (`rag/retriever.py` est la source unique de vérité du
  modèle ; `rag/ingest.py` le réutilise.)
- La dimension 768 est gravée dans le schéma SQL (`vector(768)`) : toute
  incohérence est rejetée par la base.

### 3.2 Chunking — découper le document

On ne peut pas embedder un document entier en un seul vecteur sans diluer le
sens. On le découpe donc en **chunks**, et c'est un compromis :

- **chunks trop gros** → le vecteur mélange plusieurs idées, la recherche perd
  en précision ;
- **chunks trop petits** → on perd le contexte qui donne du sens à la phrase.

`safar_docs.txt` est structuré en sections autonomes (un statut, un service…).
On **découpe sur ces frontières sémantiques** (une section = un chunk) plutôt
qu'en fenêtre aveugle de N caractères : chaque chunk reste une unité cohérente.
Le titre global du document est préfixé à chaque chunk pour qu'il conserve son
contexte d'origine (cf. `rag/ingest.py`).

### 3.3 Recherche par similarité cosinus + index HNSW (le « R »)

Une fois la question embeddée, on cherche les chunks les **plus proches**.

**Pourquoi le cosinus ?** La similarité cosinus mesure l'**angle** entre deux
vecteurs, indépendamment de leur norme. Deux textes qui parlent de la même chose
pointent dans la même direction même si l'un est plus long (norme plus grande) ;
une distance euclidienne, elle, serait polluée par ces différences d'amplitude.
On compare donc des *directions*, pas des *longueurs*.

- **pgvector** fournit l'opérateur de distance cosinus **`<=>`** (0 = identique).
  La requête se résume à :

  ```sql
  SELECT content FROM safar_chunks
  ORDER BY embedding <=> $1::vector
  LIMIT 3;            -- top-k = 3
  ```

- **Pourquoi un index HNSW ?** Comparer la question à *tous* les chunks (recherche
  exacte, O(n)) ne passe pas à l'échelle. **HNSW** (*Hierarchical Navigable Small
  World*) est un index de **recherche approximative du plus proche voisin (ANN)** :
  un graphe multi-couches navigable où l'on « saute » vers la bonne zone de
  l'espace en temps quasi-logarithmique. On accepte un rappel légèrement
  imparfait contre un gain de vitesse majeur — exactement le bon compromis pour
  une recherche sémantique interactive.

  ```sql
  CREATE INDEX ... USING hnsw (embedding vector_cosine_ops);
  ```

  L'`vector_cosine_ops` aligne l'index sur la métrique cosinus utilisée par `<=>`.

### 3.4 Génération ancrée + streaming (le « G »)

Les chunks récupérés sont injectés dans le prompt envoyé au LLM de génération
(**Mistral `mistral-small-latest`**, bon en français — `rag/generator.py`) :

```
[system]  persona RAM'AI + garde-fous : « réponds UNIQUEMENT à partir du
          CONTEXTE ; si l'info n'y est pas, dis-le, n'invente pas »
[history] tours de conversation précédents
[human]   PROFIL DU MEMBRE : statut/miles (personnalisation)
          CONTEXTE : chunks récupérés
          QUESTION : la question du membre
```

Deux détails importants :

- **Garde-fou anti-hallucination** : le prompt système contraint le modèle à
  s'appuyer sur le contexte fourni — c'est ce qui transforme un LLM bavard en
  assistant fiable.
- **Profil membre** : le statut et le solde de miles (issus de l'auth) sont
  injectés pour personnaliser (« il vous manque X miles pour Gold »). Pour un
  invité, ce bloc est vide — le RAG fonctionne quand même.
- **Streaming** : la réponse est renvoyée *token par token*
  (`StreamingResponse`, `media_type="text/plain"`), consommée côté frontend par
  un hook maison [`useRamaiChat`](frontend/src/modules/assistant/useRamaiChat.js)
  (`fetch` + lecture de `ReadableStream`) pour un affichage au fil de l'eau. Ce
  hook remplace le `useChat` du Vercel AI SDK, dont l'API a changé en v6 (les
  helpers de formulaire ont disparu, ce qui provoquait un rechargement de page à
  l'envoi) — et il colle exactement au flux `text/plain` du backend.

> **Découplage fournisseur — un choix d'architecture.** Les **embeddings** sont
> Google (`gemini-embedding-001`) et la **génération** est Mistral
> (`mistral-small-latest`) : deux fournisseurs, un seul pipeline. LangChain
> abstrait le LLM derrière l'interface `astream`, si bien que **changer de
> modèle de génération ne touche qu'un seul fichier** (`rag/generator.py`) — ni
> le retriever, ni le schéma, ni l'ingestion, ni le frontend. C'est la preuve
> concrète que le RAG est découplé du LLM. (Cette bascule a d'ailleurs été faite
> en cours de route, Gemini → Mistral, sans ré-ingestion.)

---

## 4. Mise en route

### Prérequis
- Une clé **Google Generative AI** (`GOOGLE_API_KEY`) — pour les embeddings.
- Une clé **Mistral** (`MISTRAL_API_KEY`) — pour la génération (tier gratuit).
- Docker (voie rapide) **ou** Python 3.12+ et PostgreSQL 13+ avec pgvector.

### Option A — Docker (recommandé)

```bash
cp .env.example .env          # renseigner GOOGLE_API_KEY, MISTRAL_API_KEY et JWT_SECRET
docker compose up --build     # db (schémas auto-appliqués) + backend + frontend

# Une fois, peupler l'index vectoriel à partir de safar_docs.txt :
docker compose exec backend python -m rag.ingest
```

- Frontend : http://localhost:5173 — Backend : http://localhost:5001
- Les schémas `rag/setup_rag.sql` et `schema.sql` sont appliqués automatiquement
  au premier démarrage de la base (via `docker-entrypoint-initdb.d`).

### Option B — Local

```bash
# 1. Base : créer les schémas (vecteur + users)
psql "$DATABASE_URL" -f backend/rag/setup_rag.sql
psql "$DATABASE_URL" -f backend/schema.sql

# 2. Backend
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env          # renseigner GOOGLE_API_KEY (embeddings), MISTRAL_API_KEY (génération), JWT_SECRET
python -m rag.ingest          # indexation RAG (une fois)
uvicorn main:app --reload --port 5001

# 3. Frontend (autre terminal)
cd frontend && npm install && npm run dev
```

### Vérification

**Smoke test (sans infra ni clé)** — la logique sensible au format :

```bash
cd backend && python tests/test_smoke.py
```
Valide le parsing des messages AI SDK, l'assemblage du prompt RAG (profil +
contexte + question), le chunking du vrai document, les seuils de statut et les
invariants du retriever (dim 768, opérateur `<=>`, cast `::vector`).

**Test d'intégration DB (pgvector, sans clé Google)** — vraies requêtes auth
(asyncpg) + SQL vectoriel réel (`::vector`, `<=>`, HNSW) avec un embedding stub :

```bash
cd backend
DATABASE_URL=postgresql://postgres@localhost:5432/ramai python tests/test_integration.py
```

**Test bout-en-bout (avec infra + clé)** — une vraie question, une vraie réponse :

```bash
# 1. session invité → token
TOKEN=$(curl -s -XPOST localhost:5001/api/auth/guest \
  | python -c "import sys,json; print(json.load(sys.stdin)['token'])")

# 2. question → réponse RAG streamée
curl -N -XPOST localhost:5001/api/assistant/chat \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"messages":[{"role":"user","content":"Combien de miles pour passer Gold ?"}]}'
```
Réponse attendue : un texte streamé qui cite **35 000 miles** — la valeur exacte
de `safar_docs.txt`, preuve que le contexte récupéré a bien ancré la génération.

---

## 5. Périphérie

- **Auth** (`backend/auth.py`) — JWT (7 j) + sessions invité sans friction.
  Fournit le profil membre (statut/miles) injecté dans le prompt.
- **Frontend** (`frontend/`) — SPA React/Vite : page assistant + widget de chat
  branchés sur l'API RAG. Le reste du frontend (Jeux, Wingman, Admin) est une
  maquette de démo, non connectée au backend.
---

## 6. Crédits

**Safar Flyer** est un projet d'équipe (**groupe 10**) : une application de
fidélité Royal Air Maroc.

Le **backend RAG en Python** présenté dans ce dépôt — le pipeline
ingestion → retrieval → génération (`backend/rag/`), son adossement à pgvector et
son intégration FastAPI — a été **conçu et réalisé par Abderrahmane Benider**.

