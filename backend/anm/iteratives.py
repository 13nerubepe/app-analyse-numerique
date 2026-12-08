"""Chapitres 7, 8 et 9 — Méthodes itératives.

* Jacobi (Algorithme 9) et Gauss-Seidel (Algorithme 10)
* Gradient à pas fixe / Richardson (Algorithme 11) et à pas optimal
* Gradient conjugué (Algorithme 13) et gradient conjugué préconditionné (Algorithme 15)

Chaque méthode renvoie un objet ``Resultat`` contenant la solution approchée,
le nombre d'itérations et l'historique des normes des résidus ||b − A x_k||₂.
Critère d'arrêt : ||r_k||₂ < ε (ou ||r_k||₂ / ||b||₂ < ε si ``relatif=True``) et k < kmax.
"""
from dataclasses import dataclass, field

import numpy as np

from .triangulaires import descente


@dataclass
class Resultat:
    x: np.ndarray
    iterations: int
    converge: bool
    residus: list = field(default_factory=list)
    methode: str = ""

    def __repr__(self):
        etat = "convergé" if self.converge else "NON convergé"
        return (f"Resultat({self.methode}: {etat} en {self.iterations} itérations, "
                f"||r|| = {self.residus[-1]:.3e})")


def _preparer(A, b, x0):
    A = np.asarray(A, dtype=float)
    b = np.asarray(b, dtype=float).reshape(-1)
    x = np.zeros_like(b) if x0 is None else np.array(x0, dtype=float).reshape(-1)
    return A, b, x


def _seuil(b, eps, relatif):
    return eps * (np.linalg.norm(b) or 1.0) if relatif else eps


def methode_iterative_generale(A, b, resoudre_M, x0=None, eps=1e-10, kmax=10_000,
                               relatif=False, nom="splitting"):
    """Algorithme 8 : x_{k+1} = x_k + y avec M y = r_k (décomposition A = M − N)."""
    A, b, x = _preparer(A, b, x0)
    r = b - A @ x
    residus = [np.linalg.norm(r)]
    seuil = _seuil(b, eps, relatif)
    k = 0
    while residus[-1] >= seuil and k < kmax:
        y = resoudre_M(r)
        x = x + y
        r = b - A @ x
        residus.append(np.linalg.norm(r))
        k += 1
        if not np.isfinite(residus[-1]):
            break
    return Resultat(x, k, residus[-1] < seuil, residus, nom)


def jacobi(A, b, x0=None, eps=1e-10, kmax=10_000, relatif=False):
    """Méthode de Jacobi : M = D, N = D − A (Algorithme 9)."""
    A = np.asarray(A, dtype=float)
    d = np.diag(A).copy()
    if np.any(d == 0):
        raise ZeroDivisionError("La diagonale de A doit être inversible.")
    return methode_iterative_generale(A, b, lambda r: r / d, x0, eps, kmax, relatif, "Jacobi")


def gauss_seidel(A, b, x0=None, eps=1e-10, kmax=10_000, relatif=False):
    """Méthode de Gauss-Seidel : M = D − E = tril(A), N = F (Algorithme 10)."""
    A = np.asarray(A, dtype=float)
    T = np.tril(A)
    if np.any(np.diag(A) == 0):
        raise ZeroDivisionError("La diagonale de A doit être inversible.")
    return methode_iterative_generale(A, b, lambda r: descente(T, r), x0, eps, kmax,
                                      relatif, "Gauss-Seidel")


def matrice_iteration(A, methode="jacobi", alpha=None):
    """Matrice d'itération L = M⁻¹N : J = I − D⁻¹A, L_GS = I − (D−E)⁻¹A, L_G = I − αA."""
    A = np.asarray(A, dtype=float)
    n = A.shape[0]
    if methode == "jacobi":
        return np.eye(n) - A / np.diag(A)[:, None]
    if methode == "gauss-seidel":
        return np.eye(n) - np.linalg.solve(np.tril(A), A)
    if methode == "gradient":
        if alpha is None:
            alpha = pas_optimal_fixe(A)
        return np.eye(n) - alpha * A
    raise ValueError("methode inconnue")


