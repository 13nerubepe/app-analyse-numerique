import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button, ButtonDirective } from 'primeng/button';
import { Tab, TabList, TabPanel, TabPanels, Tabs } from 'primeng/tabs';

import { ResultatMoindresCarres } from '@/app/models/analyse.models';
import { SessionCalculs } from '@/app/pages/service/service/session-calculs.service';
import { EnteteModule } from '../composants/entete-module';
import { Graphique, Serie } from '../composants/graphique';
import { Indicateur, Indicateurs } from '../composants/indicateurs';
import { ResultatAbsent } from '../composants/resultat-absent';
import { formater } from '../outils/matrice';
import { EntreeMoindresCarres } from './moindres-carres-saisie';

// Moindres carrés — page « Résultats »
@Component({
    selector: 'app-moindres-carres-resultat',
    standalone: true,
    imports: [RouterLink, Button, ButtonDirective, Tabs, TabList, Tab, TabPanels, TabPanel, EnteteModule, Indicateurs, Graphique, ResultatAbsent],
    template: `
        <div class="flex flex-col gap-6">
            <app-entete-module section="Moindres carrés & itératives" titre="Moindres carrés" icone="pi pi-chart-scatter" module="moindres-carres" [etape]="2"
                description="Polynôme des moindres carrés et comparaison des deux méthodes de résolution.">
                <a pButton routerLink="/moindres-carres" icon="pi pi-pencil" label="Modifier les données" severity="secondary" [outlined]="true"></a>
                <p-button icon="pi pi-print" label="Imprimer" severity="secondary" [text]="true" (onClick)="imprimer()" />
            </app-entete-module>

            @if (calcul; as c) {
                @let r = c.resultat;
                <app-indicateurs [elements]="indicateurs()" />
                <div class="card !mb-0">
                    <p-tabs value="graphique">
                        <p-tablist>
                            <p-tab value="graphique"><i class="pi pi-chart-scatter mr-2"></i>Graphique</p-tab>
                            <p-tab value="coefficients"><i class="pi pi-list mr-2"></i>Coefficients</p-tab>
                            <p-tab value="conditionnement"><i class="pi pi-gauge mr-2"></i>Conditionnement</p-tab>
                        </p-tablist>
                        <p-tabpanels>
                            <p-tabpanel value="graphique">
                                <div class="mb-4 rounded-lg bg-primary/10 px-4 py-3 font-mono text-sm text-primary">P(X) = {{ polynome() }}</div>
                                <app-graphique [series]="series()" titreX="x" titreY="y" />
                            </p-tabpanel>
                            <p-tabpanel value="coefficients">
                                <div class="overflow-x-auto">
                                    <table class="w-full min-w-[32rem] border-collapse text-sm">
                                        <thead>
                                            <tr class="border-b border-surface-200 text-left text-xs uppercase tracking-wide text-muted-color dark:border-surface-700">
                                                <th class="py-2 pr-3">Coefficient</th><th class="py-2 pr-3 text-right">QR (Householder)</th>
                                                <th class="py-2 pr-3 text-right">Équation normale (Cholesky)</th><th class="py-2 text-right">Écart</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            @for (a of r.coefficientsQR; track $index; let i = $index) {
                                                <tr class="border-b border-surface-100 dark:border-surface-800">
                                                    <td class="py-2.5 pr-3 font-medium">a{{ i }}</td>
                                                    <td class="py-2.5 pr-3 text-right font-mono">{{ f(a) }}</td>
                                                    <td class="py-2.5 pr-3 text-right font-mono">{{ r.coefficientsNormale ? f(r.coefficientsNormale[i]) : 'échec' }}</td>
                                                    <td class="py-2.5 text-right font-mono text-muted-color">{{ r.coefficientsNormale ? f(abs(a - r.coefficientsNormale[i]), 2) : '—' }}</td>
                                                </tr>
                                            }
                                        </tbody>
                                    </table>
                                </div>
                                @if (r.formuleExplicite; as fe) {
                                    <p class="!mb-0 !mt-4 text-sm text-muted-color">Formule explicite (k = 1) : a = (E(XY) − E(X)E(Y)) / (E(X²) − E(X)²) → P(X) = {{ f(fe.a) }} X + {{ f(fe.b) }}</p>
                                }
                            </p-tabpanel>
                            <p-tabpanel value="conditionnement">
                                <p class="!mt-0 text-sm">La méthode QR résout R x = Qᵀ b sans former AᵀA. L'équation normale élève le conditionnement au carré :</p>
                                <table class="w-full max-w-xl border-collapse text-sm">
                                    <tbody>
                                        <tr class="border-b border-surface-100 dark:border-surface-800"><td class="py-2.5">κ₂(A) — Vandermonde {{ c.entree.x.length }} × {{ c.entree.degre + 1 }}</td><td class="py-2.5 text-right font-mono font-semibold text-primary">{{ f(r.conditionnementA, 4) }}</td></tr>
                                        <tr class="border-b border-surface-100 dark:border-surface-800"><td class="py-2.5">κ₂(AᵀA) — équation normale</td><td class="py-2.5 text-right font-mono font-semibold text-primary">{{ f(r.conditionnementAtA, 4) }}</td></tr>
                                    </tbody>
                                </table>
                            </p-tabpanel>
                        </p-tabpanels>
                    </p-tabs>
                </div>
            } @else {
                <app-resultat-absent module="moindres-carres" />
            }
        </div>
    `
})
export class MoindresCarresResultat {
    private session = inject(SessionCalculs);
    calcul = this.session.lire<EntreeMoindresCarres, ResultatMoindresCarres>('moindres-carres');
    f = formater;
    abs = Math.abs;

