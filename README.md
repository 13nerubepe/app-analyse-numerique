# Analyse Numérique Matricielle

Application web qui implémente les algorithmes d'**analyse numérique matricielle**.

- **`backend/` — API REST en Python ([FastAPI](https://fastapi.tiangolo.com/))**. Elle contient tous
  les algorithmes, codés à la main en suivant les pseudo-codes du polycopié (paquet `anm`).
- **`web/` — frontend Angular 21 basé sur le template [Sakai](https://sakai.primeng.org/)
  (PrimeNG + Tailwind)**. Pour chaque méthode, on saisit les données sur une page **Données** ;
  le calcul ouvre une page **Résultats** avec des indicateurs clés, des onglets, le retour
  « Modifier les données » et l'impression.

```
app-analyse-numerique/
├── backend/
│   ├── anm/                    algorithmes du cours
│   │   ├── triangulaires.py    descente, remontée, inverse triangulaire (Alg. 1–3)
│   │   ├── directes.py         Gauss (Alg. 4 + pivot partiel), LU (Alg. 5), PA = LU,
│   │   │                       Cholesky (Alg. 6), QR Gram-Schmidt et Householder (Alg. 7)
│   │   ├── moindres_carres.py  équation normale, méthode QR, régression
│   │   ├── iteratives.py       Jacobi (Alg. 9), Gauss-Seidel (Alg. 10), gradient (Alg. 11),
│   │   │                       gradient conjugué (Alg. 13) et préconditionné (Alg. 15)
│   │   ├── normes.py           ‖·‖₁, ‖·‖₂, ‖·‖∞, Frobenius, ρ(A), κ(A)
│   │   └── exemples.py         laplacien discret, exemples du polycopié
│   ├── api/main.py             routes REST
│   └── tests/                  tests pytest (algorithmes + API)
└── web/                        application Angular (Sakai)
    └── src/app/
        ├── layout/             barre du haut, menu latéral, pied de page (Sakai)
        ├── models/             types des réponses de l'API
        └── pages/
            ├── service/service/analyse.service.ts          appels à l'API Python
            ├── service/service/session-calculs.service.ts  dernière saisie et dernier résultat
            └── analyse/
                ├── composants/  en-tête, saisie de matrice, tableau, indicateurs, graphique…
                ├── accueil/     tableau de bord (une carte par méthode)
                ├── explication/ page d'explication simple et détaillée de chaque méthode
                └── <module>/    <module>-saisie.ts (Données) et <module>-resultat.ts (Résultats)
```

## Lancer le projet

### 1. API Python (port 8000)

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate          # Linux / macOS : source .venv/bin/activate
pip install -r requirements.txt
uvicorn api.main:app --reload --port 8000
```

Documentation interactive de l'API (Swagger) : http://localhost:8000/docs

### 2. Frontend Angular (port 4200)

Dans un second terminal :

```bash
cd web
npm install
npm start
```

Ouvrir http://localhost:4200. L'adresse de l'API se règle dans `web/src/environments/environment.ts`
(`apiUrl: 'http://localhost:8000/api'`).

## Déploiement en ligne

Le frontend se déploie sur **Netlify** et l'API Python sur **Render** (Netlify ne peut pas exécuter
une API Python). Netlify transmet les appels `/api/*` à Render : le site et l'API semblent n'en faire qu'un.

```
navigateur ──► Netlify (site Angular)  ──/api/*──►  Render (API FastAPI)
```

### 1. API Python sur Render

1. Sur https://render.com, **New → Blueprint**, puis choisir ce dépôt GitHub.
2. Render lit `render.yaml` et crée le service `analyse-numerique-api` (offre gratuite).
3. Une fois déployé, vérifier https://analyse-numerique-api.onrender.com/api/sante.

Si Render donne une autre adresse au service, la reporter dans `netlify.toml` (ligne `to = …`).
Sur l'offre gratuite, le service s'endort après 15 minutes d'inactivité : le premier appel suivant
prend alors 30 à 60 secondes.

### 2. Site Angular sur Netlify

1. Sur https://app.netlify.com, **Add new site → Import an existing project**, puis choisir ce dépôt GitHub.
2. Netlify lit `netlify.toml` : dossier `web`, commande `npm run build`, publication de
   `dist/sakai-ng/browser`. Il n'y a rien à saisir.
3. Cliquer sur **Deploy**. Chaque `git push` sur `main` redéploie ensuite le site automatiquement.

## Routes de l'API

| Méthode | Route | Rôle |
|---|---|---|
| GET  | `/api/sante` | état de l'API |
| GET  | `/api/exemples` | matrices prédéfinies du cours |
| POST | `/api/diagnostic` | propriétés, normes, spectre, κ₂, méthode conseillée |
| GET  | `/api/perturbation` | exemple 4.3.1 (sensibilité aux perturbations) |
| POST | `/api/triangulaire` | descente / remontée |
| POST | `/api/gauss` | élimination de Gauss avec étapes `[A⁽ᵏ⁾ \| b⁽ᵏ⁾]` |
| POST | `/api/lu` | PA = LU ou A = LU, puis résolution |
| POST | `/api/cholesky` | A = BBᵀ, puis résolution |
| POST | `/api/qr` | QR (Householder ou Gram-Schmidt) |
| GET  | `/api/qr/stabilite?n=10` | perte d'orthogonalité sur la matrice de Hilbert |
| POST | `/api/moindres-carres` | régression polynomiale (QR et équation normale) |
| POST | `/api/iteratives` | Jacobi, Gauss-Seidel, gradient, gradient conjugué |

## Tests

```bash
cd backend
pip install -r requirements-dev.txt
pytest -q
```

Les tests comparent chaque algorithme à NumPy, vérifient les routes de l'API et contrôlent les
exemples du cours. Ils vérifient en particulier :
- la solution `(1,1,1,1)` de l'exemple 4.3.1 ;
- les valeurs propres `1, 3, −5` de l'exercice 1.3.1 ;
- la formule du conditionnement du laplacien (exemple 4.3.2) ;
- la convergence du gradient conjugué en au plus `n` itérations.

> Dans l'exemple 4.3.1, le polycopié indique `x′₁ = −2.31` ; la valeur exacte est `−2.34`.
