"""Chapitre 5 — Méthodes directes de résolution des systèmes linéaires.

* Algorithme de Gauss (sans permutation — Algorithme 4 — et avec pivot partiel)
* Décomposition LU (Algorithme 5) et PA = LU (Théorème 5.1)
* Méthode de Cholesky (Algorithme 6)
* Décomposition QR par Gram-Schmidt (Théorème 5.4)
* Décomposition QR par Householder (Algorithme 7, chapitre 6)
"""
import numpy as np

from .triangulaires import descente, remontee

EPS = 1e-14


def _carree(A):
    A = np.array(A, dtype=float)  # copie : on ne modifie jamais l'entrée
    if A.ndim != 2 or A.shape[0] != A.shape[1]:
        raise ValueError("La matrice doit être carrée.")
    return A


# --------------------------------------------------------------------------
# Algorithme de Gauss
# --------------------------------------------------------------------------
def gauss(A, b, pivot="partiel", etapes=False):
    """Résout A x = b par l'élimination de Gauss suivie de la remontée.

    pivot : "aucun"   -> Algorithme 4 (échoue si un pivot a_kk^(k) est nul)
            "partiel" -> on permute la ligne k avec la ligne i0 telle que
                         |a_i0k^(k)| = max_{i>=k} |a_ik^(k)|  (Remarque 5.1.1)
    etapes : si vrai, renvoie aussi la liste des systèmes [A^(k) | b^(k)].

    Retour : x  (ou  (x, liste_etapes) si etapes=True)
    """
    A = _carree(A)
    b = np.array(b, dtype=float).reshape(-1)
    n = A.shape[0]
    if b.size != n:
        raise ValueError("Dimensions de A et b incompatibles.")
    historique = [{"k": 0, "description": "Système initial", "Ab": np.column_stack([A, b]).copy()}]

    for k in range(n - 1):
        description = ""
        if pivot == "partiel":
            i0 = k + int(np.argmax(np.abs(A[k:, k])))
            if i0 != k:
                A[[k, i0]] = A[[i0, k]]
                b[[k, i0]] = b[[i0, k]]
                description = f"Permutation L{k + 1} ↔ L{i0 + 1}. "
        elif pivot == "aucun":
            pass
        else:
            raise ValueError("pivot doit valoir 'aucun' ou 'partiel'.")

        if abs(A[k, k]) < EPS:
            if pivot == "aucun":
                raise ZeroDivisionError(
                    f"Pivot nul à l'étape {k + 1} : utilisez le pivot partiel.")
            raise np.linalg.LinAlgError("Matrice singulière (pas de pivot non nul).")

        for i in range(k + 1, n):
            p = A[i, k] / A[k, k]
            for j in range(k, n):
                A[i, j] -= p * A[k, j]
            b[i] -= p * b[k]
        description += f"Élimination sous le pivot a{k + 1}{k + 1} = {A[k, k]:.6g}."
        historique.append({"k": k + 1, "description": description,
                           "Ab": np.column_stack([A, b]).copy()})

    if abs(A[n - 1, n - 1]) < EPS:
        raise np.linalg.LinAlgError("Matrice singulière.")
    x = remontee(A, b)
    return (x, historique) if etapes else x


# --------------------------------------------------------------------------
# Décomposition LU
# --------------------------------------------------------------------------
def lu_compacte(A):
    """Algorithme 5 : renvoie Y contenant U (partie sup.) et L (partie stricte inf.)."""
    Y = _carree(A)
    n = Y.shape[0]
    for k in range(n - 1):
        if abs(Y[k, k]) < EPS:
            raise ZeroDivisionError(
                f"Pivot nul à l'étape {k + 1} : la sous-matrice principale Δ{k + 1} "
                "n'est pas inversible. Utilisez plu().")
        for i in range(k + 1, n):
            Y[i, k] = Y[i, k] / Y[k, k]
            for j in range(k + 1, n):
                Y[i, j] = Y[i, j] - Y[i, k] * Y[k, j]
    return Y


def lu(A):
    """Décomposition A = LU sans permutation (Théorème 5.2). Renvoie (L, U)."""
    Y = lu_compacte(A)
    L = np.tril(Y, -1) + np.eye(Y.shape[0])
    U = np.triu(Y)
    return L, U


def plu(A):
    """Décomposition PA = LU avec pivot partiel (Théorème 5.1). Renvoie (P, L, U)."""
    U = _carree(A)
    n = U.shape[0]
    L = np.eye(n)
    P = np.eye(n)
    for k in range(n - 1):
        i0 = k + int(np.argmax(np.abs(U[k:, k])))
        if abs(U[i0, k]) < EPS:
            raise np.linalg.LinAlgError("Matrice singulière.")
        if i0 != k:
            U[[k, i0]] = U[[i0, k]]
            P[[k, i0]] = P[[i0, k]]
            L[[k, i0], :k] = L[[i0, k], :k]
        for i in range(k + 1, n):
            L[i, k] = U[i, k] / U[k, k]
            U[i, k:] -= L[i, k] * U[k, k:]
            U[i, k] = 0.0
    return P, L, U


