"""
Génère figures/rag_pipeline.png — schéma du pipeline RAG.

    python figures/make_pipeline_figure.py     (depuis backend/)

Deux flux :
  • Ingestion (hors-ligne) : document → chunks → embeddings → index pgvector.
  • Requête (en ligne)     : question → embedding → recherche top-k → prompt → Mistral → réponse.
"""

import os

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyArrowPatch, FancyBboxPatch

RED = "#C8102E"
DARK = "#1f2937"
BLUE = "#2563eb"
GREEN = "#059669"
GREY = "#6b7280"


def box(ax, x, y, w, h, text, fc, ec, tc="white", fs=10):
    ax.add_patch(
        FancyBboxPatch(
            (x, y), w, h,
            boxstyle="round,pad=0.02,rounding_size=0.06",
            facecolor=fc, edgecolor=ec, linewidth=1.6, mutation_aspect=1,
        )
    )
    ax.text(x + w / 2, y + h / 2, text, ha="center", va="center",
            color=tc, fontsize=fs, fontweight="bold", wrap=True)


def arrow(ax, x1, y1, x2, y2, color=DARK, style="-|>"):
    ax.add_patch(
        FancyArrowPatch(
            (x1, y1), (x2, y2), arrowstyle=style, mutation_scale=16,
            color=color, linewidth=1.8, shrinkA=2, shrinkB=2,
        )
    )


def main():
    fig, ax = plt.subplots(figsize=(12, 6.4))
    ax.set_xlim(0, 12)
    ax.set_ylim(0, 6.4)
    ax.axis("off")

    ax.text(6, 6.1, "Pipeline RAG — RAM'AI (Safar Flyer)",
            ha="center", va="center", fontsize=15, fontweight="bold", color=DARK)

    bw, bh = 2.0, 0.9

    # ── Ligne 1 : Ingestion (hors-ligne) ─────────────────────────────────────
    y1 = 4.5
    ax.text(0.15, y1 + bh + 0.18, "① INGESTION (hors-ligne — rag/ingest.py)",
            ha="left", va="bottom", fontsize=10.5, fontweight="bold", color=GREY)

    box(ax, 0.2, y1, bw, bh, "safar_docs.txt\n(base métier)", "white", GREY, tc=DARK, fs=9)
    box(ax, 2.7, y1, bw, bh, "Chunking\n(sections)", GREEN, GREEN, fs=9)
    box(ax, 5.2, y1, bw, bh, "Embeddings\ngemini-embedding-001", BLUE, BLUE, fs=7.6)
    box(ax, 7.9, y1, 3.9, bh, "pgvector — table safar_chunks\nvector(768) + index HNSW", DARK, DARK, fs=9)

    arrow(ax, 2.2, y1 + bh / 2, 2.7, y1 + bh / 2)
    arrow(ax, 4.7, y1 + bh / 2, 5.2, y1 + bh / 2)
    arrow(ax, 7.2, y1 + bh / 2, 7.9, y1 + bh / 2)

    # ── Ligne 2 : Requête (en ligne) ─────────────────────────────────────────
    y2 = 1.6
    ax.text(0.15, y2 + bh + 0.18, "② REQUÊTE (en ligne — retriever + generator)",
            ha="left", va="bottom", fontsize=10.5, fontweight="bold", color=GREY)

    box(ax, 0.2, y2, bw, bh, "Question\nutilisateur", RED, RED, fs=9.5)
    box(ax, 2.7, y2, bw, bh, "Embedding\nde la requête", BLUE, BLUE, fs=9)
    box(ax, 5.2, y2, 2.4, bh, "Recherche cosinus\n<=>  top-k=3 (HNSW)", GREEN, GREEN, fs=8.5)
    box(ax, 8.1, y2, bw, bh, "Prompt augmenté\ncontexte + profil", "#7c3aed", "#7c3aed", fs=8.5)
    box(ax, 10.4, y2, 1.4, bh, "Mistral\n(LLM)", RED, RED, fs=9.0)

    arrow(ax, 2.2, y2 + bh / 2, 2.7, y2 + bh / 2, color=RED)
    arrow(ax, 4.7, y2 + bh / 2, 5.2, y2 + bh / 2, color=RED)
    arrow(ax, 7.6, y2 + bh / 2, 8.1, y2 + bh / 2, color=RED)
    arrow(ax, 10.1, y2 + bh / 2, 10.4, y2 + bh / 2, color=RED)

    # Lien vertical : la recherche interroge l'index pgvector construit en ①.
    arrow(ax, 6.4, y1, 6.4, y2 + bh, color=GREY, style="-|>")
    ax.text(6.55, (y1 + y2 + bh) / 2, "top-k chunks", ha="left", va="center",
            fontsize=8.5, color=GREY, style="italic")

    # Réponse streamée renvoyée à l'utilisateur.
    arrow(ax, 11.1, y2, 11.1, 0.45, color=RED)
    ax.text(11.1, 0.25, "réponse streamée → frontend", ha="right", va="center",
            fontsize=8.5, color=RED, fontweight="bold")

    out = os.path.join(os.path.dirname(__file__), "rag_pipeline.png")
    fig.savefig(out, dpi=160, bbox_inches="tight", facecolor="white")
    print(f"✅ Figure générée : {out}")


if __name__ == "__main__":
    main()
