import { Injectable, WritableSignal, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';

export interface Calcul<E = unknown, R = unknown> {
  entree: E;
  resultat: R;
  date: string;
}

const CLE = 'anm-calculs';

/**
 * Conserve la dernière saisie et le dernier résultat de chaque module.
 * L'écran « Résultats » les lit, et l'écran « Données » s'en sert pour préremplir le formulaire.
 * Les calculs sont aussi gardés dans sessionStorage, pour survivre à un rafraîchissement de la page.
 */
@Injectable({ providedIn: 'root' })
export class SessionCalculs {
  private router = inject(Router);
  private calculs = signal<Record<string, Calcul>>(this.charger());

  lire<E, R>(module: string): Calcul<E, R> | undefined {
    return this.calculs()[module] as Calcul<E, R> | undefined;
  }

  entree<E>(module: string): E | undefined {
    return this.lire<E, unknown>(module)?.entree;
  }

  enregistrer<E, R>(module: string, entree: E, resultat: R): void {
    this.calculs.update((c) => ({ ...c, [module]: { entree, resultat, date: new Date().toISOString() } }));
    try {
      sessionStorage.setItem(CLE, JSON.stringify(this.calculs()));
    } catch {
      /* stockage indisponible : on garde seulement la mémoire */
    }
  }

  /**
   * Lance un appel à l'API, enregistre le résultat puis ouvre l'écran Résultats du module.
   * Les signaux `chargement` et `erreur` pilotent l'état du formulaire.
   */
  executer<E, R>(
    module: string,
    entree: E,
    appel: Observable<R>,
    etat: { chargement: WritableSignal<boolean>; erreur: WritableSignal<string> },
  ): void {
    etat.chargement.set(true);
    etat.erreur.set('');
    appel.subscribe({
      next: (r) => {
        this.enregistrer(module, entree, r);
        etat.chargement.set(false);
        this.router.navigate(['/', module, 'resultat']);
      },
      error: (e: Error) => {
        etat.erreur.set(e.message);
        etat.chargement.set(false);
      },
    });
  }

  private charger(): Record<string, Calcul> {
    try {
      return JSON.parse(sessionStorage.getItem(CLE) ?? '{}');
    } catch {
      return {};
    }
  }
}