def resoudre_lu(A, B):
    """Résout A X = B (B vecteur ou matrice de seconds membres) via PA = LU.

    Coût : n³/3 + N n²  au lieu de  N n³/3 avec N systèmes (section 5.2).
    """
    P, L, U = plu(A)
    B = np.asarray(B, dtype=float)
    une_colonne = B.ndim == 1
    B2 = B.reshape(len(B), -1)
    X = np.column_stack([remontee(U, descente(L, P @ B2[:, c], diagonale_unite=True))
                         for c in range(B2.shape[1])])
    return X[:, 0] if une_colonne else X


def determinant(A):
    """det(A) = (-1)^{nb permutations} * prod(u_ii)  (Remarque 5.2.3)."""
    try:
        P, _, U = plu(A)
    except np.linalg.LinAlgError:
        return 0.0
    signe = round(np.linalg.det(P))  # ±1 pour une matrice de permutation
    return float(signe * np.prod(np.diag(U)))


# --------------------------------------------------------------------------
# Cholesky
# --------------------------------------------------------------------------
def cholesky(A):
    """Algorithme 6 : A = B Bᵀ, B triangulaire inférieure à diagonale > 0 (≈ n³/6)."""
    A = _carree(A)
    if not np.allclose(A, A.T):
        raise ValueError("La matrice doit être symétrique.")
    n = A.shape[0]
    B = np.zeros((n, n))
    for j in range(n):
        s = 0.0
        for k in range(j):
            s += B[j, k] ** 2
        d = A[j, j] - s
        if d <= 0:
            raise ValueError("La matrice n'est pas définie positive.")
        B[j, j] = np.sqrt(d)
        for i in range(j + 1, n):
            s = 0.0
            for k in range(j):
                s += B[i, k] * B[j, k]
            B[i, j] = (A[i, j] - s) / B[j, j]
    return B


def resoudre_cholesky(A, b):
    """Résout A x = b (A symétrique définie positive) : B y = b puis Bᵀ x = y."""
    B = cholesky(A)
    return remontee(B.T, descente(B, b))


# --------------------------------------------------------------------------
# QR
# --------------------------------------------------------------------------
def qr_gram_schmidt(A):
    """Décomposition QR par le procédé de Gram-Schmidt (Théorème 5.4).

    Sensible aux erreurs d'arrondi (Remarque 5.4.1) : à but pédagogique.
    """
    A = np.array(A, dtype=float)
    m, n = A.shape
    Q = np.zeros((m, n))
    R = np.zeros((n, n))
    for i in range(n):
        e = A[:, i].copy()
        for j in range(i):
            R[j, i] = Q[:, j] @ A[:, i]
            e -= R[j, i] * Q[:, j]
        R[i, i] = np.linalg.norm(e)
        if R[i, i] < EPS:
            raise np.linalg.LinAlgError("Colonnes linéairement dépendantes.")
        Q[:, i] = e / R[i, i]
    return Q, R


def householder(v):
    """Matrice de Householder H(v) = I - 2 v vᵀ / ||v||² (Définition 6.1)."""
    v = np.asarray(v, dtype=float).reshape(-1)
    nv2 = v @ v
    if nv2 == 0:
        return np.eye(v.size)
    return np.eye(v.size) - 2.0 * np.outer(v, v) / nv2


def qr_householder(A):
    """Algorithme 7 (Householder) : A = QR, Q ∈ M_m orthogonale, R ∈ M_{m,n}.

    Choix du signe de α pour que β soit le plus grand possible (stabilité).
    Coût ≈ m n² − n³/3.
    """
    R = np.array(A, dtype=float)
    m, n = R.shape
    if m < n:
        raise ValueError("Il faut m ≥ n.")
    Q = np.eye(m)
    for k in range(min(n, m - 1)):  # rien à annuler sous un dernier coefficient isolé
        v = R[k:, k].copy()
        nv = np.linalg.norm(v)
        if nv < EPS:
            continue
        alpha = -nv if v[0] >= 0 else nv
        beta = alpha ** 2 - alpha * v[0]
        w = v.copy()
        w[0] = v[0] - alpha
        # Application de H(w) aux colonnes k..n de R :  b <- b - (w.b / β) w
        for j in range(k, n):
            gamma = (w @ R[k:, j]) / beta
            R[k:, j] -= gamma * w
        # Accumulation de Q = H1 H2 ... Hn
        for i in range(m):
            gamma = (Q[i, k:] @ w) / beta
            Q[i, k:] -= gamma * w
        R[k + 1:, k] = 0.0
    return Q, R
