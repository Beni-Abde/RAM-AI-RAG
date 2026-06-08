"""
Generator — le « G » de RAG (génération de la réponse)
------------------------------------------------------
Reçoit la question, le contexte récupéré par le retriever et l'historique de
conversation, puis demande au LLM (Mistral) une réponse ancrée dans ce contexte.
La réponse est *streamée* token par token pour que le frontend
(Vercel AI SDK `useChat`, protocole « text ») l'affiche au fil de l'eau.

Architecture volontairement agnostique au fournisseur : la GÉNÉRATION est ici
Mistral, tandis que les EMBEDDINGS restent Google (cf. retriever.py). LangChain
abstrait le LLM (interface `astream`), donc changer de fournisseur ne touche que
ce fichier — la preuve que le pipeline RAG est découplé.

Ce module ne connaît que le LLM et la « persona » du bot ; il ignore tout du
SQL et de pgvector (c'est le rôle du retriever).
"""

import os
from collections.abc import AsyncIterator

from langchain_mistralai import ChatMistralAI

# Modèle de génération Mistral (configurable). Bon en français → adapté à
# l'assistant Safar Flyer. La clé MISTRAL_API_KEY est distincte de GOOGLE_API_KEY
# (embeddings) : deux fournisseurs, un seul pipeline.
CHAT_MODEL = os.environ.get("CHAT_MODEL", "mistral-small-latest")

# Persona + garde-fous RAG. Reprend la « POLITIQUE DU BOT RAM'AI » du document
# source : ton professionnel et chaleureux, explicabilité, suggestion Cash & Miles.
SYSTEM_PROMPT = """Tu es RAM'AI, l'assistant virtuel du programme de fidélité \
Safar Flyer de Royal Air Maroc.

Ton rôle : répondre aux questions des membres en t'appuyant EXCLUSIVEMENT sur le \
CONTEXTE fourni ci-dessous, extrait de la base de connaissances officielle.

Règles :
- Réponds toujours en français, sur un ton professionnel, chaleureux et expert.
- Utilise uniquement les informations du CONTEXTE. N'invente jamais de chiffres, \
de statuts ni d'avantages.
- Si le CONTEXTE ne contient pas la réponse, dis-le honnêtement et invite \
poliment le membre à contacter un conseiller Safar Flyer.
- Sois concis et structuré (listes à puces quand c'est pertinent).
- Explique brièvement le « pourquoi » de tes recommandations (ex : pourquoi un \
statut ou un service est avantageux pour le membre)."""

# Une seule instance partagée du modèle (réutilisée à chaque requête).
_llm = ChatMistralAI(
    model=CHAT_MODEL,
    api_key=os.environ.get("MISTRAL_API_KEY"),
    temperature=0.3,
    streaming=True,
)


def _build_messages(
    question: str,
    context: str,
    history: list[dict] | None,
    user_ctx: str = "",
) -> list[tuple[str, str]]:
    """
    Construit la liste de messages pour le LLM :
      system → historique (tours précédents) → message courant
      (profil du membre + contexte récupéré + question).
    """
    messages: list[tuple[str, str]] = [("system", SYSTEM_PROMPT)]

    for turn in history or []:
        role = "ai" if turn.get("role") == "assistant" else "human"
        content = (turn.get("content") or "").strip()
        if content:
            messages.append((role, content))

    # Profil du membre (statut/miles) : personnalise la réponse (ex. « combien de
    # miles pour passer Gold ? »). Vide pour un invité — le RAG fonctionne quand même.
    profile_block = f"PROFIL DU MEMBRE :\n{user_ctx}\n\n" if user_ctx else ""

    # Le contexte récupéré est injecté juste avant la question pour rester au
    # plus près de celle-ci dans l'attention du modèle.
    user_block = (
        f"{profile_block}"
        f"CONTEXTE :\n{context}\n\n"
        f"QUESTION DU MEMBRE :\n{question}"
    )
    messages.append(("human", user_block))
    return messages


async def stream_answer(
    question: str,
    context: str,
    history: list[dict] | None = None,
    user_ctx: str = "",
) -> AsyncIterator[str]:
    """Génère la réponse en streaming ; yield chaque fragment de texte.

    Dégradation gracieuse : si l'appel LLM échoue (quota dépassé, réseau…), on
    émet un message lisible plutôt qu'une réponse vide — l'en-tête HTTP 200 et le
    streaming sont déjà partis, on ne peut plus renvoyer un code d'erreur.
    """
    messages = _build_messages(question, context, history, user_ctx)
    try:
        async for chunk in _llm.astream(messages):
            text = chunk.content
            if text:
                yield text
    except Exception as e:
        print(f"⚠️  Génération LLM échouée : {type(e).__name__}: {str(e)[:200]}")
        yield ("⚠️ Désolé, je ne parviens pas à répondre pour le moment "
               "(service de génération momentanément indisponible). Réessayez dans un instant.")
