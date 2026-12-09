import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonDirective } from 'primeng/button';

// En-tête d'un module : icône, titre, étapes « Données → Résultats » et actions (boutons projetés)
@Component({
    selector: 'app-entete-module',
    standalone: true,
    imports: [RouterLink, ButtonDirective],
    template: `
        <div class="card !mb-0 flex flex-col gap-5">
            <div class="flex flex-wrap items-start justify-between gap-4">
                <div class="flex min-w-0 items-center gap-3">
                    <div class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <i [class]="icone() + ' text-xl'"></i>
                    </div>
                    <div class="min-w-0">
                        <span class="text-xs font-semibold uppercase tracking-wide text-muted-color">{{ section() }}</span>
                        <h1 class="!m-0 !text-xl !font-semibold">{{ titre() }}</h1>
                    </div>
                </div>
                <div class="flex flex-wrap gap-2">
                    <a pButton [routerLink]="['/explication', module()]" icon="pi pi-book" label="Explication" severity="secondary" [text]="true"></a>
                    <ng-content />
                </div>
            </div>

            <!-- Étapes : 1 Données → 2 Résultats -->
            <ol class="!m-0 flex list-none items-center gap-3 !p-0 text-sm font-medium">
                <li class="flex items-center gap-2" [class.text-primary]="etape() === 1" [class.text-green-600]="etape() === 2">
                    @if (etape() === 2) {
                        <a [routerLink]="['/', module()]" class="flex items-center gap-2 text-green-600 hover:underline">
                            <span class="flex h-6 w-6 items-center justify-center rounded-full bg-green-100 text-xs dark:bg-green-900/40"><i class="pi pi-check text-[10px]"></i></span>
                            Données
                        </a>
                    } @else {
                        <span class="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs text-primary-contrast">1</span>
                        Données
                    }
                </li>
                <li class="h-px w-10 bg-surface-300 dark:bg-surface-600" aria-hidden="true"></li>
                <li class="flex items-center gap-2" [class.text-primary]="etape() === 2" [class.text-muted-color]="etape() === 1">
                    <span class="flex h-6 w-6 items-center justify-center rounded-full text-xs"
                          [class.bg-primary]="etape() === 2" [class.text-primary-contrast]="etape() === 2"
                          [class.bg-surface-200]="etape() === 1" [class.dark:bg-surface-700]="etape() === 1">2</span>
                    Résultats
                </li>
            </ol>
        </div>
    `
})
export class EnteteModule {
    section = input.required<string>();
    titre = input.required<string>();
    icone = input('pi pi-calculator');
    module = input.required<string>();
    etape = input<1 | 2>(1);
}
