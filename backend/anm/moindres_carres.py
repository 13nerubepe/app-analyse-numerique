"""Chapitre 6 — Problème des moindres carrés  min ||Ax − b||₂  (A ∈ M_{m,n}, m > n)."""
import numpy as np

from .directes import qr_householder, resoudre_cholesky
from .triangulaires import remontee


def moindres_carres_normale(A, b):
    """Équation normale AᵀA x = Aᵀb résolue par Cholesky (Lemme 6.1).

    Coût ≈ m n(n+1)/2 + n³/6.
    """
    A = np.asarray(A, dtype=float)
    b = np.asarray(b, dtype=float).reshape(-1)
    return resoudre_cholesky(A.T @ A, A.T @ b)


def moindres_carres_qr(A, b):
    """Méthode QR (Householder) : R x = Qᵀ b sur les n premières lignes (section 6.2).

    Évite le calcul de AᵀA ; coût ≈ m n² − n³/3.
    """
    A = np.asarray(A, dtype=float)
    b = np.asarray(b, dtype=float).reshape(-1)
    n = A.shape[1]
    Q, R = qr_householder(A)
    c = Q.T @ b
    return remontee(R[:n, :n], c[:n])


def regression_polynomiale(x, y, degre=1, methode="qr"):
    """Ajuste P(X) = a0 + a1 X + ... + ak X^k aux points (xi, yi) (Exemple 4.2.1).

    Renvoie les coefficients [a0, ..., ak].
    """
    x = np.asarray(x, dtype=float)
    y = np.asarray(y, dtype=float)
    A = np.vander(x, degre + 1, increasing=True)
    if methode == "qr":
        return moindres_carres_qr(A, y)
    return moindres_carres_normale(A, y)


def regression_lineaire(x, y):
    """Formule explicite (k = 1) : a = (E(XY) − E(X)E(Y)) / (E(X²) − E(X)²), b = E(Y) − aE(X)."""
    x = np.asarray(x, dtype=float)
    y = np.asarray(y, dtype=float)
    ex, ey = x.mean(), y.mean()
    a = ((x * y).mean() - ex * ey) / ((x ** 2).mean() - ex ** 2)
    return a, ey - a * ex