    indicateurs = computed<Indicateur[]>(() => {
        const c = this.calcul;
        if (!c) return [];
        const r = c.resultat;
        return [
            { libelle: 'Points', valeur: String(c.entree.x.length), detail: c.entree.source === 'saisie' ? 'données saisies' : 'données synthétiques', icone: 'pi pi-circle-fill' },
            { libelle: 'Degré du polynôme', valeur: String(c.entree.degre), icone: 'pi pi-chart-line' },
            { libelle: 'Résidu ‖Ax − b‖₂', valeur: formater(r.residu, 4), icone: 'pi pi-bullseye' },
            { libelle: 'κ₂(A) → κ₂(AᵀA)', valeur: `${formater(r.conditionnementA, 3)} → ${formater(r.conditionnementAtA, 3)}`, icone: 'pi pi-gauge',
              ton: (r.conditionnementAtA ?? 1e99) > 1e10 ? 'alerte' : 'neutre' }
        ];
    });

    polynome = computed(() => {
        const a = this.calcul?.resultat.coefficientsQR ?? [];
        return a.map((c, i) => `${i === 0 ? '' : c < 0 ? ' − ' : ' + '}${formater(i === 0 ? c : Math.abs(c), 4)}${i === 0 ? '' : i === 1 ? ' X' : ` X^${i}`}`).join('');
    });

    series = computed<Serie[]>(() => {
        const c = this.calcul;
        if (!c) return [];
        const { x, y } = c.entree;
        const a = c.resultat.coefficientsQR;
        const x0 = Math.min(...x), x1 = Math.max(...x);
        const xx = Array.from({ length: 200 }, (_, i) => x0 + ((x1 - x0) * i) / 199);
        const P = (t: number) => a.reduceRight((s, v) => s * t + v, 0);
        return [
            { nom: 'données', style: 'points', points: x.map((v, i) => [v, y[i]] as [number, number]) },
            { nom: `polynôme de degré ${a.length - 1}`, points: xx.map((t) => [t, P(t)] as [number, number]) }
        ];
    });

    imprimer() { window.print(); }
}
