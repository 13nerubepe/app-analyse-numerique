import { Routes } from '@angular/router';
import { AppLayout } from './app/layout/component/app.layout';
import { Notfound } from './app/pages/notfound/notfound';
import { AppConstantRoute } from '@/app/constants';

// Analyse Numérique Matricielle : pour chaque module, une page « Données » (/<module>)
// et une page « Résultats » (/<module>/resultat) ouverte après le calcul.
export const appRoutes: Routes = [
    {
        path: '',
        component: AppLayout,
        children: [
            { path: '', pathMatch: 'full', redirectTo: AppConstantRoute.Accueil_PATH },
            {
                path: AppConstantRoute.Accueil_PATH,
                title: 'Tableau de bord',
                loadComponent: () => import('./app/pages/analyse/accueil/accueil').then((c) => c.AccueilComponent),
                data: { breadcrumb: 'Accueil' }
            },
            {
                path: 'normes',
                title: 'Normes & conditionnement',
                loadComponent: () => import('./app/pages/analyse/normes/normes-saisie').then((c) => c.NormesSaisie),
                data: { breadcrumb: 'Normes & conditionnement' }
            },
            {
                path: `normes/${AppConstantRoute.Resultat_PATH}`,
                title: 'Résultats · Normes & conditionnement',
                loadComponent: () => import('./app/pages/analyse/normes/normes-resultat').then((c) => c.NormesResultat),
                data: { breadcrumb: 'Résultats' }
            },
            {
                path: 'triangulaires',
                title: 'Systèmes triangulaires',
                loadComponent: () => import('./app/pages/analyse/triangulaires/triangulaires-saisie').then((c) => c.TriangulairesSaisie),
                data: { breadcrumb: 'Systèmes triangulaires' }
            },
            {
                path: `triangulaires/${AppConstantRoute.Resultat_PATH}`,
                title: 'Résultats · Systèmes triangulaires',
                loadComponent: () => import('./app/pages/analyse/triangulaires/triangulaires-resultat').then((c) => c.TriangulairesResultat),
                data: { breadcrumb: 'Résultats' }
            },
            {
                path: 'gauss',
                title: 'Pivot de Gauss',
                loadComponent: () => import('./app/pages/analyse/gauss/gauss-saisie').then((c) => c.GaussSaisie),
                data: { breadcrumb: 'Pivot de Gauss' }
            },
            {
                path: `gauss/${AppConstantRoute.Resultat_PATH}`,
                title: 'Résultats · Pivot de Gauss',
                loadComponent: () => import('./app/pages/analyse/gauss/gauss-resultat').then((c) => c.GaussResultat),
                data: { breadcrumb: 'Résultats' }
            },
            {
                path: 'lu',
                title: 'Décomposition LU',
                loadComponent: () => import('./app/pages/analyse/lu/lu-saisie').then((c) => c.LuSaisie),
                data: { breadcrumb: 'Décomposition LU' }
            },
            {
                path: `lu/${AppConstantRoute.Resultat_PATH}`,
                title: 'Résultats · Décomposition LU',
                loadComponent: () => import('./app/pages/analyse/lu/lu-resultat').then((c) => c.LuResultat),
                data: { breadcrumb: 'Résultats' }
            },
            {
                path: 'cholesky',
                title: 'Cholesky',
                loadComponent: () => import('./app/pages/analyse/cholesky/cholesky-saisie').then((c) => c.CholeskySaisie),
                data: { breadcrumb: 'Cholesky' }
            },
            {
                path: `cholesky/${AppConstantRoute.Resultat_PATH}`,
                title: 'Résultats · Cholesky',
                loadComponent: () => import('./app/pages/analyse/cholesky/cholesky-resultat').then((c) => c.CholeskyResultat),
                data: { breadcrumb: 'Résultats' }
            },
            {
                path: 'qr',
                title: 'Décomposition QR',
                loadComponent: () => import('./app/pages/analyse/qr/qr-saisie').then((c) => c.QrSaisie),
                data: { breadcrumb: 'Décomposition QR' }
            },
            {
                path: `qr/${AppConstantRoute.Resultat_PATH}`,
                title: 'Résultats · Décomposition QR',
                loadComponent: () => import('./app/pages/analyse/qr/qr-resultat').then((c) => c.QrResultat),
                data: { breadcrumb: 'Résultats' }
            },
            {
                path: 'moindres-carres',
                title: 'Moindres carrés',
                loadComponent: () => import('./app/pages/analyse/moindres-carres/moindres-carres-saisie').then((c) => c.MoindresCarresSaisie),
                data: { breadcrumb: 'Moindres carrés' }
            },
            {
                path: `moindres-carres/${AppConstantRoute.Resultat_PATH}`,
                title: 'Résultats · Moindres carrés',
                loadComponent: () => import('./app/pages/analyse/moindres-carres/moindres-carres-resultat').then((c) => c.MoindresCarresResultat),
                data: { breadcrumb: 'Résultats' }
            },
            {
                path: 'iteratives',
                title: 'Méthodes itératives',
                loadComponent: () => import('./app/pages/analyse/iteratives/iteratives-saisie').then((c) => c.IterativesSaisie),
                data: { breadcrumb: 'Méthodes itératives' }
            },
            {
                path: `iteratives/${AppConstantRoute.Resultat_PATH}`,
                title: 'Résultats · Méthodes itératives',
                loadComponent: () => import('./app/pages/analyse/iteratives/iteratives-resultat').then((c) => c.IterativesResultat),
                data: { breadcrumb: 'Résultats' }
            },
            {
                path: 'chaleur',
                title: 'Équation de la chaleur',
                loadComponent: () => import('./app/pages/analyse/chaleur/chaleur-saisie').then((c) => c.ChaleurSaisie),
                data: { breadcrumb: 'Équation de la chaleur' }
            },
            {
                path: `chaleur/${AppConstantRoute.Resultat_PATH}`,
                title: 'Résultats · Équation de la chaleur',
                loadComponent: () => import('./app/pages/analyse/chaleur/chaleur-resultat').then((c) => c.ChaleurResultat),
                data: { breadcrumb: 'Résultats' }
            },
        ]
    },
    { path: 'notfound', component: Notfound, title: 'Page introuvable' },
    { path: '**', redirectTo: '/notfound' }
];
