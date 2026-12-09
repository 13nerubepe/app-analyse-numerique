import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonDirective } from 'primeng/button';

interface CarteModule { id: string; titre: string; icone: string; texte: string; cout: string; }

// Tableau de bord : un clic sur une carte ouvre l'explication de la méthode
@Component({
    selector: 'app-accueil',
    standalone: true,
    imports: [RouterLink, ButtonDirective],
    template: `
        <div class="flex flex-col gap-6">
            <div class="card !mb-0">
                <div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div class="flex flex-col gap-2">
                        <span class="text-xs font-semibold uppercase tracking-wide text-primary">Algèbre linéaire numérique</span>
                        <h1 class="!m-0 !text-3xl !font-semibold">Analyse Numérique <span class="text-primary">Matricielle</span></h1>
                    </div>
                    <div class="flex flex-wrap gap-2">
                        <a pButton routerLink="/gauss" icon="pi pi-th-large" label="Pivot de Gauss"></a>
                        <a pButton routerLink="/iteratives" icon="pi pi-sync" label="Méthodes itératives" severity="secondary" [outlined]="true"></a>
                    </div>
                </div>
            </div>

            <div class="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                @for (m of modules; track m.id) {
                    <a [routerLink]="['/explication', m.id]" class="card !mb-0 flex flex-col gap-3 transition hover:-translate-y-0.5 hover:shadow-md">
                        <div class="flex items-center gap-3">
                            <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><i [class]="m.icone + ' text-lg'"></i></div>
                            <h2 class="!m-0 !text-lg !font-semibold text-surface-900 dark:text-surface-0">{{ m.titre }}</h2>
                        </div>
                        <p class="!m-0 text-sm text-muted-color">{{ m.texte }}</p>
                        <div class="mt-auto flex items-center justify-between pt-1">
                            @if (m.cout) { <span class="rounded-full bg-surface-100 px-3 py-1 font-mono text-xs dark:bg-surface-800">{{ m.cout }}</span> } @else { <span></span> }
                            <span class="flex items-center gap-2 text-sm font-medium text-primary">Comprendre <i class="pi pi-arrow-right"></i></span>
                        </div>
                    </a>
                }
            </div>
        </div>
    `
})
export class AccueilComponent {
    modules: CarteModule[] = [
        { id: 'normes', titre: 'Normes & conditionnement', icone: 'pi pi-gauge', texte: 'Mesurer la taille d’une matrice et savoir si la solution d’un système est fiable.', cout: '' },
        { id: 'triangulaires', titre: 'Systèmes triangulaires', icone: 'pi pi-sort-amount-down', texte: 'Résoudre inconnue par inconnue : descente et remontée.', cout: '≈ n²/2' },
        { id: 'gauss', titre: 'Pivot de Gauss', icone: 'pi pi-th-large', texte: 'Rendre le système triangulaire en combinant les lignes, puis le résoudre.', cout: '≈ n³/3' },
        { id: 'lu', titre: 'Décomposition LU', icone: 'pi pi-clone', texte: 'Factoriser A = LU une fois, puis résoudre très vite pour chaque second membre.', cout: '≈ n³/3 + N n²' },
        { id: 'cholesky', titre: 'Cholesky', icone: 'pi pi-shield', texte: 'A = BBᵀ : deux fois plus rapide que LU pour les matrices symétriques définies positives.', cout: '≈ n³/6' },
        { id: 'qr', titre: 'Décomposition QR', icone: 'pi pi-objects-column', texte: 'A = QR avec Q orthogonale : la méthode la plus stable, idéale pour la régression.', cout: '≈ mn² − n³/3' },
        { id: 'moindres-carres', titre: 'Moindres carrés', icone: 'pi pi-chart-scatter', texte: 'Trouver la droite ou le polynôme qui passe au plus près d’un nuage de points.', cout: '' },
        { id: 'iteratives', titre: 'Méthodes itératives', icone: 'pi pi-sync', texte: 'Améliorer une solution pas à pas : Jacobi, Gauss-Seidel, gradient, gradient conjugué.', cout: '≈ n² / itération' }
    ];
}
