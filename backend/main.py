"""
Application FastAPI — point d'entrée du backend RAM'AI
------------------------------------------------------
Expose l'endpoint de chat de l'assistant Safar Flyer. Le pipeline RAG complet :

    question  ──►  retriever (recherche vectorielle pgvector)
              ──►  generator (Mistral, réponse ancrée dans le contexte)
              ──►  réponse streamée en texte brut vers le frontend.

Le frontend (Vercel AI SDK `useChat`, `streamProtocol: 'text'`) envoie
`{ "messages": [...] }` et attend un flux de texte brut en retour.

Lancer le serveur (depuis backend/, le frontend proxifie /api vers le port 5001) :

    uvicorn main:app --reload --port 5001
"""

from contextlib import asynccontextmanager

from dotenv import load_dotenv

# IMPORTANT : charger .env AVANT d'importer le retriever/generator, qui
# instancient les modèles Google (lecture de GOOGLE_API_KEY au moment de l'import).
load_dotenv()

from fastapi import Depends, FastAPI, Request  # noqa: E402
from fastapi.middleware.cors import CORSMiddleware  # noqa: E402
from fastapi.responses import StreamingResponse  # noqa: E402

from auth import get_optional_user, router as auth_router, user_context  # noqa: E402
from database import close_pool, create_pool  # noqa: E402
from rag.generator import stream_answer  # noqa: E402
from rag.retriever import retrieve_context  # noqa: E402


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Démarrage : ouverture du pool partagé ; arrêt : fermeture propre.
    await create_pool()
    yield
    await close_pool()


app = FastAPI(title="RAM'AI — Backend RAG", lifespan=lifespan)

# En dev, le frontend passe par le proxy Vite (server-to-server, sans CORS).
# Ces origines couvrent les cas d'appel direct depuis le navigateur.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:3000",
        "http://localhost:5001",
    ],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Périphérie : routes d'authentification (/api/auth/*). Le cœur reste le RAG.
app.include_router(auth_router)


def _extract_text(message: dict) -> str:
    """
    Extrait le texte d'un message, tolérant aux deux formats du Vercel AI SDK :
      - classique : `{"role": ..., "content": "texte"}`
      - récent (v5+) : `{"role": ..., "parts": [{"type": "text", "text": "..."}]}`
    """
    content = message.get("content")
    if isinstance(content, str):
        return content
    if isinstance(content, list):  # certains clients envoient des content-parts
        return "".join(p.get("text", "") for p in content if isinstance(p, dict))
    parts = message.get("parts")
    if isinstance(parts, list):
        return "".join(
            p.get("text", "") for p in parts
            if isinstance(p, dict) and p.get("type") == "text"
        )
    return ""


@app.get("/api/health")
async def health() -> dict:
    return {"status": "ok"}


@app.post("/api/assistant/chat")
async def chat(request: Request, user=Depends(get_optional_user)):
    body = await request.json()
    messages = body.get("messages", [])

    # Normalise les messages et isole la dernière question de l'utilisateur.
    history = [
        {"role": m.get("role"), "content": _extract_text(m)}
        for m in messages
        if isinstance(m, dict)
    ]
    last_user = next(
        (m["content"] for m in reversed(history) if m["role"] == "user"),
        "",
    )

    if not last_user.strip():
        # Rien à traiter : on renvoie un flux vide plutôt qu'une erreur, pour ne
        # pas casser l'affichage côté client.
        async def _empty():
            if False:  # pragma: no cover
                yield ""
        return StreamingResponse(_empty(), media_type="text/plain; charset=utf-8")

    # Le tour courant ne fait pas partie de l'historique transmis au LLM.
    # On y joint le profil du membre (statut/miles) pour personnaliser la réponse.
    context = await retrieve_context(last_user)
    return StreamingResponse(
        stream_answer(last_user, context, history=history[:-1], user_ctx=user_context(user)),
        media_type="text/plain; charset=utf-8",
    )


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="0.0.0.0", port=5001, reload=True)
