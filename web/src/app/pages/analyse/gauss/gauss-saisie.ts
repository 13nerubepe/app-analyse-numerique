import { Component, inject, signal } from '@angular/core';
import { AnalyseService } from '@/app/pages/service/service/analyse.service';
import { SessionCalculs } from '@/app/pages/service/service/session-calculs.service';
import { BarreAction } from '../composants/barre-action';
import { EnteteModule } from '../composants/entete-module';
import { OptionsCartes } from '../composants/options-cartes';
import { SaisieSysteme, Systeme } from '../composants/saisie-systeme';

export interface EntreeGauss extends Systeme { pivot: 'partiel' | 'aucun'; }

// Pivot de Gauss — page « Données »
@Component({
    selector: 'app-gauss-saisie',
    standalone: true,
    imports: [EnteteModule, SaisieSysteme, OptionsCartes, BarreAction],
    template: `
        <div class="flex flex-col gap-6">
            <app-entete-module section="Méthodes directes" titre="Pivot de Gauss" icone="pi pi-th-large" module="gauss" [etape]="1"
                description="Réduction du système Ax = b à une forme triangulaire supérieure par opérations sur les lignes, puis résolution par remontée (section 5.1)." />

            <app-saisie-systeme exempleDefaut="Pivot nul (nécessite une permutation)" [initial]="precedent" (systeme)="systeme.set($event)" />

            <div class="card !mb-0 flex flex-col gap-4">
                <h2 class="!m-0 !text-lg !font-semibold">Stratégie de pivot</h2>
                <app-options-cartes nom="pivot" [(valeur)]="pivot" [options]="[
                    { valeur: 'partiel', titre: 'Pivot partiel', icone: 'pi pi-sort-alt', detail: 'Permute avec la ligne de plus grand |aᵢₖ| — recommandé (Remarque 5.1.1)' },
                    { valeur: 'aucun', titre: 'Sans permutation', icone: 'pi pi-minus', detail: 'Algorithme 4 — échoue si un pivot aₖₖ⁽ᵏ⁾ est nul' }
                ]" />
            </div>

            <app-barre-action libelle="Résoudre le système" aide="Complexité ≈ n³/3 multiplications" [chargement]="chargement()"
                [desactive]="!systeme()" [erreur]="erreur()" (valider)="resoudre()" />
        </div>
    `
})
export class GaussSaisie {
    private api = inject(AnalyseService);
    private session = inject(SessionCalculs);
    precedent = this.session.entree<EntreeGauss>('gauss');
    systeme = signal<Systeme | null>(null);
    pivot = signal<string>(this.precedent?.pivot ?? 'partiel');
    chargement = signal(false);
    erreur = signal('');

    resoudre() {
        const s = this.systeme();
        if (!s) return;
        const pivot = this.pivot() as EntreeGauss['pivot'];
        this.session.executer('gauss', { ...s, pivot }, this.api.gauss(s.A, s.b, pivot), this);
    }
}
