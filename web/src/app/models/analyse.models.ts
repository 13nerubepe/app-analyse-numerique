// Types des réponses de l'API REST Python (backend/api/main.py)
import { Matrice, Vecteur } from '@/app/pages/analyse/outils/matrice';

export interface Exemple { nom: string; A: Matrice; b: Vecteur; }
export interface Complexe { re: number; im: number; }

export interface Diagnostic {
  symetrique: boolean;
  definiePositive: boolean;
  diagonaleDominante: boolean;
  luSansPivot: boolean;
  normes: { norme1: number; norme2: number; normeInf: number; frobenius: number };
  rayonSpectral: number;
  conditionnement2: number | null;
  valeursPropres: Complexe[];
  valeursSingulieres: number[];
  determinant: number;
  methodeConseillee: string;
}

export interface Perturbation {
  A: Matrice; b: Vecteur; bPerturbe: Vecteur; x: Vecteur; xPerturbe: Vecteur;
  erreurRelativeB: number; erreurRelativeX: number; conditionnement2: number;
}

export interface ResultatTriangulaire { x: Vecteur; residu: number; inverse: Matrice | null; }

export interface EtapeGauss { k: number; description: string; Ab: Matrice; }
export interface ResultatGauss { x: Vecteur; residu: number; etapes: EtapeGauss[]; complexite: number; }

export interface ResultatLU {
  P: Matrice; L: Matrice; U: Matrice; y: Vecteur; x: Vecteur;
  erreurFactorisation: number; residu: number; determinant: number;
}

export interface ResultatCholesky {
  B: Matrice; x: Vecteur; erreurFactorisation: number; residu: number;
  complexiteCholesky: number; complexiteLU: number;
}

export interface ResultatQR { Q: Matrice; R: Matrice; erreurFactorisation: number; erreurOrthogonalite: number; }
export interface StabiliteQR {
  n: number; conditionnement: number; resultats: { methode: string; erreur: number | null }[];
}

export interface ResultatMoindresCarres {
  coefficientsQR: Vecteur; coefficientsNormale: Vecteur | null; residu: number;
  conditionnementA: number; conditionnementAtA: number | null;
  formuleExplicite?: { a: number; b: number };
}

export type MethodeIterative =
  | 'jacobi' | 'gauss-seidel' | 'gradient-fixe' | 'gradient-optimal'
  | 'gradient-conjugue' | 'gc-preconditionne';

export interface ResultatIteratif {
  methode: string; x: Vecteur; iterations: number; converge: boolean;
  residus: (number | null)[]; erreur: number | null; rayonSpectral: number | null;
}

export interface ResultatIteratives {
  definiePositive: boolean; diagonaleDominante: boolean;
  alphaOptimal: number | null; alphaMax: number | null;
  solutionExacte: Vecteur; resultats: ResultatIteratif[]; erreurs: string[];
}

export interface ResultatChaleur {
  source: string; x: Vecteur; u: Vecteur; xExact: Vecteur; uExact: Vecteur;
  erreurMax: number; conditionnement: number; iterations: number | null; converge: boolean;
}
