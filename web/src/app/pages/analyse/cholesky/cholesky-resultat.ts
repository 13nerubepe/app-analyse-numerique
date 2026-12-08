import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button, ButtonDirective } from 'primeng/button';
import { Tab, TabList, TabPanel, TabPanels, Tabs } from 'primeng/tabs';

import { ResultatCholesky } from '@/app/models/analyse.models';
import { SessionCalculs } from '@/app/pages/service/service/session-calculs.service';
import { EnteteModule } from '../composants/entete-module';
import { Indicateur, Indicateurs } from '../composants/indicateurs';
import { ResultatAbsent } from '../composants/resultat-absent';
import { Systeme } from '../composants/saisie-systeme';
import { TableauMatrice } from '../composants/tableau-matrice';
import { formater } from '../outils/matrice';

// Méthode de Cholesky — page « Résultats »
@Component({
    selector: 'app-cholesky-resultat',
    standalone: true,
    imports: [RouterLink, Button, ButtonDirective, Tabs, TabList, Tab, TabPanels, TabPanel, EnteteModule, Indicateurs, TableauMatrice, ResultatAbsent],
    template: `
        <div class="flex flex-col gap-6">
            <app-entete-module section="Méthodes directes" titre="Méthode de Cholesky" icone="pi pi-shield" module="cholesky" [etape]="2"
                description="Facteur B de la décomposition A = BBᵀ et solution du système.">
                <a pButton routerLink="/cholesky" icon="pi pi-pencil" label="Modifier les données" severity="secondary" [outlined]="true"></a>
                <p-button icon="pi pi-print" label="Imprimer" severity="secondary" [text]="true" (onClick)="imprimer()" />
            </app-entete-module>

            @if (calcul; as c) {
                <app-indicateurs [elements]="indicateurs()" />
                <div class="card !mb-0">
                    <p-tabs value="solution">
                        <p-tablist>
                            <p-tab value="solution"><i class="pi pi-check-circle mr-2"></i>Solution</p-tab>
                            <p-tab value="facteur"><i class="pi pi-shield mr-2"></i>Facteur B</p-tab>
                            <p-tab value="donnees"><i class="pi pi-table mr-2"></i>Données</p-tab>
                        </p-tablist>
                        <p-tabpanels>
                            <p-tabpanel value="solution">
                                <app-tableau-matrice titre="Solution x  (B y = b, puis Bᵀ x = y)" [vecteur]="c.resultat.x" prefixeColonnes="x" />
                                <p class="!m-0 font-mono text-sm text-muted-color">Vérification : ‖b − Ax‖₂ = {{ f(c.resultat.residu) }}</p>
                            </p-tabpanel>
                            <p-tabpanel value="facteur">
                                <app-tableau-matrice titre="B — triangulaire inférieure, A = B Bᵀ" [matrice]="c.resultat.B" />
                                <p class="!m-0 font-mono text-sm text-muted-color">Contrôle : ‖A − BBᵀ‖ = {{ f(c.resultat.erreurFactorisation) }}</p>
                            </p-tabpanel>
                            <p-tabpanel value="donnees">
                                <app-tableau-matrice titre="Matrice A" [matrice]="c.entree.A" />
                                <app-tableau-matrice titre="Second membre b" [vecteur]="c.entree.b" prefixeColonnes="b" />
                            </p-tabpanel>
                        </p-tabpanels>
                    </p-tabs>
                </div>
            } @else {
                <app-resultat-absent module="cholesky" />
            }
        </div>
    `
})
export class CholeskyResultat {
    private session = inject(SessionCalculs);
    calcul = this.session.lire<Systeme, ResultatCholesky>('cholesky');
    f = formater;

    indicateurs = computed<Indicateur[]>(() => {
        const c = this.calcul;
        if (!c) return [];
        const r = c.resultat;
        return [
            { libelle: 'Statut', valeur: 'Résolu', detail: 'A symétrique définie positive', icone: 'pi pi-check', ton: 'succes' },
            { libelle: 'Taille', valeur: `${r.x.length} × ${r.x.length}`, icone: 'pi pi-table' },
            { libelle: 'Résidu ‖b − Ax‖₂', valeur: formater(r.residu, 3), icone: 'pi pi-bullseye', ton: r.residu < 1e-8 ? 'succes' : 'alerte' },
            { libelle: 'Coût Cholesky', valeur: `≈ ${formater(r.complexiteCholesky, 3)}`, detail: `n³/6 — contre ≈ ${formater(r.complexiteLU, 3)} pour LU`, icone: 'pi pi-bolt' }
        ];
    });

    imprimer() { window.print(); }
}
