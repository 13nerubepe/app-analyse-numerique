import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Checkbox } from 'primeng/checkbox';
import { InputNumber } from 'primeng/inputnumber';
import { Slider } from 'primeng/slider';
import { ToggleSwitch } from 'primeng/toggleswitch';

import { MethodeIterative } from '@/app/models/analyse.models';
import { AnalyseService } from '@/app/pages/service/service/analyse.service';
import { SessionCalculs } from '@/app/pages/service/service/session-calculs.service';
import { BarreAction } from '../composants/barre-action';
import { EnteteModule } from '../composants/entete-module';
import { SaisieSysteme, Systeme } from '../composants/saisie-systeme';

export interface EntreeIteratives extends Systeme {
    methodes: MethodeIterative[]; eps: number; kmax: number; relatif: boolean; alpha: number | null;
}

export const METHODES: { id: MethodeIterative; nom: string; detail: string; icone: string; dp: boolean }[] = [
    { id: 'jacobi', nom: 'Jacobi', detail: 'Algorithme 9 — M = D', icone: 'pi pi-th-large', dp: false },
    { id: 'gauss-seidel', nom: 'Gauss-Seidel', detail: 'Algorithme 10 — M = D − E', icone: 'pi pi-sort-amount-down', dp: false },
    { id: 'gradient-fixe', nom: 'Gradient à pas fixe', detail: 'Algorithme 11 — Richardson', icone: 'pi pi-arrow-down-right', dp: true },
    { id: 'gradient-optimal', nom: 'Gradient à pas optimal', detail: 'αₖ = ‖rₖ‖² / (Arₖ·rₖ)', icone: 'pi pi-arrow-down-right', dp: true },
    { id: 'gradient-conjugue', nom: 'Gradient conjugué', detail: 'Algorithme 13 — au plus n itérations', icone: 'pi pi-bolt', dp: true },
    { id: 'gc-preconditionne', nom: 'GC préconditionné', detail: 'Algorithme 15 — M = diag(A)', icone: 'pi pi-bolt', dp: true }
];

// Méthodes itératives — page « Données »
@Component({
    selector: 'app-iteratives-saisie',
    standalone: true,
    imports: [FormsModule, Checkbox, InputNumber, Slider, ToggleSwitch, EnteteModule, SaisieSysteme, BarreAction],
    template: `
        <div class="flex flex-col gap-6">
            <app-entete-module section="Moindres carrés & itératives" titre="Méthodes itératives" icone="pi pi-sync" module="iteratives" [etape]="1"
                description="Construction d'une suite xₖ → x par décomposition régulière A = M − N ou par méthode de descente. Comparez plusieurs méthodes sur le même système (chapitres 7 à 9)." />

            <app-saisie-systeme exempleDefaut="Symétrique définie positive 4×4 (bien conditionnée)" [initial]="precedent" (systeme)="systeme.set($event)" />

            <div class="card !mb-0 flex flex-col gap-4">
                <h2 class="!m-0 !text-lg !font-semibold">Méthodes à comparer</h2>
                <div class="grid gap-3" style="grid-template-columns: repeat(auto-fit, minmax(250px, 1fr))">
                    @for (m of methodes; track m.id) {
                        <label class="flex cursor-pointer items-start gap-3 rounded-xl border-2 p-4 transition-colors"
                               [class.border-primary]="choisies().includes(m.id)" [class.bg-primary/5]="choisies().includes(m.id)"
                               [class.border-surface-200]="!choisies().includes(m.id)" [class.dark:border-surface-700]="!choisies().includes(m.id)">
                            <p-checkbox [inputId]="'m-' + m.id" [value]="m.id" [(ngModel)]="choisies" />
                            <span class="flex flex-col gap-1">
                                <span class="flex items-center gap-2 font-semibold"><i [class]="m.icone + ' text-primary'"></i>{{ m.nom }}</span>
                                <span class="text-sm text-muted-color">{{ m.detail }}</span>
                                @if (m.dp) { <span class="text-xs text-muted-color">A symétrique définie positive</span> }
                            </span>
                        </label>
                    }
                </div>
            </div>

            <div class="card !mb-0 flex flex-col gap-4">
                <h2 class="!m-0 !text-lg !font-semibold">Paramètres d'arrêt</h2>
                <div class="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
                    <div class="flex flex-col gap-3">
                        <label class="text-sm font-medium">Tolérance ε = 10<sup>{{ expEps() }}</sup></label>
                        <p-slider [min]="-14" [max]="-2" [(ngModel)]="expEps" />
                    </div>
                    <div class="flex flex-col gap-2">
                        <label class="text-sm font-medium" for="kmax">Itérations maximales kmax</label>
                        <p-inputnumber inputId="kmax" [(ngModel)]="kmax" [min]="1" [max]="200000" [showButtons]="true" />
                    </div>
                    <div class="flex flex-col gap-2">
                        <label class="text-sm font-medium" for="alpha">Pas α du gradient fixe</label>
                        <p-inputnumber inputId="alpha" [(ngModel)]="alpha" mode="decimal" [minFractionDigits]="0" [maxFractionDigits]="6" placeholder="vide = α_opt" />
                    </div>
                    <div class="flex flex-col gap-2">
                        <label class="text-sm font-medium" for="relatif">Critère relatif ‖r‖/‖b‖ &lt; ε</label>
                        <p-toggleswitch inputId="relatif" [(ngModel)]="relatif" />
                    </div>
                </div>
            </div>

            <app-barre-action libelle="Lancer la comparaison" [aide]="choisies().length + ' méthode(s) sélectionnée(s)'" [chargement]="chargement()"
                [desactive]="!systeme() || !choisies().length" [erreur]="erreur()" (valider)="lancer()" />
        </div>
    `
})
export class IterativesSaisie {
    private api = inject(AnalyseService);
    private session = inject(SessionCalculs);
    precedent = this.session.entree<EntreeIteratives>('iteratives');
    methodes = METHODES;
    systeme = signal<Systeme | null>(null);
    choisies = signal<MethodeIterative[]>(this.precedent?.methodes ?? METHODES.map((m) => m.id));
    expEps = signal(this.precedent ? Math.round(Math.log10(this.precedent.eps)) : -10);
    kmax = signal(this.precedent?.kmax ?? 2000);
    alpha = signal<number | null>(this.precedent?.alpha ?? null);
    relatif = signal(this.precedent?.relatif ?? false);
    chargement = signal(false);
    erreur = signal('');

    lancer() {
        const s = this.systeme();
        if (!s) return;
        const entree: EntreeIteratives = {
            ...s,
            methodes: METHODES.map((m) => m.id).filter((id) => this.choisies().includes(id)),
            eps: 10 ** this.expEps(), kmax: this.kmax() || 2000, relatif: this.relatif(), alpha: this.alpha() || null
        };
        this.session.executer('iteratives', entree, this.api.iteratives(entree), this);
    }
}
