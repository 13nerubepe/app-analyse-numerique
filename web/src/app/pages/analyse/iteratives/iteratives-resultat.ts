import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button, ButtonDirective } from 'primeng/button';
import { Message } from 'primeng/message';
import { Tab, TabList, TabPanel, TabPanels, Tabs } from 'primeng/tabs';
import { Tag } from 'primeng/tag';

import { ResultatIteratives } from '@/app/models/analyse.models';
import { SessionCalculs } from '@/app/pages/service/service/session-calculs.service';
import { EnteteModule } from '../composants/entete-module';
import { Graphique, Serie } from '../composants/graphique';
import { Indicateur, Indicateurs } from '../composants/indicateurs';
import { ResultatAbsent } from '../composants/resultat-absent';
import { TableauMatrice } from '../composants/tableau-matrice';
import { formater } from '../outils/matrice';
import { EntreeIteratives } from './iteratives-saisie';

// Méthodes itératives — page « Résultats »
@Component({
    selector: 'app-iteratives-resultat',
    standalone: true,
    imports: [RouterLink, Button, ButtonDirective, Message, Tabs, TabList, Tab, TabPanels, TabPanel, Tag, EnteteModule, Indicateurs, Graphique, TableauMatrice, ResultatAbsent],
    template: `
        <div class="flex flex-col gap-6">
            <app-entete-module section="Moindres carrés & itératives" titre="Méthodes itératives" icone="pi pi-sync" module="iteratives" [etape]="2"
                description="Comparaison des méthodes sur le système saisi.">
                <a pButton routerLink="/iteratives" icon="pi pi-pencil" label="Modifier les données" severity="secondary" [outlined]="true"></a>
                <p-button icon="pi pi-print" label="Imprimer" severity="secondary" [text]="true" (onClick)="imprimer()" />
            </app-entete-module>

            @if (calcul; as c) {
                @let r = c.resultat;
                <app-indicateurs [elements]="indicateurs()" />
                @for (e of r.erreurs; track $index) { <p-message severity="warn" icon="pi pi-exclamation-triangle" [text]="e" /> }
                <div class="card !mb-0">
                    <p-tabs value="synthese">
                        <p-tablist>
                            <p-tab value="synthese"><i class="pi pi-list-check mr-2"></i>Synthèse</p-tab>
                            <p-tab value="convergence"><i class="pi pi-chart-line mr-2"></i>Convergence</p-tab>
                            <p-tab value="solutions"><i class="pi pi-check-circle mr-2"></i>Solutions</p-tab>
                            <p-tab value="donnees"><i class="pi pi-table mr-2"></i>Données</p-tab>
                        </p-tablist>
                        <p-tabpanels>
                            <p-tabpanel value="synthese">
                                <div class="overflow-x-auto">
                                    <table class="w-full min-w-[40rem] border-collapse text-sm">
                                        <thead>
                                            <tr class="border-b border-surface-200 text-left text-xs uppercase tracking-wide text-muted-color dark:border-surface-700">
                                                <th class="py-2 pr-3">Méthode</th><th class="py-2 pr-3">Statut</th><th class="py-2 pr-3 text-right">Itérations</th>
                                                <th class="py-2 pr-3 text-right normal-case">‖r final‖₂</th><th class="py-2 pr-3 text-right normal-case">‖x − x*‖₂</th><th class="py-2 text-right normal-case">ρ(L)</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            @for (m of r.resultats; track m.methode) {
                                                <tr class="border-b border-surface-100 dark:border-surface-800" [class.bg-primary/5]="m.methode === meilleure()">
                                                    <td class="py-2.5 pr-3 font-medium">{{ m.methode }}
                                                        @if (m.methode === meilleure()) { <p-tag value="la plus rapide" severity="info" class="ml-2" /> }</td>
                                                    <td class="py-2.5 pr-3"><p-tag [value]="m.converge ? 'Convergé' : 'Non convergé'" [severity]="m.converge ? 'success' : 'danger'" /></td>
                                                    <td class="py-2.5 pr-3 text-right font-mono">{{ m.iterations }}</td>
                                                    <td class="py-2.5 pr-3 text-right font-mono">{{ f(dernier(m.residus)) }}</td>
                                                    <td class="py-2.5 pr-3 text-right font-mono">{{ f(m.erreur) }}</td>
                                                    <td class="py-2.5 text-right font-mono">{{ f(m.rayonSpectral, 4) }}</td>
                                                </tr>
                                            }
                                        </tbody>
                                    </table>
                                </div>
                                <p class="!mb-0 !mt-4 text-xs text-muted-color">
                                    ρ(L) : rayon spectral de la matrice d'itération L = M⁻¹N ; la méthode converge si et seulement si ρ(L) &lt; 1 (Théorème 7.1).
                                    @if (r.alphaOptimal) { α_opt = 2/(λ₁+λₙ) = {{ f(r.alphaOptimal) }} ; le gradient à pas fixe converge si et seulement si α &lt; 2/λₙ = {{ f(r.alphaMax) }}. }
                                </p>
                            </p-tabpanel>
                            <p-tabpanel value="convergence">
                                <p class="!mt-0 text-sm text-muted-color">Norme du résidu ‖rₖ‖₂ à chaque itération (échelle logarithmique).</p>
                                <app-graphique [series]="courbes()" [logY]="true" titreX="itération k" titreY="‖rₖ‖₂" />
                            </p-tabpanel>
                            <p-tabpanel value="solutions">
                                <app-tableau-matrice titre="Solution exacte x* (référence)" [vecteur]="r.solutionExacte" prefixeColonnes="x" />
                                @for (m of r.resultats; track m.methode) {
                                    <app-tableau-matrice [titre]="m.methode" [vecteur]="m.x" prefixeColonnes="x" />
                                }
                            </p-tabpanel>
                            <p-tabpanel value="donnees">
                                <app-tableau-matrice titre="Matrice A" [matrice]="c.entree.A" />
                                <app-tableau-matrice titre="Second membre b" [vecteur]="c.entree.b" prefixeColonnes="b" />
                                <p class="!m-0 text-sm text-muted-color">ε = {{ f(c.entree.eps) }} · kmax = {{ c.entree.kmax }} · critère {{ c.entree.relatif ? 'relatif' : 'absolu' }}</p>
                            </p-tabpanel>
                        </p-tabpanels>
                    </p-tabs>
                </div>
            } @else {
                <app-resultat-absent module="iteratives" />
            }
        </div>
    `
})
export class IterativesResultat {
    private session = inject(SessionCalculs);
    calcul = this.session.lire<EntreeIteratives, ResultatIteratives>('iteratives');
    f = formater;

