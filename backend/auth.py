"""
Authentification (périphérie)
-----------------------------
JWT + sessions invité. Volontairement minimal : ce n'est PAS le cœur du projet
(le cœur, c'est le pipeline RAG dans rag/). L'auth sert surtout à :

    1. permettre au frontend de fonctionner (il crée une session invité au
       démarrage, cf. AuthContext.jsx) ;
    2. fournir un *profil membre* (statut + miles) que le generator injecte
       dans le prompt pour personnaliser les réponses.

Endpoints : POST /api/auth/guest | /login | /register, GET /api/auth/me.
Table : `users` (cf. backend/schema.sql).
"""

import os
import uuid
from datetime import datetime, timedelta, timezone
from typing import Optional

from fastapi import APIRouter, Depends, Header, HTTPException
from jose import JWTError, jwt
from passlib.context import CryptContext
from pydantic import BaseModel

from database import get_pool

router = APIRouter(prefix="/api/auth")

_SECRET = os.environ.get("JWT_SECRET", "change-me-in-production")
_ALGORITHM = "HS256"
_EXPIRE_DAYS = 7

pwd_ctx = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Seuils des statuts Safar Flyer (alignés sur models/safar_docs.txt).
_TIER_THRESHOLDS = [(67000, "Platinum"), (35000, "Gold"), (20000, "Silver")]


def _tier_for(miles: int) -> str:
    for threshold, name in _TIER_THRESHOLDS:
        if miles >= threshold:
            return name
    return "Blue"


def user_context(user: Optional[dict]) -> str:
    """
    Construit la ligne de contexte « profil membre » injectée dans le prompt.
    Vide-ish pour un invité (pas de personnalisation, mais le RAG fonctionne).
    """
    if not user:
        return ""
    miles = user.get("miles") or 0
    email = user.get("email") or "invité"
    return f"Email: {email} | Miles: {miles} | Statut: {_tier_for(miles)}"


def sign_token(payload: dict) -> str:
    data = {**payload, "exp": datetime.now(timezone.utc) + timedelta(days=_EXPIRE_DAYS)}
    return jwt.encode(data, _SECRET, algorithm=_ALGORITHM)


def _decode(token: str) -> Optional[dict]:
    try:
        return jwt.decode(token, _SECRET, algorithms=[_ALGORITHM])
    except JWTError:
        return None


async def _user_by_id(user_id: str) -> Optional[dict]:
    pool = get_pool()
    row = await pool.fetchrow(
        "SELECT id, email, role, miles FROM users WHERE id = $1", user_id
    )
    return dict(row) if row else None


async def get_current_user(authorization: Optional[str] = Header(default=None)) -> dict:
    """Dépendance stricte : exige un token valide (utilisée par /me)."""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Non autorisé")
    payload = _decode(authorization.removeprefix("Bearer "))
    if not payload:
        raise HTTPException(status_code=401, detail="Token invalide")
    user = await _user_by_id(payload.get("id"))
    if not user:
        raise HTTPException(status_code=401, detail="Utilisateur introuvable")
    return user


async def get_optional_user(authorization: Optional[str] = Header(default=None)) -> Optional[dict]:
    """Dépendance souple : renvoie le profil si présent, sinon None (chat invité OK)."""
    if not authorization or not authorization.startswith("Bearer "):
        return None
    payload = _decode(authorization.removeprefix("Bearer "))
    if not payload:
        return None
    return await _user_by_id(payload.get("id"))


# ── Schémas ──────────────────────────────────────────────────────────────────

class Credentials(BaseModel):
    email: str
    password: str


# ── Endpoints ────────────────────────────────────────────────────────────────

@router.post("/guest")
async def guest():
    """Crée une session invité anonyme (aucune friction à l'entrée)."""
    pool = get_pool()
    uid = str(uuid.uuid4())
    row = await pool.fetchrow(
        "INSERT INTO users (id, role) VALUES ($1, 'GUEST') RETURNING id, role",
        uid,
    )
    token = sign_token({"id": row["id"], "role": row["role"]})
    return {"token": token, "user": {"id": row["id"], "role": row["role"], "miles": 0}}


@router.post("/register")
async def register(body: Credentials):
    if not body.email or not body.password:
        raise HTTPException(status_code=400, detail="Email et mot de passe requis")
    if len(body.password) < 6:
        raise HTTPException(status_code=400, detail="Le mot de passe doit contenir au moins 6 caractères")

    pool = get_pool()
    if await pool.fetchrow("SELECT id FROM users WHERE email = $1", body.email):
        raise HTTPException(status_code=400, detail="Cet email est déjà utilisé")

    row = await pool.fetchrow(
        "INSERT INTO users (id, email, password, role) "
        "VALUES ($1, $2, $3, 'USER') RETURNING id, email, role, miles",
        str(uuid.uuid4()), body.email, pwd_ctx.hash(body.password),
    )
    token = sign_token({"id": row["id"], "role": row["role"]})
    return {"token": token, "user": dict(row)}


@router.post("/login")
async def login(body: Credentials):
    if not body.email or not body.password:
        raise HTTPException(status_code=400, detail="Email et mot de passe requis")
    pool = get_pool()
    row = await pool.fetchrow(
        "SELECT id, email, password, role, miles FROM users WHERE email = $1",
        body.email,
    )
    if not row or not row["password"] or not pwd_ctx.verify(body.password, row["password"]):
        raise HTTPException(status_code=401, detail="Email ou mot de passe incorrect")
    token = sign_token({"id": row["id"], "role": row["role"]})
    return {
        "token": token,
        "user": {"id": row["id"], "email": row["email"], "role": row["role"], "miles": row["miles"] or 0},
    }


@router.get("/me")
async def me(user=Depends(get_current_user)):
    return {"user": user}
