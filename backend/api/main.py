"""API REST — Analyse Numérique Matricielle (cours du Pr. TEMGOUA).

Lancement :  uvicorn api.main:app --reload --port 8000   (depuis le dossier backend/)
Documentation interactive : http://localhost:8000/docs
"""
import os
from typing import Literal, Optional

import numpy as np
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

import anm
from anm.exemples import (MATRICES_PREDEFINIES, EXEMPLE_MAL_CONDITIONNE, equation_chaleur,
                          conditionnement_laplacien_theorique)

app = FastAPI(
    title="Analyse Numérique Matricielle — API",
    description="Algorithmes du cours du Pr. TEMGOUA : Gauss, LU, Cholesky, QR, moindres "
                "carrés, Jacobi, Gauss-Seidel, gradient et gradient conjugué.",
    version=anm.__version__,
)
app.add_middleware(
    CORSMiddleware,
    # Origines autorisées : variable d'environnement ALLOWED_ORIGINS (séparées par des virgules).
    # En production derrière Netlify, les appels passent par le proxy /api et ne sont pas concernés.
    allow_origins=[o.strip() for o in os.getenv(
        "ALLOWED_ORIGINS", "http://localhost:4200,http://127.0.0.1:4200").split(",") if o.strip()],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(ZeroDivisionError)
@app.exception_handler(ValueError)
@app.exception_handler(np.linalg.LinAlgError)
async def erreur_numerique(_: Request, exc: Exception):
    return JSONResponse(status_code=400, content={"detail": str(exc)})


# --------------------------------------------------------------------------
# Utilitaires
# --------------------------------------------------------------------------
Matrice = list[list[float]]
Vecteur = list[float]


def tab(x):
    """Conversion numpy → JSON (inf/nan remplacés par None)."""
    a = np.asarray(x, dtype=float)
    return np.where(np.isfinite(a), a, np.nan).tolist() if a.ndim else (
        float(a) if np.isfinite(a) else None)


def nombre(v):
    v = float(v)
    return v if np.isfinite(v) else None


def matrice(A: Matrice, carree=True) -> np.ndarray:
    M = np.asarray(A, dtype=float)
    if M.ndim != 2 or M.size == 0:
        raise HTTPException(400, "La matrice doit être un tableau 2D non vide.")
    if carree and M.shape[0] != M.shape[1]:
        raise HTTPException(400, "La matrice doit être carrée.")
    return M


def systeme(A: Matrice, b: Vecteur):
    M = matrice(A)
    v = np.asarray(b, dtype=float)
    if v.shape != (M.shape[0],):
        raise HTTPException(400, f"b doit avoir {M.shape[0]} composantes.")
    return M, v


def residu(A, x, b):
    return float(np.linalg.norm(b - A @ x))


def resultat_iteratif(r: anm.Resultat, ref=None, rho=None):
    return {
        "methode": r.methode,
        "x": tab(r.x),
        "iterations": r.iterations,
        "converge": bool(r.converge),
        "residus": [nombre(v) for v in r.residus],
        "erreur": nombre(np.linalg.norm(r.x - ref)) if ref is not None else None,
        "rayonSpectral": rho,
    }


# --------------------------------------------------------------------------
# Modèles de requête
# --------------------------------------------------------------------------
class RequeteMatrice(BaseModel):
    A: Matrice


class RequeteSysteme(BaseModel):
    A: Matrice
    b: Vecteur


class RequeteTriangulaire(RequeteSysteme):
    type: Literal["inferieure", "superieure"] = "inferieure"


class RequeteGauss(RequeteSysteme):
    pivot: Literal["partiel", "aucun"] = "partiel"


class RequeteLU(RequeteSysteme):
    variante: Literal["plu", "lu"] = "plu"


class RequeteQR(BaseModel):
    A: Matrice
    methode: Literal["householder", "gram-schmidt"] = "householder"


class RequeteMoindresCarres(BaseModel):
    x: Vecteur
    y: Vecteur
    degre: int = Field(1, ge=1, le=15)


class RequeteIteratives(RequeteSysteme):
    methodes: list[Literal["jacobi", "gauss-seidel", "gradient-fixe", "gradient-optimal",
                           "gradient-conjugue", "gc-preconditionne"]]
    eps: float = Field(1e-10, gt=0)
    kmax: int = Field(2000, ge=1, le=200_000)
    relatif: bool = False
    alpha: Optional[float] = Field(None, gt=0)


SOURCES = {
    "sin": ("f(x) = π² sin(πx)  →  u = sin(πx)",
            lambda x: np.pi ** 2 * np.sin(np.pi * x), lambda x: np.sin(np.pi * x)),
    "constante": ("f(x) = 1  →  u = x(1−x)/2",
                  lambda x: np.ones_like(x), lambda x: x * (1 - x) / 2),
    "x2": ("f(x) = 12x²  →  u = x(1−x³)", lambda x: 12 * x ** 2, lambda x: x * (1 - x ** 3)),
}


class RequeteChaleur(BaseModel):
    source: Literal["sin", "constante", "x2"] = "sin"
    N: int = Field(50, ge=2, le=1000)
    methode: Literal["cholesky", "gauss", "gradient-conjugue", "gc-preconditionne",
                     "gauss-seidel", "jacobi"] = "cholesky"


# --------------------------------------------------------------------------
# Routes
# --------------------------------------------------------------------------
@app.get("/api/sante")
def sante():
    return {"statut": "ok", "version": anm.__version__}


@app.get("/api/exemples")
def exemples():
    """Matrices prédéfinies (tirées du cours)."""
    return [{"nom": nom, "A": tab(A), "b": tab(b)} for nom, (A, b) in MATRICES_PREDEFINIES.items()]


@app.post("/api/diagnostic")
def diagnostic(req: RequeteMatrice):
    """Propriétés, normes, spectre, valeurs singulières et méthode conseillée."""
    A = matrice(req.A)
    d = anm.diagnostic(A)
    vp = np.linalg.eigvals(A)
    return {
        "symetrique": d["symétrique"],
        "definiePositive": d["définie positive"],
        "diagonaleDominante": d["diagonale strictement dominante"],
        "luSansPivot": d["Δk inversibles (LU sans pivot)"],
        "normes": {"norme1": d["||A||₁"], "norme2": d["||A||₂"], "normeInf": d["||A||∞"],
                   "frobenius": d["||A||_F"]},
        "rayonSpectral": d["ρ(A)"],
        "conditionnement2": nombre(d["κ₂(A)"]),
        "valeursPropres": [{"re": float(z.real), "im": float(z.imag)} for z in vp],
        "valeursSingulieres": tab(anm.valeurs_singulieres(A)),
        "determinant": anm.determinant(A),
        "methodeConseillee": anm.recommander_methode(A),
    }


@app.get("/api/perturbation")
def perturbation():
    """Exemple 4.3.1 : sensibilité de la solution à une perturbation de b."""
    ex = EXEMPLE_MAL_CONDITIONNE
    x = anm.gauss(ex["A"], ex["b"])
    xp = anm.gauss(ex["A"], ex["b_perturbe"])
    eb = np.linalg.norm(ex["b"] - ex["b_perturbe"]) / np.linalg.norm(ex["b"])
    ex_ = np.linalg.norm(x - xp) / np.linalg.norm(x)
    return {"A": tab(ex["A"]), "b": tab(ex["b"]), "bPerturbe": tab(ex["b_perturbe"]),
            "x": tab(x), "xPerturbe": tab(xp), "erreurRelativeB": eb, "erreurRelativeX": ex_,
            "conditionnement2": anm.conditionnement(ex["A"])}


@app.post("/api/triangulaire")
def triangulaire(req: RequeteTriangulaire):
    """Descente (Alg. 2) ou remontée (Alg. 3) ; inverse triangulaire (Alg. 1)."""
    A, b = systeme(req.A, req.b)
    if req.type == "inferieure":
        x = anm.descente(A, b)
        inv = tab(anm.inverse_triangulaire_inferieure(A))
    else:
        x = anm.remontee(A, b)
        inv = None
    return {"x": tab(x), "residu": residu(A, x, b), "inverse": inv}


@app.post("/api/gauss")
def gauss(req: RequeteGauss):
    """Élimination de Gauss avec étapes intermédiaires [A(k) | b(k)]."""
    A, b = systeme(req.A, req.b)
    x, etapes = anm.gauss(A, b, pivot=req.pivot, etapes=True)
    n = A.shape[0]
    return {
        "x": tab(x), "residu": residu(A, x, b),
        "etapes": [{"k": e["k"], "description": e["description"], "Ab": tab(e["Ab"])}
                   for e in etapes],
        "complexite": n ** 3 / 3,
    }


@app.post("/api/lu")
def decomposition_lu(req: RequeteLU):
    """PA = LU (pivot partiel) ou A = LU, puis descente et remontée."""
    A, b = systeme(req.A, req.b)
    if req.variante == "plu":
        P, L, U = anm.plu(A)
    else:
        L, U = anm.lu(A)
        P = np.eye(A.shape[0])
    y = anm.descente(L, P @ b, diagonale_unite=True)
    x = anm.remontee(U, y)
    return {"P": tab(P), "L": tab(L), "U": tab(U), "y": tab(y), "x": tab(x),
            "erreurFactorisation": float(np.linalg.norm(P @ A - L @ U)),
            "residu": residu(A, x, b), "determinant": anm.determinant(A)}


@app.post("/api/cholesky")
def cholesky(req: RequeteSysteme):
    """A = B Bᵀ puis B y = b, Bᵀ x = y."""
    A, b = systeme(req.A, req.b)
    B = anm.cholesky(A)
    x = anm.resoudre_cholesky(A, b)
    n = A.shape[0]
    return {"B": tab(B), "x": tab(x), "erreurFactorisation": float(np.linalg.norm(A - B @ B.T)),
            "residu": residu(A, x, b), "complexiteCholesky": n ** 3 / 6,
            "complexiteLU": n ** 3 / 3}


@app.post("/api/qr")
def qr(req: RequeteQR):
    """Décomposition QR par Householder (Alg. 7) ou Gram-Schmidt."""
    A = matrice(req.A, carree=False)
    Q, R = anm.qr_householder(A) if req.methode == "householder" else anm.qr_gram_schmidt(A)
    return {"Q": tab(Q), "R": tab(R), "erreurFactorisation": float(np.linalg.norm(A - Q @ R)),
            "erreurOrthogonalite": float(np.linalg.norm(Q.T @ Q - np.eye(Q.shape[1])))}


@app.get("/api/qr/stabilite")
def qr_stabilite(n: int = 10):
    """Perte d'orthogonalité ‖QᵀQ − I‖ sur la matrice de Hilbert (Remarque 5.4.1)."""
    if not 2 <= n <= 20:
        raise HTTPException(400, "n doit être compris entre 2 et 20.")
    H = 1.0 / (np.arange(n)[:, None] + np.arange(n)[None, :] + 1)
    lignes = []
    for nom, f in [("Gram-Schmidt", anm.qr_gram_schmidt), ("Householder", anm.qr_householder)]:
        try:
            Q, _ = f(H)
            lignes.append({"methode": nom, "erreur": float(np.linalg.norm(Q.T @ Q - np.eye(n)))})
        except np.linalg.LinAlgError:
            lignes.append({"methode": nom, "erreur": None})
    return {"n": n, "conditionnement": anm.conditionnement(H), "resultats": lignes}


@app.post("/api/moindres-carres")
def moindres_carres(req: RequeteMoindresCarres):
    """Régression polynomiale par QR (Householder) et par l'équation normale."""
    x = np.asarray(req.x, dtype=float)
    y = np.asarray(req.y, dtype=float)
    if x.shape != y.shape or x.size <= req.degre:
        raise HTTPException(400, "Il faut autant de x que de y, et plus de points que le degré.")
    A = np.vander(x, req.degre + 1, increasing=True)
    coef_qr = anm.moindres_carres_qr(A, y)
    try:
        coef_ne = tab(anm.moindres_carres_normale(A, y))
    except ValueError:
        coef_ne = None  # AᵀA numériquement non définie positive
    rep = {"coefficientsQR": tab(coef_qr), "coefficientsNormale": coef_ne,
           "residu": residu(A, coef_qr, y), "conditionnementA": anm.conditionnement(A),
           "conditionnementAtA": nombre(anm.conditionnement(A.T @ A))}
    if req.degre == 1:
        a, b = anm.regression_lineaire(x, y)
        rep["formuleExplicite"] = {"a": float(a), "b": float(b)}
    return rep


@app.post("/api/iteratives")
def iteratives(req: RequeteIteratives):
    """Compare Jacobi, Gauss-Seidel, gradient (pas fixe / optimal) et gradient conjugué."""
    A, b = systeme(req.A, req.b)
    opts = dict(eps=req.eps, kmax=req.kmax, relatif=req.relatif)
    dp = anm.est_definie_positive(A)
    ref = np.linalg.solve(A, b)
    lam = np.linalg.eigvalsh(A) if dp else None
    resultats, erreurs = [], []
    for m in req.methodes:
        if m.startswith("gradient") or m.startswith("gc"):
            if not dp:
                erreurs.append(f"{m} : A doit être symétrique définie positive.")
                continue
        try:
            if m == "jacobi":
                r = anm.jacobi(A, b, **opts)
                rho = anm.rayon_spectral(anm.matrice_iteration(A, "jacobi"))
            elif m == "gauss-seidel":
                r = anm.gauss_seidel(A, b, **opts)
                rho = anm.rayon_spectral(anm.matrice_iteration(A, "gauss-seidel"))
            elif m == "gradient-fixe":
                r = anm.gradient_pas_fixe(A, b, alpha=req.alpha, **opts)
                rho = anm.rayon_spectral(anm.matrice_iteration(A, "gradient", req.alpha))
            elif m == "gradient-optimal":
                r, rho = anm.gradient_pas_optimal(A, b, **opts), None
            elif m == "gradient-conjugue":
                r, rho = anm.gradient_conjugue(A, b, **opts), None
            else:
                r, rho = anm.gradient_conjugue_preconditionne(A, b, **opts), None
        except ZeroDivisionError as e:
            erreurs.append(f"{m} : {e}")
            continue
        resultats.append(resultat_iteratif(r, ref, nombre(rho) if rho is not None else None))
    return {
        "definiePositive": dp,
        "diagonaleDominante": anm.est_diagonale_strictement_dominante(A),
        "alphaOptimal": float(2 / (lam[0] + lam[-1])) if dp else None,
        "alphaMax": float(2 / lam[-1]) if dp else None,
        "solutionExacte": tab(ref),
        "resultats": resultats,
        "erreurs": erreurs,
    }


@app.post("/api/chaleur")
def chaleur(req: RequeteChaleur):
    """Équation de la chaleur stationnaire −u'' = f, u(0) = u(1) = 0 (Exemple 4.1.1)."""
    libelle, f, uex = SOURCES[req.source]
    x, A, b = equation_chaleur(f, req.N)
    iterations, converge = None, True
    if req.methode == "cholesky":
        u = anm.resoudre_cholesky(A, b)
    elif req.methode == "gauss":
        u = anm.gauss(A, b)
    else:
        fn = {"gradient-conjugue": anm.gradient_conjugue,
              "gc-preconditionne": anm.gradient_conjugue_preconditionne,
              "gauss-seidel": anm.gauss_seidel, "jacobi": anm.jacobi}[req.methode]
        r = fn(A, b, eps=1e-8, kmax=50_000, relatif=True)
        u, iterations, converge = r.x, r.iterations, bool(r.converge)
    xf = np.linspace(0, 1, 300)
    return {
        "source": libelle,
        "x": tab(np.concatenate([[0], x, [1]])),
        "u": tab(np.concatenate([[0], u, [0]])),
        "xExact": tab(xf), "uExact": tab(uex(xf)),
        "erreurMax": float(np.max(np.abs(u - uex(x)))),
        "conditionnement": float(conditionnement_laplacien_theorique(req.N)),
        "iterations": iterations, "converge": converge,
    }
