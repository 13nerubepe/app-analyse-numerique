import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button, ButtonDirective } from 'primeng/button';
import { Tab, TabList, TabPanel, TabPanels, Tabs } from 'primeng/tabs';

import { ResultatLU } from '@/app/models/analyse.models';
import { SessionCalculs } from '@/app/pages/service/service/session-calculs.service';
import { EnteteModule } from '../composants/entete-module';
import { Indicateur, Indicateurs } from '../composants/indicateurs';
import { ResultatAbsent } from '../composants/resultat-absent';
import { TableauMatrice } from '../composants/tableau-matrice';
import { formater } from '../outils/matrice';
import { EntreeLU } from './lu-saisie';

// Décomposition LU — page « Résultats »
@Component({
    selector: 'app-lu-resultat',
    standalone: true,
    imports: [RouterLink, Button, ButtonDirective, Tabs, TabList, Tab, TabPanels, TabPanel, EnteteModule, Indicateurs, TableauMatrice, ResultatAbsent],
    template: `
        <div class="flex flex-col gap-6">
            <app-entete-module section="Méthodes directes" titre="Décomposition LU" icone="pi pi-clone" module="lu" [etape]="2"
                description="Facteurs de la décomposition et résolution du système.">
                <a pButton routerLink="/lu" icon="pi pi-pencil" label="Modifier les données" severity="secondary" [outlined]="true"></a>
                <p-button icon="pi pi-print" label="Imprimer" severity="secondary" [text]="true" (onClick)="imprimer()" />
            </app-entete-module>

            @if (calcul; as c) {
                <app-indicateurs [elements]="indicateurs()" />
                <div class="card !mb-0">
                    <p-tabs value="facteurs">
                        <p-tablist>
                            <p-tab value="facteurs"><i class="pi pi-clone mr-2"></i>Facteurs P, L, U</p-tab>
                            <p-tab value="resolution"><i class="pi pi-check-circle mr-2"></i>Résolution</p-tab>
                            <p-tab value="donnees"><i class="pi pi-table mr-2"></i>Données</p-tab>
                        </p-tablist>
                        <p-tabpanels>
                            <p-tabpanel value="facteurs">
                                <div class="grid gap-4" style="grid-template-columns: repeat(auto-fit, minmax(240px, 1fr))">
                                    <div class="min-w-0"><app-tableau-matrice titre="P — permutation" [matrice]="c.resultat.P" /></div>
                                    <div class="min-w-0"><app-tableau-matrice titre="L — triangulaire inférieure" [matrice]="c.resultat.L" /></div>
                                    <div class="min-w-0"><app-tableau-matrice titre="U — triangulaire supérieure" [matrice]="c.resultat.U" /></div>
                                </div>
                                <p class="!m-0 font-mono text-sm text-muted-color">Contrôle : ‖PA − LU‖ = {{ f(c.resultat.erreurFactorisation) }}</p>
                            </p-tabpanel>
                            <p-tabpanel value="resolution">
                                <app-tableau-matrice titre="① Descente : L y = Pb" [vecteur]="c.resultat.y" prefixeColonnes="y" />
                                <app-tableau-matrice titre="② Remontée : U x = y" [vecteur]="c.resultat.x" prefixeColonnes="x" />
                                <p class="!m-0 font-mono text-sm text-muted-color">Vérification : ‖b − Ax‖₂ = {{ f(c.resultat.residu) }}</p>
                            </p-tabpanel>
                            <p-tabpanel value="donnees">
                                <app-tableau-matrice titre="Matrice A" [matrice]="c.entree.A" />
                                <app-tableau-matrice titre="Second membre b" [vecteur]="c.entree.b" prefixeColonnes="b" />
                            </p-tabpanel>
                        </p-tabpanels>
                    </p-tabs>
                </div>
            } @else {
                <app-resultat-absent module="lu" />
            }
        </div>
    `
})
export class LuResultat {
    private session = inject(SessionCalculs);
    calcul = this.session.lire<EntreeLU, ResultatLU>('lu');
    f = formater;

    indicateurs = computed<Indicateur[]>(() => {
        const c = this.calcul;
        if (!c) return [];
        const r = c.resultat;
        return [
            { libelle: 'Statut', valeur: 'Factorisée', detail: c.entree.variante === 'plu' ? 'PA = LU' : 'A = LU', icone: 'pi pi-check', ton: 'succes' },
            { libelle: 'Taille', valeur: `${r.x.length} × ${r.x.length}`, icone: 'pi pi-table' },
            { libelle: 'det(A)', valeur: formater(r.determinant, 5), detail: '(−1)ᵖ Π uᵢᵢ', icone: 'pi pi-percentage' },
            { libelle: 'Résidu ‖b − Ax‖₂', valeur: formater(r.residu, 3), icone: 'pi pi-bullseye', ton: r.residu < 1e-8 ? 'succes' : 'alerte' }
        ];
    });

    imprimer() { window.print(); }
}
