import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { ButtonDirective } from 'primeng/button';
import { Tag } from 'primeng/tag';

import { TableauMatrice } from '../composants/tableau-matrice';
import { EXPLICATIONS, trouverExplication } from './explications';

// Page d'explication d'une méthode (ouverte depuis le tableau de bord ou depuis l'en-tête d'un module)
@Component({
    selector: 'app-explication',
    standalone: true,
    imports: [RouterLink, ButtonDirective, Tag, TableauMatrice],
    template: `
        @if (e(); as e) {
            <div class="flex flex-col gap-6">
                <!-- En-tête -->
                <div class="card !mb-0 flex flex-col gap-4">
                    <div class="flex flex-wrap items-start justify-between gap-4">
                        <div class="flex min-w-0 items-center gap-3">
                            <div class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><i [class]="e.icone + ' text-xl'"></i></div>
                            <div class="min-w-0">
                                <span class="text-xs font-semibold uppercase tracking-wide text-muted-color">Comprendre la méthode</span>
                                <h1 class="!m-0 !text-xl !font-semibold">{{ e.titre }}</h1>
                            </div>
                        </div>
                        <div class="flex flex-wrap gap-2">
                            <a pButton routerLink="/accueil" icon="pi pi-arrow-left" label="Tableau de bord" severity="secondary" [outlined]="true"></a>
                            <a pButton [routerLink]="['/', e.id]" icon="pi pi-play" label="Essayer la méthode"></a>
                        </div>
                    </div>
                    <div class="flex items-start gap-3 rounded-xl bg-primary/5 px-4 py-3">
                        <i class="pi pi-lightbulb mt-0.5 text-primary"></i>
                        <p class="!m-0 font-medium">{{ e.enBref }}</p>
                    </div>
                </div>

                <!-- À quoi ça sert / Quand l'utiliser -->
                <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    <div class="card !mb-0 flex flex-col gap-3">
                        <h2 class="!m-0 flex items-center gap-2 !text-lg !font-semibold"><i class="pi pi-question-circle text-primary"></i>À quoi ça sert ?</h2>
                        @for (t of e.aQuoiCaSert; track $index) { <p class="!m-0 leading-relaxed">{{ t }}</p> }
                    </div>
                    <div class="card !mb-0 flex flex-col gap-3">
                        <h2 class="!m-0 flex items-center gap-2 !text-lg !font-semibold"><i class="pi pi-check-square text-primary"></i>Quand l'utiliser ?</h2>
                        <ul class="!m-0 flex list-none flex-col gap-2 !p-0">
                            @for (t of e.quandLUtiliser; track $index) {
                                <li class="flex items-start gap-2"><i class="pi pi-check mt-1 text-xs text-green-600"></i><span>{{ t }}</span></li>
                            }
                        </ul>
                    </div>
                </div>

                <!-- Idée -->
                <div class="card !mb-0 flex flex-col gap-3">
                    <h2 class="!m-0 flex items-center gap-2 !text-lg !font-semibold"><i class="pi pi-compass text-primary"></i>L'idée, simplement</h2>
                    <p class="!m-0 leading-relaxed">{{ e.idee }}</p>
                </div>

                <!-- Étapes -->
                <div class="card !mb-0 flex flex-col gap-4">
                    <h2 class="!m-0 flex items-center gap-2 !text-lg !font-semibold"><i class="pi pi-list text-primary"></i>Comment ça marche, étape par étape</h2>
                    <ol class="!m-0 flex list-none flex-col gap-4 !p-0">
                        @for (s of e.etapes; track $index; let i = $index) {
                            <li class="flex items-start gap-4">
                                <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-contrast">{{ i + 1 }}</span>
                                <div class="min-w-0">
                                    <div class="font-semibold">{{ s.titre }}</div>
                                    <p class="!m-0 !mt-1 leading-relaxed text-muted-color">{{ s.texte }}</p>
                                </div>
                            </li>
                        }
                    </ol>
                </div>

                <!-- Exemple -->
                <div class="card !mb-0 flex flex-col gap-4">
                    <h2 class="!m-0 flex items-center gap-2 !text-lg !font-semibold"><i class="pi pi-pencil text-primary"></i>Exemple calculé à la main</h2>
                    <p class="!m-0">{{ e.exemple.enonce }}</p>
                    <div class="flex flex-wrap gap-6">
                        @for (m of e.exemple.donnees; track m.titre) {
                            <div class="min-w-0">
                                <app-tableau-matrice [titre]="m.titre" [matrice]="m.matrice ?? null" [vecteur]="m.vecteur ?? null"
                                    [prefixeColonnes]="m.prefixe ?? ''" [augmentee]="!!m.augmentee" />
                            </div>
                        }
                    </div>
                    <ol class="!m-0 flex flex-col gap-2 !pl-5">
                        @for (d of e.exemple.deroule; track $index) { <li class="leading-relaxed">{{ d }}</li> }
                    </ol>
                    @if (e.exemple.resultats?.length) {
                        <div class="flex flex-wrap gap-6">
                            @for (m of e.exemple.resultats; track m.titre) {
                                <div class="min-w-0">
                                    <app-tableau-matrice [titre]="m.titre" [matrice]="m.matrice ?? null" [vecteur]="m.vecteur ?? null"
                                        [prefixeColonnes]="m.prefixe ?? ''" [augmentee]="!!m.augmentee" />
                                </div>
                            }
                        </div>
                    }
                    <div class="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-green-800 dark:border-green-900 dark:bg-green-900/20 dark:text-green-300">
                        <i class="pi pi-check-circle mt-0.5"></i><span class="font-medium">{{ e.exemple.resultat }}</span>
                    </div>
                </div>

                <!-- Coût / À retenir -->
                <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    <div class="card !mb-0 flex flex-col gap-3">
                        <h2 class="!m-0 flex items-center gap-2 !text-lg !font-semibold"><i class="pi pi-bolt text-primary"></i>Coût de calcul</h2>
                        <div><p-tag [value]="e.cout.formule" severity="info" /></div>
                        <p class="!m-0 leading-relaxed text-muted-color">{{ e.cout.texte }}</p>
                    </div>
                    <div class="card !mb-0 flex flex-col gap-3">
                        <h2 class="!m-0 flex items-center gap-2 !text-lg !font-semibold"><i class="pi pi-bookmark text-primary"></i>À retenir</h2>
                        <ul class="!m-0 flex list-none flex-col gap-2 !p-0">
                            @for (t of e.aRetenir; track $index) {
                                <li class="flex items-start gap-2"><i class="pi pi-angle-right mt-1 text-primary"></i><span>{{ t }}</span></li>
                            }
                        </ul>
                    </div>
                </div>

                <!-- Appel à l'action -->
                <div class="card !mb-0 flex flex-wrap items-center justify-between gap-4">
                    <span class="font-medium">Prêt à essayer avec vos propres matrices ?</span>
                    <a pButton [routerLink]="['/', e.id]" icon="pi pi-arrow-right" iconPos="right" label="Essayer la méthode"></a>
                </div>
            </div>
        } @else {
            <div class="card !mb-0 flex flex-col items-center gap-3 py-12 text-center">
                <h2 class="!m-0 !text-lg !font-semibold">Explication introuvable</h2>
                <a pButton routerLink="/accueil" icon="pi pi-arrow-left" label="Retour au tableau de bord"></a>
            </div>
        }
    `
})
export class ExplicationComponent {
    private route = inject(ActivatedRoute);
    private id = toSignal(this.route.paramMap.pipe(map((p) => p.get('module'))), { initialValue: null });
    e = computed(() => trouverExplication(this.id()));
    toutes = EXPLICATIONS;
}
