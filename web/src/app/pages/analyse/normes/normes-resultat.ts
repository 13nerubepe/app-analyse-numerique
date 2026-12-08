import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button, ButtonDirective } from 'primeng/button';
import { Message } from 'primeng/message';
import { Tag } from 'primeng/tag';

import { Diagnostic } from '@/app/models/analyse.models';
import { SessionCalculs } from '@/app/pages/service/service/session-calculs.service';
import { EnteteModule } from '../composants/entete-module';
import { Indicateur, Indicateurs } from '../composants/indicateurs';
import { ResultatAbsent } from '../composants/resultat-absent';
import { TableauMatrice } from '../composants/tableau-matrice';
import { formater } from '../outils/matrice';
import { EntreeNormes } from './normes-saisie';

// Normes & conditionnement — page « Résultats »
@Component({
    selector: 'app-normes-resultat',
    standalone: true,
    imports: [RouterLink, Button, ButtonDirective, Message, Tag, EnteteModule, Indicateurs, TableauMatrice, ResultatAbsent],
    template: `
        <div class="flex flex-col gap-6">
            <app-entete-module section="Fondamentaux" titre="Normes & conditionnement" icone="pi pi-gauge" module="normes" [etape]="2"
                description="Diagnostic complet de la matrice.">
                <a pButton routerLink="/normes" icon="pi pi-pencil" label="Modifier les données" severity="secondary" [outlined]="true"></a>
                <p-button icon="pi pi-print" label="Imprimer" severity="secondary" [text]="true" (onClick)="imprimer()" />
            </app-entete-module>

            @if (calcul; as c) {
                @let d = c.resultat;
                <app-indicateurs [elements]="indicateurs()" />
                <p-message severity="info" icon="pi pi-lightbulb" [text]="'Méthode directe conseillée : ' + d.methodeConseillee" />
                @if ((d.conditionnement2 ?? 1e99) > 1000) {
                    <p-message severity="warn" icon="pi pi-exclamation-triangle"
                        [text]="'Matrice mal conditionnée (κ₂ = ' + f(d.conditionnement2, 3) + ') : une petite perturbation de b peut fortement modifier la solution.'" />
                }

                <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    <div class="card !mb-0 flex flex-col gap-3">
                        <h2 class="!m-0 !text-lg !font-semibold">Propriétés</h2>
                        @for (p of proprietes(); track p.nom) {
                            <div class="flex items-center justify-between rounded-lg border border-surface-200 px-4 py-2.5 dark:border-surface-700">
                                <span class="text-sm">{{ p.nom }}</span>
                                <p-tag [value]="p.oui ? 'Oui' : 'Non'" [severity]="p.oui ? 'success' : 'secondary'" [icon]="p.oui ? 'pi pi-check' : 'pi pi-times'" />
                            </div>
                        }
                    </div>
                    <div class="card !mb-0 flex flex-col gap-3">
                        <h2 class="!m-0 !text-lg !font-semibold">Normes matricielles</h2>
                        <table class="w-full border-collapse text-sm">
                            <tbody>
                                @for (n of normes(); track n.nom) {
                                    <tr class="border-b border-surface-100 dark:border-surface-800">
                                        <td class="py-2.5 pr-3">{{ n.nom }} <span class="text-xs text-muted-color">— {{ n.detail }}</span></td>
                                        <td class="py-2.5 text-right font-mono font-semibold text-primary">{{ f(n.valeur) }}</td>
                                    </tr>
                                }
                            </tbody>
                        </table>
                    </div>
                </div>

                <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    <div class="card !mb-0 flex flex-col gap-3">
                        <h2 class="!m-0 !text-lg !font-semibold">Spectre σ(A)</h2>
                        <div class="flex flex-wrap gap-2">
                            @for (z of d.valeursPropres; track $index) { <span class="rounded-full bg-primary/10 px-3 py-1 font-mono text-sm text-primary">{{ complexe(z.re, z.im) }}</span> }
                        </div>
                    </div>
                    <div class="card !mb-0 flex flex-col gap-3">
                        <h2 class="!m-0 !text-lg !font-semibold">Valeurs singulières</h2>
                        <div class="flex flex-wrap gap-2">
                            @for (s of d.valeursSingulieres; track $index) { <span class="rounded-full bg-primary/10 px-3 py-1 font-mono text-sm text-primary">{{ f(s, 5) }}</span> }
                        </div>
                    </div>
                </div>

                <div class="card !mb-0"><app-tableau-matrice titre="Matrice analysée" [matrice]="c.entree.A" /></div>
            } @else {
                <app-resultat-absent module="normes" />
            }
        </div>
    `
})
export class NormesResultat {
    private session = inject(SessionCalculs);
    calcul = this.session.lire<EntreeNormes, Diagnostic>('normes');
    f = formater;

    proprietes = computed(() => {
        const d = this.calcul?.resultat;
        if (!d) return [];
        return [
            { nom: 'Symétrique', oui: d.symetrique },
            { nom: 'Définie positive', oui: d.definiePositive },
            { nom: 'Diagonale strictement dominante', oui: d.diagonaleDominante },
            { nom: 'Δₖ inversibles (LU sans pivot possible)', oui: d.luSansPivot }
        ];
    });

    normes = computed(() => {
        const n = this.calcul?.resultat.normes;
        if (!n) return [];
        return [
            { nom: '‖A‖₁', detail: 'max des sommes par colonne', valeur: n.norme1 },
            { nom: '‖A‖₂', detail: 'plus grande valeur singulière', valeur: n.norme2 },
            { nom: '‖A‖∞', detail: 'max des sommes par ligne', valeur: n.normeInf },
            { nom: '‖A‖F', detail: 'Frobenius', valeur: n.frobenius }
        ];
    });

    indicateurs = computed<Indicateur[]>(() => {
        const c = this.calcul;
        if (!c) return [];
        const d = c.resultat;
        const k = d.conditionnement2;
        const mal = k === null || k > 1e3;
        return [
            { libelle: 'Taille', valeur: `${c.entree.A.length} × ${c.entree.A.length}`, icone: 'pi pi-table' },
            { libelle: 'Conditionnement κ₂', valeur: formater(k, 4), icone: 'pi pi-gauge', ton: mal ? 'danger' : k! > 50 ? 'alerte' : 'succes',
              detail: mal ? 'mal conditionnée' : k! > 50 ? 'conditionnement moyen' : 'bien conditionnée' },
            { libelle: 'Rayon spectral ρ(A)', valeur: formater(d.rayonSpectral, 5), icone: 'pi pi-circle' },
            { libelle: 'Déterminant', valeur: formater(d.determinant, 5), icone: 'pi pi-percentage', ton: Math.abs(d.determinant) < 1e-12 ? 'danger' : 'neutre',
              detail: Math.abs(d.determinant) < 1e-12 ? 'non inversible' : 'inversible' }
        ];
    });

    complexe(re: number, im: number) {
        return Math.abs(im) < 1e-12 ? formater(re, 5) : `${formater(re, 4)} ${im < 0 ? '−' : '+'} ${formater(Math.abs(im), 4)}i`;
    }

    imprimer() { window.print(); }
}
