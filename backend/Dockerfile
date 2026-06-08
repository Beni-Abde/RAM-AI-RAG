FROM python:3.12-slim

WORKDIR /app

# Dépendances d'abord (cache Docker tant que requirements.txt ne change pas)
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Code de l'application
COPY . .

EXPOSE 5001

# Serveur ASGI. Le schéma SQL est appliqué côté base (initdb) ;
# l'ingestion RAG se lance manuellement : docker compose exec backend python -m rag.ingest
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "5001"]
