"""Matrices et exemples tirés du cours."""
import numpy as np


def laplacien_1d(N, h_carre=True):
    """Matrice A_h du laplacien discret (4.7) : (1/h²) tridiag(−1, 2, −1), h = 1/(N+1)."""
    A = 2 * np.eye(N) - np.eye(N, k=1) - np.eye(N, k=-1)
    if h_carre:
        h = 1.0 / (N + 1)
        A = A / h ** 2
    return A


def equation_chaleur(f, N):
    """Discrétise −u'' = f sur ]0,1[, u(0) = u(1) = 0 (Exemple 4.1.1).

    Renvoie (x_interieurs, A_h, b_h).
    """
    x = np.arange(1, N + 1) / (N + 1)
    return x, laplacien_1d(N), f(x)


def conditionnement_laplacien_theorique(N):
    """κ₂(A_h) = sin²(Nπ/(2(N+1))) / sin²(π/(2(N+1)))  (Exemple 4.3.2)."""
    return np.sin(N * np.pi / (2 * (N + 1))) ** 2 / np.sin(np.pi / (2 * (N + 1))) ** 2


# Exemple 4.3.1 : système mal conditionné (solution (1,1,1,1))
EXEMPLE_MAL_CONDITIONNE = {
    "A": np.array([[8, 6, 4, 1], [1, 4, 5, 1], [8, 4, 1, 1], [1, 4, 3, 6]], dtype=float),
    "b": np.array([19, 11, 14, 14], dtype=float),
    "b_perturbe": np.array([19.01, 11.05, 14.07, 14.05]),
}

# Exercice 1.3.1 : valeurs propres 1, 3, −5
EXERCICE_DIAGONALISATION = np.array([[1, 2, -2], [2, -3, 2], [-2, 2, 1]], dtype=float)

# Exemple 1.2.1
EXEMPLE_CHANGEMENT_BASE = {
    "A": np.array([[1, 0, 4], [2, 5, -3], [-1, 3, 2]], dtype=float),
    "P": np.array([[1, 1, 1], [1, 0, 1], [1, -1, 2]], dtype=float),
}

MATRICES_PREDEFINIES = {
    "Symétrique définie positive 3×3": (
        np.array([[4, 12, -16], [12, 37, -43], [-16, -43, 98]], dtype=float),
        np.array([1, 2, 3], dtype=float)),
    "Diagonale strictement dominante 4×4": (
        np.array([[10, -1, 2, 0], [-1, 11, -1, 3], [2, -1, 10, -1], [0, 3, -1, 8]], dtype=float),
        np.array([6, 25, -11, 15], dtype=float)),
    "Pivot nul (nécessite une permutation)": (
        np.array([[0, 2, 1], [1, 1, 1], [2, 1, 3]], dtype=float),
        np.array([3, 3, 6], dtype=float)),
    "Mal conditionnée (Exemple 4.3.1)": (
        EXEMPLE_MAL_CONDITIONNE["A"], EXEMPLE_MAL_CONDITIONNE["b"]),
    "Symétrique définie positive 4×4 (bien conditionnée)": (
        np.array([[4, 1, 0, 1], [1, 5, 1, 0], [0, 1, 6, 2], [1, 0, 2, 7]], dtype=float),
        np.array([1, 2, 3, 4], dtype=float)),
    "Laplacien discret N=6 (sans 1/h²)": (
        laplacien_1d(6, h_carre=False), np.ones(6)),
    "Exercice 1.3.1 (valeurs propres 1, 3, −5)": (
        EXERCICE_DIAGONALISATION, np.ones(3)),
}
