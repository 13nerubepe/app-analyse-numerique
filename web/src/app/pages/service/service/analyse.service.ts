import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, shareReplay, throwError } from 'rxjs';

import { environment } from '@/environments/environment';
import { Matrice, Vecteur } from '@/app/pages/analyse/outils/matrice';
import {
    Diagnostic, Exemple, MethodeIterative, Perturbation, ResultatChaleur, ResultatCholesky, ResultatGauss,
    ResultatIteratives, ResultatLU, ResultatMoindresCarres, ResultatQR, ResultatTriangulaire, StabiliteQR,
} from '@/app/models/analyse.models';

// Adresse de base de l'API Python, sans slash final
const API = environment.apiUrl.replace(/\/+$/, '');

// Appels à l'API REST Python (FastAPI) qui exécute les algorithmes du cours
@Injectable({ providedIn: 'root' })
export class AnalyseService {
  private http = inject(HttpClient);
  private exemples$?: Observable<Exemple[]>;

  private post<T>(route: string, corps: unknown): Observable<T> {
    return this.http.post<T>(`${API}/${route}`, corps).pipe(catchError(traduireErreur));
  }

  private get<T>(route: string): Observable<T> {
    return this.http.get<T>(`${API}/${route}`).pipe(catchError(traduireErreur));
  }

  sante() { return this.get<{ statut: string; version: string }>('sante'); }

  exemples(): Observable<Exemple[]> {
    return (this.exemples$ ??= this.get<Exemple[]>('exemples').pipe(shareReplay(1)));
  }

  diagnostic(A: Matrice) { return this.post<Diagnostic>('diagnostic', { A }); }
  perturbation() { return this.get<Perturbation>('perturbation'); }

  triangulaire(A: Matrice, b: Vecteur, type: 'inferieure' | 'superieure') {
    return this.post<ResultatTriangulaire>('triangulaire', { A, b, type });
  }

  gauss(A: Matrice, b: Vecteur, pivot: 'partiel' | 'aucun') {
    return this.post<ResultatGauss>('gauss', { A, b, pivot });
  }

  lu(A: Matrice, b: Vecteur, variante: 'plu' | 'lu') {
    return this.post<ResultatLU>('lu', { A, b, variante });
  }

  cholesky(A: Matrice, b: Vecteur) { return this.post<ResultatCholesky>('cholesky', { A, b }); }

  qr(A: Matrice, methode: 'householder' | 'gram-schmidt') {
    return this.post<ResultatQR>('qr', { A, methode });
  }

  stabiliteQR(n: number) { return this.get<StabiliteQR>(`qr/stabilite?n=${n}`); }

  moindresCarres(x: Vecteur, y: Vecteur, degre: number) {
    return this.post<ResultatMoindresCarres>('moindres-carres', { x, y, degre });
  }

  iteratives(corps: {
    A: Matrice; b: Vecteur; methodes: MethodeIterative[];
    eps: number; kmax: number; relatif: boolean; alpha?: number | null;
  }) {
    return this.post<ResultatIteratives>('iteratives', corps);
  }

  chaleur(source: string, N: number, methode: string) {
    return this.post<ResultatChaleur>('chaleur', { source, N, methode });
  }
}

/** Transforme une erreur HTTP en message lisible. */
function traduireErreur(e: HttpErrorResponse) {
  let message: string;
  if (e.status === 0 || e.status === 504 || e.status === 502)
    message = "L'API Python est injoignable. Lancez-la avec : uvicorn api.main:app --port 8000";
  else if (typeof e.error?.detail === 'string') message = e.error.detail;
  else if (Array.isArray(e.error?.detail))
    message = e.error.detail.map((d: { msg: string }) => d.msg).join(' ; ');
  else message = `Erreur ${e.status} : ${e.message}`;
  return throwError(() => new Error(message));
}
