import numpy as np
import pytest

import anm
from anm.exemples import (EXEMPLE_MAL_CONDITIONNE, EXERCICE_DIAGONALISATION,
                          EXEMPLE_CHANGEMENT_BASE, laplacien_1d,
                          conditionnement_laplacien_theorique, equation_chaleur)

rng = np.random.default_rng(0)


def spd(n):
    B = rng.standard_normal((n, n))
    return B @ B.T + n * np.eye(n)


def dominante(n):
    A = rng.standard_normal((n, n))
    A += np.diag(np.abs(A).sum(axis=1) + 1)
    return A


# ---------------- Triangulaires ----------------
def test_descente_remontee():
    L = np.tril(rng.standard_normal((6, 6))) + 5 * np.eye(6)
    U = L.T.copy()
    b = rng.standard_normal(6)
    assert np.allclose(anm.descente(L, b), np.linalg.solve(L, b))
    assert np.allclose(anm.remontee(U, b), np.linalg.solve(U, b))


def test_inverse_triangulaire():
    L = np.tril(rng.standard_normal((5, 5))) + 4 * np.eye(5)
    assert np.allclose(anm.inverse_triangulaire_inferieure(L) @ L, np.eye(5))


# ---------------- Gauss / LU ----------------
@pytest.mark.parametrize("n", [2, 5, 20])
def test_gauss(n):
    A = rng.standard_normal((n, n))
    b = rng.standard_normal(n)
    assert np.allclose(anm.gauss(A, b), np.linalg.solve(A, b))


def test_gauss_pivot_nul():
    A = np.array([[0, 2, 1], [1, 1, 1], [2, 1, 3]], float)
    b = A @ np.array([1, 1, 1.0])
    with pytest.raises(ZeroDivisionError):
        anm.gauss(A, b, pivot="aucun")
    assert np.allclose(anm.gauss(A, b), [1, 1, 1])


def test_gauss_etapes():
    A = dominante(4)
    x, et = anm.gauss(A, np.ones(4), etapes=True)
    assert len(et) == 4
    assert np.allclose(np.tril(et[-1]["Ab"][:, :4], -1), 0)


def test_lu_et_plu():
    A = dominante(6)
    L, U = anm.lu(A)
    assert np.allclose(L @ U, A)
    M = rng.standard_normal((7, 7))
    P, L, U = anm.plu(M)
    assert np.allclose(P @ M, L @ U)
    assert np.allclose(np.diag(L), 1) and np.allclose(np.triu(U), U)


def test_resoudre_lu_plusieurs_seconds_membres():
    A = rng.standard_normal((5, 5))
    B = rng.standard_normal((5, 3))
    assert np.allclose(anm.resoudre_lu(A, B), np.linalg.solve(A, B))


def test_determinant():
    A = rng.standard_normal((5, 5))
    assert np.isclose(anm.determinant(A), np.linalg.det(A))


# ---------------- Cholesky ----------------
def test_cholesky():
    A = spd(8)
    B = anm.cholesky(A)
    assert np.allclose(B @ B.T, A)
    assert np.allclose(B, np.linalg.cholesky(A))
    b = rng.standard_normal(8)
    assert np.allclose(anm.resoudre_cholesky(A, b), np.linalg.solve(A, b))


def test_cholesky_non_dp():
    with pytest.raises(ValueError):
        anm.cholesky(np.array([[1, 2], [2, 1.0]]))


# ---------------- QR ----------------
def test_qr_gram_schmidt():
    A = rng.standard_normal((6, 4))
    Q, R = anm.qr_gram_schmidt(A)
    assert np.allclose(Q @ R, A) and np.allclose(Q.T @ Q, np.eye(4))


@pytest.mark.parametrize("m,n", [(5, 5), (8, 3), (10, 6)])
def test_qr_householder(m, n):
    A = rng.standard_normal((m, n))
    Q, R = anm.qr_householder(A)
    assert np.allclose(Q @ R, A)
    assert np.allclose(Q.T @ Q, np.eye(m))
    assert np.allclose(np.triu(R), R)


