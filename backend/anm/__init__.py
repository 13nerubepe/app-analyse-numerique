"""anm — Analyse Numérique Matricielle.

Implémentation des algorithmes du cours « Analyse Numérique Matricielle »
(Pr. TEMGOUA Etienne) : systèmes triangulaires, Gauss, LU, Cholesky, QR,
moindres carrés, Jacobi, Gauss-Seidel, gradient et gradient conjugué.
"""
from .triangulaires import descente, remontee, inverse_triangulaire_inferieure
from .directes import (gauss, lu, lu_compacte, plu, resoudre_lu, determinant,
                       cholesky, resoudre_cholesky, qr_gram_schmidt, householder,
                       qr_householder)
from .moindres_carres import (moindres_carres_normale, moindres_carres_qr,
                              regression_polynomiale, regression_lineaire)
from .iteratives import (Resultat, methode_iterative_generale, jacobi, gauss_seidel,
                         matrice_iteration, pas_optimal_fixe, gradient_pas_fixe,
                         gradient_pas_optimal, gradient_conjugue,
                         gradient_conjugue_preconditionne)
from .normes import (norme_1, norme_2, norme_inf, norme_frobenius, valeurs_singulieres,
                     rayon_spectral, conditionnement, est_symetrique, est_definie_positive,
                     est_diagonale_strictement_dominante,
                     sous_matrices_principales_inversibles, diagnostic, recommander_methode)
from . import exemples

__version__ = "1.0.0"
