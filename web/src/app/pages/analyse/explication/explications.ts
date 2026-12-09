// Contenu des pages d'explication : une explication simple et détaillée par méthode.
// Tous les exemples chiffrés ont été vérifiés avec les algorithmes de l'API (backend/anm).

export interface BlocMatrice {
    titre: string;
    matrice?: number[][];
    vecteur?: number[];
    prefixe?: string;
    augmentee?: boolean;
}

export interface Explication {
    id: string;
    titre: string;
    icone: string;
    // Une phrase, compréhensible sans connaissance préalable
    enBref: string;
    // Pourquoi on en a besoin
    aQuoiCaSert: string[];
    // Dans quelles situations l'utiliser
    quandLUtiliser: string[];
    // L'idée générale, en langage simple
    idee: string;
    // Les étapes de l'algorithme
    etapes: { titre: string; texte: string }[];
    // Exemple déroulé à la main
    exemple: { enonce: string; donnees: BlocMatrice[]; deroule: string[]; resultat: string; resultats?: BlocMatrice[] };
    // Coût de calcul
    cout: { formule: string; texte: string };
    // Points à retenir et pièges
    aRetenir: string[];
}

export const EXPLICATIONS: Explication[] = [
    {
        id: 'normes',
        titre: 'Normes & conditionnement',
        icone: 'pi pi-gauge',
        enBref: 'Mesurer la « taille » d’une matrice et savoir si l’on peut faire confiance à la solution d’un système Ax = b.',
        aQuoiCaSert: [
            'Avant de résoudre Ax = b, on veut savoir si le problème est « sain » : a-t-il une solution unique, et cette solution est-elle sensible aux erreurs ?',
            'Les données réelles contiennent toujours de petites erreurs (mesures, arrondis de l’ordinateur). Le conditionnement dit de combien ces erreurs peuvent être amplifiées dans le résultat.',
            'Le rayon spectral sert à prévoir si une méthode itérative (Jacobi, Gauss-Seidel…) va converger.'
        ],
        quandLUtiliser: [
            'Avant de choisir une méthode de résolution.',
            'Quand un résultat paraît étrange : un grand conditionnement l’explique souvent.',
            'Pour comparer deux matrices ou mesurer un écart entre deux matrices.'
        ],
        idee: 'Une norme résume une matrice par un seul nombre : de combien elle peut « agrandir » un vecteur. Le conditionnement κ(A) = ‖A‖·‖A⁻¹‖ compare le plus grand et le plus petit agrandissement : s’ils sont très différents, la matrice écrase certaines directions et les erreurs explosent quand on l’inverse.',
        etapes: [
            { titre: '‖A‖₁ — norme des colonnes', texte: 'Pour chaque colonne, on additionne les valeurs absolues des coefficients ; on garde la plus grande somme.' },
            { titre: '‖A‖∞ — norme des lignes', texte: 'Même chose, mais ligne par ligne.' },
            { titre: '‖A‖₂ — norme spectrale', texte: 'C’est la plus grande valeur singulière de A, c’est-à-dire la racine de la plus grande valeur propre de AᵀA. C’est l’agrandissement maximal réel d’un vecteur.' },
            { titre: '‖A‖F — norme de Frobenius', texte: 'Racine de la somme des carrés de tous les coefficients, comme une longueur « à plat ». Facile à calculer, elle majore ‖A‖₂.' },
            { titre: 'ρ(A) — rayon spectral', texte: 'Plus grande valeur propre en valeur absolue (module si elle est complexe). Une méthode itérative converge si et seulement si ρ de sa matrice d’itération est < 1.' },
            { titre: 'κ₂(A) — conditionnement', texte: 'Rapport entre la plus grande et la plus petite valeur singulière. κ ≈ 1 : très bien ; κ ≥ 10³ : solution fragile.' },
            { titre: 'det(A) — déterminant', texte: 'Non nul : la matrice est inversible et Ax = b a une seule solution. Nul : pas de solution unique.' }
        ],
        exemple: {
            enonce: 'Prenons la matrice 2 × 2 suivante.',
            donnees: [{ titre: 'A', matrice: [[1, -2], [3, 4]] }],
            deroule: [
                '‖A‖₁ : colonne 1 → |1| + |3| = 4 ; colonne 2 → |−2| + |4| = 6 ; on garde 6.',
                '‖A‖∞ : ligne 1 → 1 + 2 = 3 ; ligne 2 → 3 + 4 = 7 ; on garde 7.',
                '‖A‖F = √(1 + 4 + 9 + 16) = √30 ≈ 5,477.',
                'AᵀA = [[10, 10], [10, 20]] a pour valeurs propres ≈ 26,18 et 3,82 ; les valeurs singulières sont donc ≈ 5,117 et 1,954, d’où ‖A‖₂ ≈ 5,117.',
                'κ₂(A) = 5,117 / 1,954 ≈ 2,62 : la matrice est bien conditionnée.',
                'Les valeurs propres de A sont complexes, de module √10, donc ρ(A) ≈ 3,162.',
                'det(A) = 1 × 4 − (−2) × 3 = 10 ≠ 0 : A est inversible.'
            ],
            resultat: '‖A‖₁ = 6, ‖A‖∞ = 7, ‖A‖₂ ≈ 5,117, ‖A‖F ≈ 5,477, ρ(A) ≈ 3,162, κ₂(A) ≈ 2,62, det(A) = 10.'
        },
        cout: { formule: '≈ n² pour ‖·‖₁, ‖·‖∞, ‖·‖F — davantage pour ‖·‖₂, ρ et κ', texte: 'Les normes 1, ∞ et Frobenius se calculent en parcourant la matrice une fois. ‖·‖₂, ρ et κ₂ demandent des valeurs propres, donc un calcul plus lourd.' },
        aRetenir: [
            'Un déterminant petit ne signifie pas que la matrice est « presque non inversible » : c’est le conditionnement qui le mesure.',
            'Une erreur relative ε sur b peut produire une erreur relative jusqu’à κ(A) × ε sur x.',
            'On a toujours ρ(A) ≤ ‖A‖ pour toute norme subordonnée.'
        ]
    },
    {
        id: 'triangulaires',
        titre: 'Systèmes triangulaires',
        icone: 'pi pi-sort-amount-down',
        enBref: 'Résoudre très rapidement un système dont la matrice n’a que des zéros d’un côté de la diagonale.',
        aQuoiCaSert: [
            'Un système triangulaire se résout inconnue par inconnue, sans aucune élimination.',
            'C’est la dernière étape de presque toutes les méthodes directes : Gauss, LU, Cholesky et QR ramènent tous le problème à un ou deux systèmes triangulaires.'
        ],
        quandLUtiliser: [
            'Quand la matrice est déjà triangulaire (inférieure ou supérieure).',
            'Après une factorisation LU, Cholesky ou QR.'
        ],
        idee: 'Dans un système triangulaire inférieur, la première équation ne contient qu’une inconnue : on la calcule tout de suite. On la remplace dans la deuxième équation, qui n’a plus qu’une inconnue, et ainsi de suite. C’est la descente. Pour une matrice triangulaire supérieure, on fait la même chose en partant de la dernière équation : c’est la remontée.',
        etapes: [
            { titre: 'Descente (L x = b)', texte: 'Pour i = 1, 2, …, n : xᵢ = (bᵢ − Σⱼ<ᵢ lᵢⱼ xⱼ) / lᵢᵢ.' },
            { titre: 'Remontée (U x = b)', texte: 'Pour i = n, n−1, …, 1 : xᵢ = (bᵢ − Σⱼ>ᵢ uᵢⱼ xⱼ) / uᵢᵢ.' },
            { titre: 'Condition', texte: 'Tous les coefficients diagonaux doivent être non nuls (sinon on divise par zéro et la matrice n’est pas inversible).' }
        ],
        exemple: {
            enonce: 'Résolvons L x = b avec une matrice triangulaire inférieure.',
            donnees: [{ titre: 'L', matrice: [[2, 0, 0], [1, 3, 0], [4, -1, 5]] }, { titre: 'b', vecteur: [2, 4, 8], prefixe: 'b' }],
            deroule: [
                'Équation 1 : 2 x₁ = 2, donc x₁ = 1.',
                'Équation 2 : 1 × 1 + 3 x₂ = 4, donc x₂ = (4 − 1) / 3 = 1.',
                'Équation 3 : 4 × 1 − 1 × 1 + 5 x₃ = 8, donc x₃ = (8 − 4 + 1) / 5 = 1.'
            ],
            resultat: 'x = (1, 1, 1).'
        },
        cout: { formule: '≈ n²/2 opérations', texte: 'Pour n = 1 000, environ 500 000 multiplications : c’est très rapide, bien moins que les n³/3 d’une élimination de Gauss.' },
        aRetenir: [
            'Descente : de la première à la dernière inconnue. Remontée : de la dernière à la première.',
            'Un zéro sur la diagonale bloque le calcul.',
            'L’inverse d’une matrice triangulaire inférieure est encore triangulaire inférieure (≈ n³/6 opérations).'
        ]
    },
    {
        id: 'gauss',
        titre: 'Pivot de Gauss',
        icone: 'pi pi-th-large',
        enBref: 'Transformer un système quelconque en système triangulaire en combinant les lignes, puis le résoudre par remontée.',
        aQuoiCaSert: [
            'C’est la méthode de référence pour résoudre un système linéaire Ax = b avec une matrice carrée quelconque.',
            'Elle sert aussi à calculer un déterminant ou à tester si une matrice est inversible.'
        ],
        quandLUtiliser: [
            'Pour résoudre un seul système de taille petite ou moyenne (quelques milliers d’inconnues).',
            'Quand la matrice n’a pas de propriété particulière (pas symétrique, pas creuse…).'
        ],
        idee: 'On utilise la première équation pour faire disparaître x₁ des équations suivantes, en leur retranchant un multiple bien choisi de cette première ligne. On recommence avec la deuxième équation pour éliminer x₂, et ainsi de suite. À la fin, la matrice est triangulaire supérieure et on termine par une remontée. Le coefficient qui sert à éliminer s’appelle le pivot.',
        etapes: [
            { titre: 'Choix du pivot', texte: 'À l’étape k, le pivot est le coefficient aₖₖ. Avec le pivot partiel, on échange d’abord la ligne k avec la ligne qui a le plus grand |aᵢₖ| en dessous : on évite ainsi les pivots nuls et on limite les erreurs d’arrondi.' },
            { titre: 'Élimination', texte: 'Pour chaque ligne i sous le pivot : on calcule le multiplicateur p = aᵢₖ / aₖₖ, puis Lᵢ ← Lᵢ − p × Lₖ (sans oublier le second membre b).' },
            { titre: 'Répétition', texte: 'On recommence pour k = 1, 2, …, n−1. La matrice devient triangulaire supérieure.' },
            { titre: 'Remontée', texte: 'On résout le système triangulaire obtenu en partant de la dernière inconnue.' }
        ],
        exemple: {
            enonce: 'Résolvons le système suivant (sans permutation, pour suivre facilement les calculs).',
            donnees: [{ titre: '[A | b]', matrice: [[2, 1, -1, 8], [-3, -1, 2, -11], [-2, 1, 2, -3]], augmentee: true }],
            deroule: [
                'Étape 1 — pivot a₁₁ = 2 : L₂ ← L₂ + 1,5 L₁ donne (0, 0,5, 0,5 | 1) ; L₃ ← L₃ + L₁ donne (0, 2, 1 | 5).',
                'Étape 2 — pivot a₂₂ = 0,5 : L₃ ← L₃ − 4 L₂ donne (0, 0, −1 | 1).',
                'Remontée : −x₃ = 1 donc x₃ = −1 ; 0,5 x₂ + 0,5 × (−1) = 1 donc x₂ = 3 ; 2 x₁ + 3 − (−1) = 8 donc x₁ = 2.'
            ],
            resultats: [{ titre: 'Système triangulaire obtenu [U | c]', matrice: [[2, 1, -1, 8], [0, 0.5, 0.5, 1], [0, 0, -1, 1]], augmentee: true }],
            resultat: 'x = (2, 3, −1).'
        },
        cout: { formule: '≈ n³/3 multiplications', texte: 'Doubler la taille du système multiplie le temps de calcul par 8. Pour n = 1 000, environ 333 millions d’opérations.' },
        aRetenir: [
            'Sans permutation, la méthode échoue dès qu’un pivot est nul : utilisez toujours le pivot partiel en pratique.',
            'Le déterminant est le produit des pivots, au signe près (le signe change à chaque permutation).',
            'Pour résoudre plusieurs systèmes avec la même matrice, préférez la décomposition LU.'
        ]
    },
    {
        id: 'lu',
        titre: 'Décomposition LU',
        icone: 'pi pi-clone',
        enBref: 'Écrire A = L × U, avec L triangulaire inférieure et U triangulaire supérieure, pour résoudre ensuite des systèmes très vite.',
        aQuoiCaSert: [
            'C’est le pivot de Gauss « mis en mémoire » : U est la matrice triangulaire obtenue, et L garde les multiplicateurs utilisés.',
            'Une fois la factorisation faite, chaque nouveau second membre b se résout en deux systèmes triangulaires seulement.'
        ],
        quandLUtiliser: [
            'Quand on doit résoudre Ax = b pour beaucoup de seconds membres b différents, avec la même matrice A.',
            'Pour calculer un déterminant ou l’inverse d’une matrice.'
        ],
        idee: 'On fait l’élimination de Gauss une seule fois, coûteuse (n³/3). On range les multiplicateurs dans L (avec des 1 sur la diagonale) et le résultat dans U. Pour résoudre Ax = b, on écrit LUx = b : on résout d’abord Ly = b (descente), puis Ux = y (remontée). Chacune ne coûte que n²/2.',
        etapes: [
            { titre: 'Factorisation', texte: 'Élimination de Gauss : le multiplicateur lᵢₖ = aᵢₖ / aₖₖ est rangé dans L, la matrice réduite devient U.' },
            { titre: 'Avec pivot partiel', texte: 'Si on échange des lignes, on les note dans une matrice de permutation P : on obtient PA = LU, possible pour toute matrice inversible.' },
            { titre: 'Descente', texte: 'On résout L y = P b.' },
            { titre: 'Remontée', texte: 'On résout U x = y.' }
        ],
        exemple: {
            enonce: 'Factorisons A (aucune permutation n’est nécessaire ici), puis résolvons Ax = b avec b = (4, 10, 24).',
            donnees: [{ titre: 'A', matrice: [[2, 1, 1], [4, 3, 3], [8, 7, 9]] }],
            deroule: [
                'Étape 1 — pivot 2 : multiplicateurs l₂₁ = 4/2 = 2 et l₃₁ = 8/2 = 4. On obtient les lignes (0, 1, 1) et (0, 3, 5).',
                'Étape 2 — pivot 1 : multiplicateur l₃₂ = 3/1 = 3. La dernière ligne devient (0, 0, 2).',
                'Descente L y = b : y₁ = 4, y₂ = 10 − 2 × 4 = 2, y₃ = 24 − 4 × 4 − 3 × 2 = 2.',
                'Remontée U x = y : x₃ = 2/2 = 1, x₂ = 2 − 1 = 1, x₁ = (4 − 1 − 1)/2 = 1.'
            ],
            resultats: [{ titre: 'L', matrice: [[1, 0, 0], [2, 1, 0], [4, 3, 1]] }, { titre: 'U', matrice: [[2, 1, 1], [0, 1, 1], [0, 0, 2]] }],
            resultat: 'A = LU et x = (1, 1, 1).'
        },
        cout: { formule: '≈ n³/3 une seule fois, puis ≈ n² par second membre', texte: 'Pour N seconds membres : n³/3 + N n² au lieu de N × n³/3 avec Gauss répété.' },
        aRetenir: [
            'A = LU sans permutation existe si toutes les sous-matrices principales en haut à gauche sont inversibles.',
            'Avec le pivot partiel, PA = LU existe pour toute matrice inversible.',
            'det(A) = ± produit des coefficients diagonaux de U.'
        ]
    },
    {
        id: 'cholesky',
        titre: 'Méthode de Cholesky',
        icone: 'pi pi-shield',
        enBref: 'Version deux fois plus rapide de LU pour les matrices symétriques définies positives : A = B × Bᵀ.',
        aQuoiCaSert: [
            'Beaucoup de problèmes réels (physique, statistiques, moindres carrés, optimisation) donnent des matrices symétriques définies positives.',
            'Pour elles, Cholesky est la méthode directe la plus rapide et la plus stable : pas besoin de pivot.'
        ],
        quandLUtiliser: [
            'Quand A est symétrique (A = Aᵀ) et définie positive (toutes ses valeurs propres sont > 0).',
            'Pour résoudre l’équation normale AᵀA x = Aᵀb des moindres carrés.',
            'Pour tester si une matrice symétrique est définie positive : l’algorithme échoue sinon.'
        ],
        idee: 'Comme A est symétrique, on peut choisir U = Lᵀ : on cherche une seule matrice triangulaire inférieure B telle que A = B Bᵀ. On calcule B colonne par colonne. Il n’y a qu’une matrice à calculer au lieu de deux : on fait deux fois moins de calculs.',
        etapes: [
            { titre: 'Coefficient diagonal', texte: 'bⱼⱼ = √(aⱼⱼ − Σₖ<ⱼ bⱼₖ²). La quantité sous la racine doit être > 0 : sinon A n’est pas définie positive.' },
            { titre: 'Sous la diagonale', texte: 'bᵢⱼ = (aᵢⱼ − Σₖ<ⱼ bᵢₖ bⱼₖ) / bⱼⱼ pour i > j.' },
            { titre: 'Résolution', texte: 'B y = b (descente), puis Bᵀ x = y (remontée).' }
        ],
        exemple: {
            enonce: 'Factorisons cette matrice symétrique définie positive.',
            donnees: [{ titre: 'A', matrice: [[4, 2, 2], [2, 5, 3], [2, 3, 6]] }],
            deroule: [
                'Colonne 1 : b₁₁ = √4 = 2 ; b₂₁ = 2/2 = 1 ; b₃₁ = 2/2 = 1.',
                'Colonne 2 : b₂₂ = √(5 − 1²) = 2 ; b₃₂ = (3 − 1 × 1)/2 = 1.',
                'Colonne 3 : b₃₃ = √(6 − 1² − 1²) = 2.'
            ],
            resultats: [{ titre: 'B', matrice: [[2, 0, 0], [1, 2, 0], [1, 1, 2]] }],
            resultat: 'A = B Bᵀ avec la matrice B ci-dessus.'
        },
        cout: { formule: '≈ n³/6 multiplications', texte: 'Deux fois moins que LU ou Gauss (n³/3), plus n racines carrées.' },
        aRetenir: [
            'Ne marche que pour les matrices symétriques définies positives.',
            'Une racine d’un nombre négatif ou nul pendant le calcul prouve que A n’est pas définie positive.',
            'Aucun pivot n’est nécessaire : la méthode est naturellement stable.'
        ]
    },
    {
        id: 'qr',
        titre: 'Décomposition QR',
        icone: 'pi pi-objects-column',
        enBref: 'Écrire A = Q × R avec Q orthogonale (elle conserve les longueurs) et R triangulaire supérieure.',
        aQuoiCaSert: [
            'C’est la méthode la plus fiable pour les problèmes de moindres carrés (régression) : elle évite de former AᵀA, qui aggrave le conditionnement.',
            'Elle fonctionne aussi pour les matrices rectangulaires (plus de lignes que de colonnes).',
            'Elle est à la base des algorithmes de calcul de valeurs propres.'
        ],
        quandLUtiliser: [
            'Pour les moindres carrés et la régression.',
            'Quand la matrice est mal conditionnée et que la précision compte.',
            'Pour construire une base orthonormée.'
        ],
        idee: 'Q a des colonnes de longueur 1, perpendiculaires entre elles : multiplier par Q ne déforme rien, donc n’amplifie pas les erreurs. Il existe deux façons de calculer QR. Gram-Schmidt rend les colonnes de A perpendiculaires une à une, en retirant à chaque colonne ses composantes sur les précédentes. Householder applique des « symétries miroir » qui annulent d’un coup tous les coefficients sous la diagonale d’une colonne.',
        etapes: [
            { titre: 'Gram-Schmidt', texte: 'Pour chaque colonne aᵢ : on retire ses projections sur q₁, …, qᵢ₋₁, puis on divise par la longueur obtenue. Les coefficients retirés forment R. Simple, mais sensible aux erreurs d’arrondi.' },
            { titre: 'Householder', texte: 'À chaque étape, une matrice miroir H = I − 2vvᵀ/‖v‖² envoie la colonne sur un multiple du premier vecteur de base. Q est le produit de ces miroirs. C’est la méthode stable, utilisée en pratique.' },
            { titre: 'Moindres carrés', texte: 'Pour min ‖Ax − b‖, on résout R x = Qᵀ b (une simple remontée).' }
        ],
        exemple: {
            enonce: 'Décomposons A par Gram-Schmidt.',
            donnees: [{ titre: 'A', matrice: [[3, 1], [4, 2]] }],
            deroule: [
                'Colonne 1 : a₁ = (3, 4), de longueur 5, donc q₁ = (0,6 ; 0,8) et r₁₁ = 5.',
                'Colonne 2 : r₁₂ = q₁ · a₂ = 0,6 × 1 + 0,8 × 2 = 2,2. On retire 2,2 q₁ de a₂ : il reste (−0,32 ; 0,24).',
                'Ce reste a pour longueur 0,4 : r₂₂ = 0,4 et q₂ = (−0,8 ; 0,6).'
            ],
            resultats: [{ titre: 'Q', matrice: [[0.6, -0.8], [0.8, 0.6]] }, { titre: 'R', matrice: [[5, 2.2], [0, 0.4]] }],
            resultat: 'A = QR, avec QᵀQ = I.'
        },
        cout: { formule: '≈ m n² − n³/3 (Householder)', texte: 'Environ deux fois plus cher que LU pour une matrice carrée, mais beaucoup plus stable.' },
        aRetenir: [
            'Q est orthogonale : QᵀQ = I, et ‖Qx‖ = ‖x‖.',
            'Gram-Schmidt perd l’orthogonalité sur les matrices mal conditionnées ; Householder la conserve.',
            'QR est la méthode recommandée pour la régression.'
        ]
    },
    {
        id: 'moindres-carres',
        titre: 'Moindres carrés',
        icone: 'pi pi-chart-scatter',
        enBref: 'Trouver la courbe (droite, polynôme…) qui passe au plus près d’un nuage de points.',
        aQuoiCaSert: [
            'Quand on a plus d’équations que d’inconnues (par exemple 100 mesures pour 2 paramètres), il n’existe en général aucune solution exacte.',
            'On cherche alors la solution qui rend l’erreur la plus petite possible : c’est la régression linéaire ou polynomiale.'
        ],
        quandLUtiliser: [
            'Pour ajuster un modèle à des données expérimentales.',
            'Pour faire une prévision à partir d’une tendance.',
            'Chaque fois que le système Ax = b a plus de lignes que de colonnes.'
        ],
        idee: 'On cherche les coefficients x qui minimisent la somme des carrés des écarts entre les mesures et le modèle, ‖Ax − b‖². Il y a deux façons de les calculer. L’équation normale AᵀA x = Aᵀb est simple, mais elle élève le conditionnement au carré. La méthode QR (A = QR, puis R x = Qᵀb) est plus sûre.',
        etapes: [
            { titre: 'Construire A', texte: 'Pour un polynôme de degré k, chaque ligne de A vaut (1, xᵢ, xᵢ², …, xᵢᵏ) et b contient les yᵢ.' },
            { titre: 'Équation normale', texte: 'Résoudre AᵀA x = Aᵀb par Cholesky (AᵀA est symétrique définie positive).' },
            { titre: 'Méthode QR', texte: 'Décomposer A = QR, puis résoudre R x = Qᵀb par remontée.' },
            { titre: 'Cas d’une droite', texte: 'Pour y = a x + b : a = (moyenne(xy) − moyenne(x) moyenne(y)) / (moyenne(x²) − moyenne(x)²) et b = moyenne(y) − a moyenne(x).' }
        ],
        exemple: {
            enonce: 'Cherchons la droite la plus proche des points (0, 1), (1, 3), (2, 4), (3, 6).',
            donnees: [{ titre: 'Points (x, y)', matrice: [[0, 1], [1, 3], [2, 4], [3, 6]] }],
            deroule: [
                'Moyennes : x̄ = 1,5 et ȳ = 3,5.',
                'Σ (xᵢ − x̄)(yᵢ − ȳ) = 3,75 + 0,25 + 0,25 + 3,75 = 8.',
                'Σ (xᵢ − x̄)² = 2,25 + 0,25 + 0,25 + 2,25 = 5.',
                'Pente a = 8 / 5 = 1,6 ; ordonnée à l’origine b = 3,5 − 1,6 × 1,5 = 1,1.'
            ],
            resultat: 'La droite des moindres carrés est y = 1,6 x + 1,1.'
        },
        cout: { formule: 'Équation normale ≈ m n²/2 + n³/6 — QR ≈ m n² − n³/3', texte: 'm est le nombre de points, n le nombre de coefficients. Les deux coûts sont proches ; QR est plus précis.' },
        aRetenir: [
            'κ(AᵀA) = κ(A)² : l’équation normale peut perdre beaucoup de précision.',
            'Un degré trop élevé « colle » au bruit des données (sur-ajustement).',
            'La méthode QR est la référence.'
        ]
    },
    {
        id: 'iteratives',
        titre: 'Méthodes itératives',
        icone: 'pi pi-sync',
        enBref: 'Partir d’une solution approchée et l’améliorer pas à pas jusqu’à atteindre la précision voulue.',
        aQuoiCaSert: [
            'Pour les très grands systèmes (des millions d’inconnues), les méthodes directes en n³ deviennent trop lentes et trop gourmandes en mémoire.',
            'Les méthodes itératives ne font que des produits matrice × vecteur, très rapides, surtout quand la matrice contient beaucoup de zéros.'
        ],
        quandLUtiliser: [
            'Grandes matrices creuses (beaucoup de zéros), par exemple issues de la discrétisation d’équations physiques.',
            'Quand une solution approchée suffit.',
            'Jacobi et Gauss-Seidel : matrices à diagonale dominante. Gradient et gradient conjugué : matrices symétriques définies positives.'
        ],
        idee: 'On découpe A = M − N avec M facile à inverser (sa diagonale pour Jacobi, sa partie triangulaire inférieure pour Gauss-Seidel), et on répète x ← M⁻¹(N x + b). Les méthodes de gradient voient le problème comme la recherche du fond d’une « vallée » et descendent dans la direction de plus forte pente. Le gradient conjugué choisit des directions de descente indépendantes : en théorie, il trouve la solution exacte en au plus n étapes.',
        etapes: [
            { titre: 'Jacobi', texte: 'Chaque nouvelle composante xᵢ se calcule avec les anciennes valeurs des autres : xᵢ ← (bᵢ − Σⱼ≠ᵢ aᵢⱼ xⱼ) / aᵢᵢ.' },
            { titre: 'Gauss-Seidel', texte: 'Même formule, mais on utilise tout de suite les composantes déjà mises à jour : en général deux fois plus rapide que Jacobi.' },
            { titre: 'Gradient', texte: 'x ← x + α r, où r = b − Ax est le résidu. Le pas α est fixe (convergence si α < 2/λmax) ou optimal à chaque itération.' },
            { titre: 'Gradient conjugué', texte: 'Les directions de descente sont « conjuguées » : on ne refait jamais le travail déjà fait. C’est la méthode la plus efficace pour les matrices symétriques définies positives.' },
            { titre: 'Arrêt', texte: 'On s’arrête quand le résidu ‖b − Ax‖ est plus petit qu’une tolérance ε, ou après kmax itérations.' }
        ],
        exemple: {
            enonce: 'Résolvons 4 x₁ + x₂ = 1 et x₁ + 3 x₂ = 2 en partant de x = (0, 0). La solution exacte est (1/11, 7/11) ≈ (0,0909 ; 0,6364).',
            donnees: [{ titre: 'A', matrice: [[4, 1], [1, 3]] }, { titre: 'b', vecteur: [1, 2], prefixe: 'b' }],
            deroule: [
                'Jacobi, itération 1 : x₁ = (1 − 0)/4 = 0,25 ; x₂ = (2 − 0)/3 ≈ 0,6667.',
                'Jacobi, itération 2 : x₁ = (1 − 0,6667)/4 ≈ 0,0833 ; x₂ = (2 − 0,25)/3 ≈ 0,5833.',
                'Jacobi, itération 3 : x ≈ (0,1042 ; 0,6389).',
                'Gauss-Seidel, itération 1 : x₁ = 0,25, puis x₂ = (2 − 0,25)/3 ≈ 0,5833 (on utilise déjà le nouveau x₁).',
                'Gauss-Seidel, itération 3 : x ≈ (0,0920 ; 0,6360), déjà très proche de la solution.',
                'Rayon spectral de la matrice d’itération : ≈ 0,289 pour Jacobi, ≈ 0,083 pour Gauss-Seidel. Plus il est petit, plus la convergence est rapide.'
            ],
            resultat: 'Les deux méthodes convergent vers x ≈ (0,0909 ; 0,6364), Gauss-Seidel bien plus vite.'
        },
        cout: { formule: '≈ n² opérations par itération (moins si la matrice est creuse)', texte: 'Le coût total dépend du nombre d’itérations, donc de la vitesse de convergence (rayon spectral, conditionnement).' },
        aRetenir: [
            'Une méthode A = M − N converge si et seulement si ρ(M⁻¹N) < 1.',
            'Diagonale strictement dominante : Jacobi et Gauss-Seidel convergent toujours.',
            'Le gradient conjugué converge en au plus n itérations (en arithmétique exacte) ; un préconditionneur l’accélère encore.'
        ]
    }
];

export function trouverExplication(id: string | null): Explication | undefined {
    return EXPLICATIONS.find((e) => e.id === id);
}
