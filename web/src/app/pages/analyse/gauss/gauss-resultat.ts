import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button, ButtonDirective } from 'primeng/button';
import { Tab, TabList, TabPanel, TabPanels, Tabs } from 'primeng/tabs';
import { Tag } from 'primeng/tag';

import { ResultatGauss } from '@/app/models/analyse.models';
import { SessionCalculs } from '@/app/pages/service/service/session-calculs.service';
import { EnteteModule } from '../composants/entete-module';
import { Indicateur, Indicateurs } from '../composants/indicateurs';
import { ResultatAbsent } from '../composants/resultat-absent';
import { TableauMatrice } from '../composants/tableau-matrice';
import { formater } from '../outils/matrice';
import { EntreeGauss } from './gauss-saisie';

// Pivot de Gauss — page « Résultats »
@Component({
    selector: 'app-gauss-resultat',
    standalone: true,
    imports: [RouterLink, Button, ButtonDirective, Tabs, TabList, Tab, TabPanels, TabPanel, Tag, EnteteModule, Indicateurs, TableauMatrice, ResultatAbsent],
    template: `
        <div class="flex flex-col gap-6">
            <app-entete-module section="Méthodes directes" titre="Pivot de Gauss" icone="pi pi-th-large" module="gauss" [etape]="2"
                description="Résultat de l'élimination de Gauss et de la remontée.">
                <a pButton routerLink="/gauss" icon="pi pi-pencil" label="Modifier les données" severity="secondary" [outlined]="true"></a>
                <p-button icon="pi pi-print" label="Imprimer" severity="secondary" [text]="true" (onClick)="imprimer()" />
            </app-entete-module>

            @if (calcul; as c) {
                <app-indicateurs [elements]="indicateurs()" />
                <div class="card !mb-0">
                    <p-tabs value="solution">
                        <p-tablist>
                            <p-tab value="solution"><i class="pi pi-check-circle mr-2"></i>Solution</p-tab>
                            <p-tab value="etapes"><i class="pi pi-list mr-2"></i>Étapes ({{ c.resultat.etapes.length - 1 }})</p-tab>
                            <p-tab value="donnees"><i class="pi pi-table mr-2"></i>Données</p-tab>
                        </p-tablist>
                        <p-tabpanels>
                            <p-tabpanel value="solution">
                                <app-tableau-matrice titre="Solution x" [vecteur]="c.resultat.x" prefixeColonnes="x" />
                                <p class="!mt-0 font-mono text-sm text-muted-color">Vérification : ‖b − Ax‖₂ = {{ f(c.resultat.residu) }}</p>
                                <app-tableau-matrice titre="Système triangulaire final [U | c]" [matrice]="final()" [augmentee]="true" prefixeLignes="L" />
                            </p-tabpanel>
                            <p-tabpanel value="etapes">
                                <div class="flex flex-col gap-4">
                                    @for (e of c.resultat.etapes; track e.k) {
                                        <div class="rounded-xl border border-surface-200 p-4 dark:border-surface-700">
                                            <div class="mb-3 flex flex-wrap items-center gap-2">
                                                <p-tag [value]="'Étape ' + e.k" [severity]="e.k === 0 ? 'secondary' : 'info'" />
                                                <span class="text-sm">{{ e.description }}</span>
                                            </div>
                                            <app-tableau-matrice [matrice]="e.Ab" [augmentee]="true" prefixeLignes="L" [lignePivot]="e.k > 0 ? e.k - 1 : null" />
                                        </div>
                                    }
                                </div>
                            </p-tabpanel>
                            <p-tabpanel value="donnees">
                                <app-tableau-matrice titre="Système initial [A | b]" [matrice]="c.resultat.etapes[0].Ab" [augmentee]="true" prefixeLignes="L" />
                                <p class="!m-0 text-sm text-muted-color">Stratégie : {{ c.entree.pivot === 'partiel' ? 'pivot partiel' : 'sans permutation (Algorithme 4)' }}</p>
                            </p-tabpanel>
                        </p-tabpanels>
                    </p-tabs>
                </div>
            } @else {
                <app-resultat-absent module="gauss" />
            }
        </div>
    `
})
export class GaussResultat {
    private session = inject(SessionCalculs);
    calcul = this.session.lire<EntreeGauss, ResultatGauss>('gauss');
    f = formater;

    final = computed(() => { const e = this.calcul?.resultat.etapes; return e ? e[e.length - 1].Ab : []; });

    indicateurs = computed<Indicateur[]>(() => {
        const c = this.calcul;
        if (!c) return [];
        const r = c.resultat;
        const permutations = r.etapes.filter((e) => e.description.startsWith('Permutation')).length;
        return [
            { libelle: 'Statut', valeur: 'Résolu', detail: 'solution unique', icone: 'pi pi-check', ton: 'succes' },
            { libelle: 'Taille', valeur: `${r.x.length} × ${r.x.length}`, icone: 'pi pi-table' },
            { libelle: 'Résidu ‖b − Ax‖₂', valeur: formater(r.residu, 3), icone: 'pi pi-bullseye', ton: r.residu < 1e-8 ? 'succes' : 'alerte' },
            { libelle: 'Permutations', valeur: String(permutations), detail: c.entree.pivot === 'partiel' ? 'pivot partiel' : 'sans permutation', icone: 'pi pi-sort-alt' },
            { libelle: 'Complexité', valeur: `≈ ${formater(r.complexite, 3)}`, detail: 'multiplications (n³/3)', icone: 'pi pi-bolt' }
        ];
    });

    imprimer() { window.print(); }
}
