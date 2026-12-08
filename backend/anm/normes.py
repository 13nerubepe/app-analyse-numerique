"""Chapitres 2, 3 et 4 — Normes matricielles, rayon spectral, conditionnement."""
import numpy as np


def norme_1(A):
    """||A||₁ = max_j Σ_i |a_ij|  (max des sommes par colonne)."""
    return float(np.max(np.sum(np.abs(np.asarray(A, dtype=float)), axis=0)))


def norme_inf(A):
    """||A||∞ = max_i Σ_j |a_ij|  (max des sommes par ligne)."""
    return float(np.max(np.sum(np.abs(np.asarray(A, dtype=float)), axis=1)))


def valeurs_singulieres(A):
    """Racines carrées des valeurs propres de AᵀA, rangées par ordre décroissant."""
    A = np.asarray(A, dtype=float)
    lam = np.clip(np.linalg.eigvalsh(A.T @ A), 0, None)
    return np.sqrt(lam)[::-1]


def norme_2(A):
    """||A||₂ = plus grande valeur singulière de A (Proposition 3.3)."""
    return float(valeurs_singulieres(A)[0])


def norme_frobenius(A):
    """||A||_F = (Σ |a_ij|²)^{1/2} = sqrt(tr(AᵀA))."""
    A = np.asarray(A, dtype=float)
    return float(np.sqrt(np.sum(A ** 2)))


def rayon_spectral(A):
    """ρ(A) = max |λ|, λ ∈ σ(A)."""
    return float(np.max(np.abs(np.linalg.eigvals(np.asarray(A, dtype=float)))))


def conditionnement(A, p=2):
    """κ_p(A) = ||A||_p ||A⁻¹||_p pour p ∈ {1, 2, ∞}. κ₂ = μ1/μr (Proposition 4.1)."""
    A = np.asarray(A, dtype=float)
    if p == 2:
        s = valeurs_singulieres(A)
        return float(np.inf if s[-1] == 0 else s[0] / s[-1])
    Ainv = np.linalg.inv(A)
    if p == 1:
        return norme_1(A) * norme_1(Ainv)
    if p in (np.inf, "inf"):
        return norme_inf(A) * norme_inf(Ainv)
    raise ValueError("p doit valoir 1, 2 ou inf.")


def est_symetrique(A, tol=1e-12):
    A = np.asarray(A, dtype=float)
    return A.shape[0] == A.shape[1] and np.allclose(A, A.T, atol=tol)


def est_definie_positive(A):
    """Symétrique à valeurs propres strictement positives (Proposition 2.6)."""
    return est_symetrique(A) and bool(np.all(np.linalg.eigvalsh(np.asarray(A, float)) > 0))


def est_diagonale_strictement_dominante(A):
    """|a_ii| > Σ_{j≠i} |a_ij| pour tout i (Proposition 7.1)."""
    A = np.abs(np.asarray(A, dtype=float))
    d = np.diag(A)
    return bool(np.all(d > A.sum(axis=1) - d))


def sous_matrices_principales_inversibles(A):
    """Condition du Théorème 5.2 pour l'existence de LU sans permutation."""
    A = np.asarray(A, dtype=float)
    return all(abs(np.linalg.det(A[:k, :k])) > 1e-12 for k in range(1, A.shape[0] + 1))


def diagnostic(A):
    """Résumé des propriétés utiles pour choisir une méthode."""
    A = np.asarray(A, dtype=float)
    d = {
        "taille": A.shape,
        "symétrique": est_symetrique(A),
        "définie positive": est_definie_positive(A),
        "diagonale strictement dominante": est_diagonale_strictement_dominante(A),
        "Δk inversibles (LU sans pivot)": sous_matrices_principales_inversibles(A),
        "||A||₁": norme_1(A),
        "||A||₂": norme_2(A),
        "||A||∞": norme_inf(A),
        "||A||_F": norme_frobenius(A),
        "ρ(A)": rayon_spectral(A),
    }
    try:
        d["κ₂(A)"] = conditionnement(A, 2)
    except np.linalg.LinAlgError:
        d["κ₂(A)"] = float("inf")
    return d


def recommander_methode(A):
    """Méthode directe conseillée d'après le cours."""
    if est_definie_positive(A):
        return "Cholesky (≈ n³/6, deux fois plus rapide que LU)"
    if sous_matrices_principales_inversibles(A):
        return "LU sans permutation (≈ n³/3)"
    return "Gauss avec pivot partiel / PA = LU (≈ n³/3)"
