import { Component, input } from '@angular/core';

export interface Indicateur {
    libelle: string;
    valeur: string;
    detail?: string;
    icone?: string;
    ton?: 'succes' | 'alerte' | 'danger' | 'neutre';
}

// Rangée de cartes d'indicateurs clés (statut, résidu, conditionnement…)
@Component({
    selector: 'app-indicateurs',
    standalone: true,
    template: `
        <div class="grid gap-4" style="grid-template-columns: repeat(auto-fit, minmax(180px, 1fr))">
            @for (i of elements(); track i.libelle) {
                <div class="card !mb-0 flex min-w-0 items-start gap-3 !p-4">
                    <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
                         [class]="fond(i.ton)">
                        <i [class]="(i.icone ?? 'pi pi-info-circle') + ' text-base'"></i>
                    </div>
                    <div class="min-w-0">
                        <span class="block text-sm text-muted-color">{{ i.libelle }}</span>
                        <span class="block break-words font-mono text-lg font-semibold leading-snug" [class]="texte(i.ton)">{{ i.valeur }}</span>
                        @if (i.detail) { <span class="block text-xs text-muted-color">{{ i.detail }}</span> }
                    </div>
                </div>
            }
        </div>
    `
})
export class Indicateurs {
    elements = input<Indicateur[]>([]);

    fond(ton?: string) {
        switch (ton) {
            case 'succes': return 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300';
            case 'alerte': return 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300';
            case 'danger': return 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300';
            default: return 'bg-primary/10 text-primary';
        }
    }

    texte(ton?: string) {
        switch (ton) {
            case 'succes': return 'text-green-700 dark:text-green-400';
            case 'alerte': return 'text-amber-700 dark:text-amber-400';
            case 'danger': return 'text-red-700 dark:text-red-400';
            default: return 'text-surface-900 dark:text-surface-0';
        }
    }
}