def test_matrice_householder():
    v = rng.standard_normal(4)
    H = anm.householder(v)
    assert np.allclose(H, H.T) and np.allclose(H @ H, np.eye(4))
    e = np.eye(4)[0]
    assert np.allclose(anm.householder(v + np.linalg.norm(v) * e) @ v,
                       -np.linalg.norm(v) * e)


# ---------------- Moindres carrés ----------------
def test_moindres_carres():
    A = rng.standard_normal((20, 4))
    b = rng.standard_normal(20)
    ref = np.linalg.lstsq(A, b, rcond=None)[0]
    assert np.allclose(anm.moindres_carres_normale(A, b), ref)
    assert np.allclose(anm.moindres_carres_qr(A, b), ref)


def test_regression():
    x = np.linspace(0, 1, 30)
    y = 3 * x + 2 + 0.01 * rng.standard_normal(30)
    a, b = anm.regression_lineaire(x, y)
    c = anm.regression_polynomiale(x, y, 1)
    assert np.allclose([b, a], c)


# ---------------- Itératives ----------------
def test_jacobi_gauss_seidel():
    A = dominante(10)
    b = rng.standard_normal(10)
    ref = np.linalg.solve(A, b)
    rj = anm.jacobi(A, b)
    rg = anm.gauss_seidel(A, b)
    assert rj.converge and rg.converge
    assert np.allclose(rj.x, ref) and np.allclose(rg.x, ref)
    assert anm.rayon_spectral(anm.matrice_iteration(A, "jacobi")) < 1


def test_gradients():
    A = spd(10)
    b = rng.standard_normal(10)
    ref = np.linalg.solve(A, b)
    for res in (anm.gradient_pas_fixe(A, b), anm.gradient_pas_optimal(A, b),
                anm.gradient_conjugue(A, b), anm.gradient_conjugue_preconditionne(A, b)):
        assert res.converge, res
        assert np.allclose(res.x, ref)


def test_gradient_diverge_si_pas_trop_grand():
    A = spd(5)
    lam_max = np.linalg.eigvalsh(A)[-1]
    res = anm.gradient_pas_fixe(A, np.ones(5), alpha=2.5 / lam_max, kmax=200)
    assert not res.converge


def test_gc_converge_en_n_iterations():
    A = laplacien_1d(30, h_carre=False)
    res = anm.gradient_conjugue(A, np.ones(30), eps=1e-10)
    assert res.iterations <= 30


def test_chaleur():
    # -u'' = pi² sin(pi x)  =>  u = sin(pi x)
    x, A, b = equation_chaleur(lambda t: np.pi ** 2 * np.sin(np.pi * t), 50)
    u = anm.resoudre_cholesky(A, b)
    assert np.max(np.abs(u - np.sin(np.pi * x))) < 1e-3


# ---------------- Normes ----------------
def test_normes():
    A = rng.standard_normal((5, 5))
    assert np.isclose(anm.norme_1(A), np.linalg.norm(A, 1))
    assert np.isclose(anm.norme_inf(A), np.linalg.norm(A, np.inf))
    assert np.isclose(anm.norme_2(A), np.linalg.norm(A, 2))
    assert np.isclose(anm.norme_frobenius(A), np.linalg.norm(A, "fro"))
    assert np.isclose(anm.conditionnement(A), np.linalg.cond(A))
    assert anm.rayon_spectral(A) <= anm.norme_2(A) + 1e-12  # Théorème 3.2


def test_exemples_du_cours():
    ex = EXEMPLE_MAL_CONDITIONNE
    assert np.allclose(anm.gauss(ex["A"], ex["b"]), 1)
    # Le polycopié indique −2.31 pour x'1 ; la valeur exacte est −2.34.
    assert np.allclose(anm.gauss(ex["A"], ex["b_perturbe"]), [-2.34, 9.745, -4.85, -1.34])
    assert np.allclose(sorted(np.linalg.eigvals(EXERCICE_DIAGONALISATION).real), [-5, 1, 3])
    A, P = EXEMPLE_CHANGEMENT_BASE["A"], EXEMPLE_CHANGEMENT_BASE["P"]
    assert np.isclose(np.trace(np.linalg.solve(P, A @ P)), np.trace(A))
    N = 10
    assert np.isclose(anm.conditionnement(laplacien_1d(N)),
                      conditionnement_laplacien_theorique(N))
