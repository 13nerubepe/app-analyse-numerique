import { Component, inject, signal } from '@angular/core';
import { AnalyseService } from '@/app/pages/service/service/analyse.service';
import { SessionCalculs } from '@/app/pages/service/service/session-calculs.service';
import { BarreAction } from '../composants/barre-action';
import { EnteteModule } from '../composants/entete-module';
import { OptionsCartes } from '../composants/options-cartes';
import { SaisieSysteme, Systeme } from '../composants/saisie-systeme';

export interface EntreeLU extends Systeme { variante: 'plu' | 'lu'; }

// Décomposition LU — page « Données »
@Component({
    selector: 'app-lu-saisie',
    standalone: true,
    imports: [EnteteModule, SaisieSysteme, OptionsCartes, BarreAction],
    template: `
        <div class="flex flex-col gap-6">
            <app-entete-module section="Méthodes directes" titre="Décomposition LU" icone="pi pi-clone" module="lu" [etape]="1"
                description="Factorisation A = LU (ou PA = LU) calculée une seule fois, puis résolution par descente et remontée — idéale pour plusieurs seconds membres (section 5.2)." />

            <app-saisie-systeme [initial]="precedent" (systeme)="systeme.set($event)" />

            <div class="card !mb-0 flex flex-col gap-4">
                <h2 class="!m-0 !text-lg !font-semibold">Variante</h2>
                <app-options-cartes nom="variante" [(valeur)]="variante" [options]="[
                    { valeur: 'plu', titre: 'PA = LU avec pivot partiel', icone: 'pi pi-sort-alt', detail: 'Toujours possible pour A inversible (Théorème 5.1)' },
                    { valeur: 'lu', titre: 'A = LU sans permutation', icone: 'pi pi-minus', detail: 'Algorithme 5 — exige les sous-matrices Δₖ inversibles (Théorème 5.2)' }
                ]" />
            </div>

            <app-barre-action libelle="Décomposer et résoudre" aide="Complexité ≈ n³/3 + N·n² pour N seconds membres" [chargement]="chargement()"
                [desactive]="!systeme()" [erreur]="erreur()" (valider)="resoudre()" />
        </div>
    `
})
export class LuSaisie {
    private api = inject(AnalyseService);
    private session = inject(SessionCalculs);
    precedent = this.session.entree<EntreeLU>('lu');
    systeme = signal<Systeme | null>(null);
    variante = signal<string>(this.precedent?.variante ?? 'plu');
    chargement = signal(false);
    erreur = signal('');

    resoudre() {
        const s = this.systeme();
        if (!s) return;
        const v = this.variante() as EntreeLU['variante'];
        this.session.executer('lu', { ...s, variante: v }, this.api.lu(s.A, s.b, v), this);
    }
}