def pas_optimal_fixe(A):
    """α_opt = 2 / (λ1 + λn) (Proposition 8.3), A symétrique définie positive."""
    lam = np.linalg.eigvalsh(np.asarray(A, dtype=float))
    return 2.0 / (lam[0] + lam[-1])


def gradient_pas_fixe(A, b, alpha=None, x0=None, eps=1e-10, kmax=10_000, relatif=False):
    """Algorithme du gradient à pas fixe (méthode de Richardson) : x_{k+1} = x_k + α r_k.

    Converge ssi 0 < α < 2/λn. Par défaut α = α_opt = 2/(λ1+λn).
    """
    A = np.asarray(A, dtype=float)
    if alpha is None:
        alpha = pas_optimal_fixe(A)
    res = methode_iterative_generale(A, b, lambda r: alpha * r, x0, eps, kmax, relatif,
                                     f"Gradient pas fixe (α={alpha:.4g})")
    return res


def gradient_pas_optimal(A, b, x0=None, eps=1e-10, kmax=10_000, relatif=False):
    """Gradient à pas optimal : α_k = ||r_k||² / (A r_k . r_k)."""
    A, b, x = _preparer(A, b, x0)
    r = b - A @ x
    residus = [np.linalg.norm(r)]
    seuil = _seuil(b, eps, relatif)
    k = 0
    while residus[-1] >= seuil and k < kmax:
        Ar = A @ r
        alpha = (r @ r) / (Ar @ r)
        x = x + alpha * r
        r = r - alpha * Ar
        residus.append(np.linalg.norm(r))
        k += 1
    return Resultat(x, k, residus[-1] < seuil, residus, "Gradient pas optimal")


def gradient_conjugue(A, b, x0=None, eps=1e-10, kmax=None, relatif=False):
    """Algorithme 13 — gradient conjugué (A symétrique définie positive).

    En arithmétique exacte, converge en au plus n itérations (Proposition 9.1).
    """
    A, b, x = _preparer(A, b, x0)
    if kmax is None:
        kmax = 10 * len(b)
    r = b - A @ x
    p = r.copy()
    residus = [np.linalg.norm(r)]
    seuil = _seuil(b, eps, relatif)
    k = 0
    while residus[-1] >= seuil and k < kmax:
        c = r @ r
        y = A @ p
        alpha = c / (y @ p)
        x = x + alpha * p
        r = r - alpha * y
        beta = (r @ r) / c
        p = r + beta * p
        residus.append(np.linalg.norm(r))
        k += 1
    return Resultat(x, k, residus[-1] < seuil, residus, "Gradient conjugué")


def gradient_conjugue_preconditionne(A, b, M=None, x0=None, eps=1e-10, kmax=None,
                                     relatif=False):
    """Algorithme 15 — gradient conjugué préconditionné.

    M : préconditionneur symétrique défini positif. Si None, préconditionneur
    diagonal (Jacobi) M = diag(a11, ..., ann). On résout M q = r à chaque itération.
    """
    A, b, x = _preparer(A, b, x0)
    if kmax is None:
        kmax = 10 * len(b)
    if M is None:
        d = np.diag(A).copy()
        resoudre_M = lambda r: r / d  # noqa: E731
        nom = "GC préconditionné (diagonal)"
    else:
        M = np.asarray(M, dtype=float)
        resoudre_M = lambda r: np.linalg.solve(M, r)  # noqa: E731
        nom = "GC préconditionné"
    r = b - A @ x
    q = resoudre_M(r)
    p = q.copy()
    residus = [np.linalg.norm(r)]
    seuil = _seuil(b, eps, relatif)
    k = 0
    while residus[-1] >= seuil and k < kmax:
        c = q @ r
        y = A @ p
        alpha = c / (y @ p)
        x = x + alpha * p
        r = r - alpha * y
        q = resoudre_M(r)
        beta = (q @ r) / c
        p = q + beta * p
        residus.append(np.linalg.norm(r))
        k += 1
    return Resultat(x, k, residus[-1] < seuil, residus, nom)
