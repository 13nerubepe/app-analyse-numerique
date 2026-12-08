import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Select } from 'primeng/select';
import { Slider } from 'primeng/slider';

import { AnalyseService } from '@/app/pages/service/service/analyse.service';
import { SessionCalculs } from '@/app/pages/service/service/session-calculs.service';
import { BarreAction } from '../composants/barre-action';
import { EnteteModule } from '../composants/entete-module';
import { OptionsCartes } from '../composants/options-cartes';

export interface EntreeChaleur { source: string; methode: string; N: number; }

export const METHODES_CHALEUR = [
    { id: 'cholesky', nom: 'Cholesky', type: 'directe' },
    { id: 'gauss', nom: 'Gauss (pivot partiel)', type: 'directe' },
    { id: 'gradient-conjugue', nom: 'Gradient conjugué', type: 'itérative' },
    { id: 'gc-preconditionne', nom: 'GC préconditionné', type: 'itérative' },
    { id: 'gauss-seidel', nom: 'Gauss-Seidel', type: 'itérative' },
    { id: 'jacobi', nom: 'Jacobi', type: 'itérative' }
];

// Équation de la chaleur — page « Données »
@Component({
    selector: 'app-chaleur-saisie',
    standalone: true,
    imports: [FormsModule, Select, Slider, EnteteModule, OptionsCartes, BarreAction],
    template: `
        <div class="flex flex-col gap-6">
            <app-entete-module section="Application" titre="Équation de la chaleur" icone="pi pi-sun" module="chaleur" [etape]="1"
                description="Température stationnaire d'une tige dont les extrémités sont plongées dans la glace (Exemple 4.1.1), discrétisée par différences finies." />

            <div class="overflow-x-auto rounded-xl border border-primary-200 bg-primary/5 px-5 py-4 font-mono text-sm text-primary dark:border-primary-800">
                −u″(x) = f(x) sur ]0, 1[, u(0) = u(1) = 0 ⟶ Aₕ Uₕ = bₕ, Aₕ = (1/h²) tridiag(−1, 2, −1)
            </div>

            <div class="card !mb-0 flex flex-col gap-4">
                <h2 class="!m-0 !text-lg !font-semibold">Source de chaleur</h2>
                <app-options-cartes nom="source" [(valeur)]="source" [options]="[
                    { valeur: 'sin', titre: 'f(x) = π² sin(πx)', detail: 'solution exacte u(x) = sin(πx)' },
                    { valeur: 'constante', titre: 'f(x) = 1', detail: 'solution exacte u(x) = x(1−x)/2' },
                    { valeur: 'x2', titre: 'f(x) = 12x²', detail: 'solution exacte u(x) = x(1−x³)' }
                ]" />
            </div>

            <div class="card !mb-0 flex flex-col gap-4">
                <h2 class="!m-0 !text-lg !font-semibold">Discrétisation et résolution</h2>
                <div class="grid grid-cols-1 gap-6 md:grid-cols-2">
                    <div class="flex flex-col gap-3">
                        <label class="text-sm font-medium">Points intérieurs N = {{ N() }} (h = 1/{{ N() + 1 }})</label>
                        <p-slider [min]="5" [max]="400" [(ngModel)]="N" />
                    </div>
                    <div class="flex flex-col gap-2">
                        <label class="text-sm font-medium" for="methode">Méthode de résolution</label>
                        <p-select inputId="methode" [options]="methodes" optionValue="id" [(ngModel)]="methode" class="w-full">
                            <ng-template #selectedItem let-m>{{ m.nom }} <span class="text-muted-color">— {{ m.type }}</span></ng-template>
                            <ng-template #item let-m>{{ m.nom }} <span class="ml-1 text-muted-color">— {{ m.type }}</span></ng-template>
                        </p-select>
                    </div>
                </div>
            </div>

            <app-barre-action libelle="Résoudre l'équation" [aide]="'Système tridiagonal symétrique défini positif de taille ' + N()" [chargement]="chargement()"
                [erreur]="erreur()" (valider)="resoudre()" />
        </div>
    `
})
export class ChaleurSaisie {
    private api = inject(AnalyseService);
    private session = inject(SessionCalculs);
    private p = this.session.entree<EntreeChaleur>('chaleur');
    methodes = METHODES_CHALEUR;
    source = signal<string>(this.p?.source ?? 'sin');
    methode = signal<string>(this.p?.methode ?? 'cholesky');
    N = signal(this.p?.N ?? 20);
    chargement = signal(false);
    erreur = signal('');

    resoudre() {
        const e: EntreeChaleur = { source: this.source(), methode: this.methode(), N: this.N() };
        this.session.executer('chaleur', e, this.api.chaleur(e.source, e.N, e.methode), this);
    }
}