    meilleure = computed(() => {
        const ok = (this.calcul?.resultat.resultats ?? []).filter((m) => m.converge);
        return ok.length ? ok.reduce((a, b) => (b.iterations < a.iterations ? b : a)).methode : '';
    });

    indicateurs = computed<Indicateur[]>(() => {
        const c = this.calcul;
        if (!c) return [];
        const r = c.resultat;
        const nb = r.resultats.filter((m) => m.converge).length;
        const best = r.resultats.find((m) => m.methode === this.meilleure());
        return [
            { libelle: 'Méthodes convergentes', valeur: `${nb} / ${r.resultats.length}`, icone: 'pi pi-check-circle', ton: nb === r.resultats.length ? 'succes' : 'alerte' },
            { libelle: 'La plus rapide', valeur: best ? `${best.iterations} itérations` : '—', detail: best?.methode ?? 'aucune', icone: 'pi pi-bolt' },
            { libelle: 'Type de matrice', valeur: r.definiePositive ? 'Sym. déf. positive' : 'Quelconque', icone: 'pi pi-table',
              detail: r.diagonaleDominante ? 'diagonale strictement dominante' : 'non diagonale dominante' },
            { libelle: 'Taille', valeur: `${c.entree.A.length} × ${c.entree.A.length}`, icone: 'pi pi-th-large' }
        ];
    });

    courbes = computed<Serie[]>(() =>
        (this.calcul?.resultat.resultats ?? []).map((m) => ({ nom: m.methode, points: m.residus.map((v, k) => [k, v ?? NaN] as [number, number]) }))
    );

    dernier(v: (number | null)[]) { return v[v.length - 1]; }
    imprimer() { window.print(); }
}
