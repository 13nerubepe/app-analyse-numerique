import numpy as np
from fastapi.testclient import TestClient

from api.main import app

client = TestClient(app)
A = [[10, -1, 2, 0], [-1, 11, -1, 3], [2, -1, 10, -1], [0, 3, -1, 8]]
b = [6, 25, -11, 15]
SPD = [[4, 1, 0, 1], [1, 5, 1, 0], [0, 1, 6, 2], [1, 0, 2, 7]]
REF = np.linalg.solve(A, b)


def post(url, **data):
    r = client.post(url, json=data)
    assert r.status_code == 200, r.text
    return r.json()


def test_sante_et_exemples():
    assert client.get("/api/sante").json()["statut"] == "ok"
    ex = client.get("/api/exemples").json()
    assert len(ex) >= 4 and "A" in ex[0]


def test_diagnostic():
    d = post("/api/diagnostic", A=SPD)
    assert d["symetrique"] and d["definiePositive"]
    assert d["methodeConseillee"].startswith("Cholesky")
    assert np.isclose(d["normes"]["norme2"], np.linalg.norm(SPD, 2))


def test_gauss_et_erreur_pivot():
    d = post("/api/gauss", A=A, b=b)
    assert np.allclose(d["x"], REF) and len(d["etapes"]) == 4
    r = client.post("/api/gauss", json={"A": [[0, 1], [1, 1]], "b": [1, 2], "pivot": "aucun"})
    assert r.status_code == 400 and "Pivot nul" in r.json()["detail"]


def test_dimensions_invalides():
    assert client.post("/api/gauss", json={"A": [[1, 2]], "b": [1]}).status_code == 400
    assert client.post("/api/gauss", json={"A": A, "b": [1, 2]}).status_code == 400


def test_lu_cholesky_qr():
    d = post("/api/lu", A=A, b=b)
    assert d["erreurFactorisation"] < 1e-12 and np.allclose(d["x"], REF)
    d = post("/api/cholesky", A=SPD, b=b)
    assert d["erreurFactorisation"] < 1e-12
    assert client.post("/api/cholesky", json={"A": [[1, 2], [0, 1]], "b": [1, 1]}).status_code == 400
    d = post("/api/qr", A=[[1, 2], [3, 4], [5, 6]])
    assert d["erreurFactorisation"] < 1e-12 and d["erreurOrthogonalite"] < 1e-12
    s = client.get("/api/qr/stabilite?n=10").json()
    assert s["resultats"][0]["erreur"] > s["resultats"][1]["erreur"]


def test_triangulaire():
    L = [[2, 0, 0], [1, 3, 0], [4, -1, 5]]
    d = post("/api/triangulaire", A=L, b=[2, 4, 8], type="inferieure")
    assert d["residu"] < 1e-12 and d["inverse"] is not None


def test_moindres_carres():
    x = np.linspace(0, 1, 20)
    y = 2 * x + 1
    d = post("/api/moindres-carres", x=x.tolist(), y=y.tolist(), degre=1)
    assert np.allclose(d["coefficientsQR"], [1, 2])
    assert np.isclose(d["formuleExplicite"]["a"], 2)


def test_iteratives():
    d = post("/api/iteratives", A=SPD, b=b, methodes=[
        "jacobi", "gauss-seidel", "gradient-fixe", "gradient-optimal", "gradient-conjugue",
        "gc-preconditionne"])
    assert len(d["resultats"]) == 6 and all(r["converge"] for r in d["resultats"])
    d = post("/api/iteratives", A=[[1, 2], [3, 1]], b=[1, 1], methodes=["gradient-conjugue"])
    assert d["resultats"] == [] and d["erreurs"]


def test_chaleur():
    for m in ["cholesky", "gauss", "gradient-conjugue", "gauss-seidel"]:
        d = post("/api/chaleur", source="sin", N=40, methode=m)
        assert d["erreurMax"] < 1e-3 and d["converge"]


def test_perturbation():
    d = client.get("/api/perturbation").json()
    assert np.allclose(d["x"], 1) and d["erreurRelativeX"] > 100 * d["erreurRelativeB"]
