import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Button, ButtonDirective } from 'primeng/button';
import { Slider } from 'primeng/slider';
import { Tab, TabList, TabPanel, TabPanels, Tabs } from 'primeng/tabs';
import { Tag } from 'primeng/tag';

import { ResultatQR, StabiliteQR } from '@/app/models/analyse.models';
import { AnalyseService } from '@/app/pages/service/service/analyse.service';
import { SessionCalculs } from '@/app/pages/service/service/session-calculs.service';
import { EnteteModule } from '../composants/entete-module';
import { Indicateur, Indicateurs } from '../composants/indicateurs';
import { ResultatAbsent } from '../composants/resultat-absent';
import { TableauMatrice } from '../composants/tableau-matrice';
import { formater } from '../outils/matrice';
import { EntreeQR } from './qr-saisie';

// Décomposition QR — page « Résultats »
@Component({
    selector: 'app-qr-resultat',
    standalone: true,
    imports: [FormsModule, RouterLink, Button, ButtonDirective, Slider, Tabs, TabList, Tab, TabPanels, TabPanel, Tag, EnteteModule, Indicateurs, TableauMatrice, ResultatAbsent],
    template: `
        <div class="flex flex-col gap-6">
            <app-entete-module section="Méthodes directes" titre="Décomposition QR" icone="pi pi-objects-column" module="qr" [etape]="2"
                description="Facteurs Q et R, et comparaison de stabilité des deux méthodes.">
                <a pButton routerLink="/qr" icon="pi pi-pencil" label="Modifier les données" severity="secondary" [outlined]="true"></a>
                <p-button icon="pi pi-print" label="Imprimer" severity="secondary" [text]="true" (onClick)="imprimer()" />
            </app-entete-module>

            @if (calcul; as c) {
                <app-indicateurs [elements]="indicateurs()" />
                <div class="card !mb-0">
                    <p-tabs value="facteurs">
                        <p-tablist>
                            <p-tab value="facteurs"><i class="pi pi-objects-column mr-2"></i>Facteurs Q, R</p-tab>
                            <p-tab value="stabilite"><i class="pi pi-chart-bar mr-2"></i>Stabilité</p-tab>
                            <p-tab value="donnees"><i class="pi pi-table mr-2"></i>Données</p-tab>
                        </p-tablist>
                        <p-tabpanels>
                            <p-tabpanel value="facteurs">
                                <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
                                    <div class="min-w-0"><app-tableau-matrice titre="Q — orthogonale" [matrice]="c.resultat.Q" /></div>
                                    <div class="min-w-0"><app-tableau-matrice titre="R — triangulaire supérieure" [matrice]="c.resultat.R" /></div>
                                </div>
                            </p-tabpanel>
                            <p-tabpanel value="stabilite">
                                <div class="flex flex-col gap-4">
                                    <p class="!m-0 text-sm text-muted-color">Sur la matrice de Hilbert, très mal conditionnée, on mesure la perte d'orthogonalité ‖QᵀQ − I‖ (Remarque 5.4.1).</p>
                                    <div class="flex max-w-md flex-col gap-3">
                                        <label class="text-sm font-medium">Taille de la matrice de Hilbert : n = {{ n() }}</label>
                                        <p-slider [min]="4" [max]="14" [ngModel]="n()" (onSlideEnd)="changerN($event.value!)" (ngModelChange)="n.set($event)" />
                                    </div>
                                    @if (stabilite(); as s) {
                                        <table class="w-full border-collapse text-sm">
                                            <thead>
                                                <tr class="border-b border-surface-200 text-left text-xs uppercase tracking-wide text-muted-color dark:border-surface-700">
                                                    <th class="py-2 pr-3">Méthode</th><th class="py-2 pr-3 text-right">‖QᵀQ − I‖</th><th class="py-2">Appréciation</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                @for (l of s.resultats; track l.methode) {
                                                    <tr class="border-b border-surface-100 dark:border-surface-800">
                                                        <td class="py-2 pr-3 font-medium">{{ l.methode }}</td>
                                                        <td class="py-2 pr-3 text-right font-mono">{{ l.erreur === null ? 'échec' : f(l.erreur) }}</td>
                                                        <td class="py-2"><p-tag [value]="l.erreur === null || l.erreur > 1e-6 ? 'Orthogonalité perdue' : 'Orthogonalité conservée'"
                                                            [severity]="l.erreur === null || l.erreur > 1e-6 ? 'danger' : 'success'" /></td>
                                                    </tr>
                                                }
                                            </tbody>
                                        </table>
                                        <p class="!m-0 font-mono text-sm text-muted-color">κ₂(H) = {{ f(s.conditionnement, 3) }}</p>
                                    }
                                </div>
                            </p-tabpanel>
                            <p-tabpanel value="donnees">
                                <app-tableau-matrice titre="Matrice A" [matrice]="c.entree.A" />
                            </p-tabpanel>
                        </p-tabpanels>
                    </p-tabs>
                </div>
            } @else {
                <app-resultat-absent module="qr" />
            }
        </div>
    `
})
export class QrResultat implements OnInit {
    private api = inject(AnalyseService);
    private session = inject(SessionCalculs);
    calcul = this.session.lire<EntreeQR, ResultatQR>('qr');
    stabilite = signal<StabiliteQR | null>(null);
    n = signal(10);
    f = formater;

    indicateurs = computed<Indicateur[]>(() => {
        const c = this.calcul;
        if (!c) return [];
        const r = c.resultat;
        return [
            { libelle: 'Méthode', valeur: c.entree.methode === 'householder' ? 'Householder' : 'Gram-Schmidt', icone: 'pi pi-cog' },
            { libelle: 'Taille de A', valeur: `${c.entree.A.length} × ${c.entree.A[0].length}`, icone: 'pi pi-table' },
            { libelle: '‖A − QR‖', valeur: formater(r.erreurFactorisation, 3), icone: 'pi pi-bullseye', ton: r.erreurFactorisation < 1e-8 ? 'succes' : 'alerte' },
            { libelle: '‖QᵀQ − I‖', valeur: formater(r.erreurOrthogonalite, 3), icone: 'pi pi-compass', ton: r.erreurOrthogonalite < 1e-8 ? 'succes' : 'alerte' }
        ];
    });

    ngOnInit() {
        if (this.calcul) this.changerN(10);
    }

    changerN(n: number) {
        this.n.set(n);
        this.api.stabiliteQR(n).subscribe((s) => this.stabilite.set(s));
    }

    imprimer() { window.print(); }
}
