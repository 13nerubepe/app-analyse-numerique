import { Component, computed, input } from '@angular/core';
import { formater } from '../outils/matrice';

// Affiche une matrice (ou un vecteur) ; les grandes matrices sont compactées pour tenir dans la carte
@Component({
    selector: 'app-tableau-matrice',
    standalone: true,
    template: `
        @if (titre()) { <h3 class="!mb-2 !mt-0 !text-base !font-semibold">{{ titre() }}</h3> }
        <div class="mb-3 max-w-full overflow-x-auto">
            <table class="border-separate border-spacing-0 overflow-hidden rounded-lg border border-surface-200 font-mono tabular-nums dark:border-surface-700"
                   [class.text-sm]="taille() === 'normale'" [class.text-xs]="taille() !== 'normale'">
                @if (enTetes().length) {
                    <thead>
                        <tr>
                            <th class="bg-surface-50 dark:bg-surface-800" [class]="cellule()"></th>
                            @for (h of enTetes(); track $index; let last = $last) {
                                <th class="bg-surface-50 text-right font-semibold text-primary dark:bg-surface-800" [class]="cellule()"
                                    [class.border-l-2]="augmentee() && last" [class.!border-l-primary-300]="augmentee() && last">{{ h }}</th>
                            }
                        </tr>
                    </thead>
                }
                <tbody>
                    @for (ligne of lignes(); track $index; let i = $index) {
                        <tr [class.bg-primary/10]="i === lignePivot()" [class.font-semibold]="i === lignePivot()">
                            <th class="border-t border-surface-100 bg-surface-50 text-left font-medium text-primary-400 dark:border-surface-800 dark:bg-surface-800"
                                [class]="cellule()">{{ prefixeLignes() }}{{ i + 1 }}</th>
                            @for (v of ligne; track $index; let last = $last) {
                                <td class="border-t border-surface-100 text-right dark:border-surface-800" [class]="cellule()"
                                    [class.border-l-2]="augmentee() && last" [class.!border-l-primary-300]="augmentee() && last">{{ f(v) }}</td>
                            }
                        </tr>
                    }
                </tbody>
            </table>
        </div>
    `
})
export class TableauMatrice {
    matrice = input<number[][] | null>(null);
    vecteur = input<number[] | null>(null);
    titre = input('');
    prefixeColonnes = input('');
    prefixeLignes = input('');
    augmentee = input(false);
    lignePivot = input<number | null>(null);

    lignes = computed(() => this.matrice() ?? (this.vecteur() ? [this.vecteur()!] : []));
    private n = computed(() => this.lignes()[0]?.length ?? 0);
    taille = computed(() => (this.n() > 10 ? 'tres-compacte' : this.n() > 7 ? 'compacte' : 'normale'));
    cellule = computed(() => (this.taille() === 'normale' ? 'px-3 py-1.5' : this.taille() === 'compacte' ? 'px-2 py-1' : 'px-1.5 py-1'));

    enTetes = computed(() => {
        const n = this.n();
        if (!this.prefixeColonnes() && !this.augmentee()) return [];
        const h = Array.from({ length: n }, (_, j) => `${this.prefixeColonnes() || 'x'}${j + 1}`);
        if (this.augmentee()) h[n - 1] = 'b';
        return h;
    });

    f(v: number | null) {
        return formater(v, this.n() > 10 ? 3 : this.n() > 7 ? 4 : 6);
    }
}
