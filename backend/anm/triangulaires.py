"""Chapitre 4 — Systèmes triangulaires.

Algorithme 1 : inverse d'une matrice triangulaire inférieure.
Algorithme 2 : descente (L x = b, L triangulaire inférieure).
Algorithme 3 : remontée (U x = b, U triangulaire supérieure).
"""
import numpy as np


def _verifier_carree(A):
    A = np.asarray(A, dtype=float)
    if A.ndim != 2 or A.shape[0] != A.shape[1]:
        raise ValueError("La matrice doit être carrée.")
    return A


def descente(L, b, diagonale_unite=False):
    """Résout L x = b avec L triangulaire inférieure (≈ n²/2 opérations).

    Si ``diagonale_unite`` est vrai, la diagonale de L est supposée égale à 1
    (cas du facteur L de la décomposition LU).
    """
    L = _verifier_carree(L)
    b = np.asarray(b, dtype=float).reshape(-1)
    n = L.shape[0]
    x = np.zeros(n)
    for i in range(n):
        s = 0.0
        for j in range(i):
            s += L[i, j] * x[j]
        d = 1.0 if diagonale_unite else L[i, i]
        if d == 0:
            raise ZeroDivisionError(f"Coefficient diagonal nul en position {i + 1}.")
        x[i] = (b[i] - s) / d
    return x


def remontee(U, b):
    """Résout U x = b avec U triangulaire supérieure (≈ n²/2 opérations)."""
    U = _verifier_carree(U)
    b = np.asarray(b, dtype=float).reshape(-1)
    n = U.shape[0]
    x = np.zeros(n)
    for i in range(n - 1, -1, -1):
        s = 0.0
        for j in range(i + 1, n):
            s += U[i, j] * x[j]
        if U[i, i] == 0:
            raise ZeroDivisionError(f"Coefficient diagonal nul en position {i + 1}.")
        x[i] = (b[i] - s) / U[i, i]
    return x


def inverse_triangulaire_inferieure(A):
    """Algorithme 1 : inverse B d'une matrice triangulaire inférieure (≈ n³/6)."""
    A = _verifier_carree(A)
    n = A.shape[0]
    B = np.zeros((n, n))
    for i in range(n):
        if A[i, i] == 0:
            raise ZeroDivisionError("Matrice non inversible (diagonale nulle).")
        B[i, i] = 1.0 / A[i, i]
        for j in range(i - 1, -1, -1):  # on calcule b_i(i-1), puis b_i(i-2), ...
            s = 0.0
            for k in range(j + 1, i + 1):
                s += B[i, k] * A[k, j]
            B[i, j] = -s / A[j, j]
    return B
