import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonDirective } from 'primeng/button';
import { Tag } from 'primeng/tag';
import { AnalyseService } from '@/app/pages/service/service/analyse.service';

interface CarteModule { section: string; titre: string; lien: string; icone: string; texte: string; cout: string; }

// Tableau de bord : présentation et accès aux modules
@Component({
    selector: 'app-accueil',
    standalone: true,
    imports: [RouterLink, ButtonDirective, Tag],
    template: `
        <div class="flex flex-col gap-6">
            <div class="card !mb-0 overflow-hidden">
                <div class="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                    <div class="flex max-w-3xl flex-col gap-3">
                        <span class="text-xs font-semibold uppercase tracking-wide text-primary">Algèbre linéaire numérique</span>
                        <h1 class="!m-0 !text-3xl !font-semibold">Analyse Numérique <span class="text-primary">Matricielle</span></h1>
                        <p class="!m-0 text-muted-color">
                            Les algorithmes d'analyse numérique matricielle, de façon interactive : saisissez vos matrices, suivez chaque étape du pivot de Gauss,
                            comparez la convergence des méthodes itératives. Les calculs sont faits par une API REST en Python.
                        </p>
                        <div>
                            @if (version()) { <p-tag severity="success" icon="pi pi-check-circle" [value]="'API Python connectée · v' + version()" /> }
                            @else if (erreur()) { <p-tag severity="danger" icon="pi pi-times-circle" [value]="erreur()" /> }
                            @else { <p-tag severity="secondary" icon="pi pi-spin pi-spinner" value="Connexion à l'API…" /> }
                        </div>
                    </div>
                    <div class="flex flex-wrap gap-2">
                        <a pButton routerLink="/gauss" icon="pi pi-th-large" label="Pivot de Gauss"></a>
                        <a pButton routerLink="/iteratives" icon="pi pi-sync" label="Méthodes itératives" severity="secondary" [outlined]="true"></a>
                    </div>
                </div>
            </div>

            <div class="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                @for (m of modules; track m.lien) {
                    <a [routerLink]="m.lien" class="card !mb-0 flex flex-col gap-3 transition hover:-translate-y-0.5 hover:shadow-md">
                        <div class="flex items-center gap-3">
                            <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><i [class]="m.icone + ' text-lg'"></i></div>
                            <div class="min-w-0">
                                <span class="text-xs font-semibold uppercase tracking-wide text-muted-color">{{ m.section }}</span>
                                <h2 class="!m-0 !text-lg !font-semibold text-surface-900 dark:text-surface-0">{{ m.titre }}</h2>
                            </div>
                        </div>
                        <p class="!m-0 text-sm text-muted-color">{{ m.texte }}</p>
                        <div class="mt-auto flex items-center justify-between pt-1">
                            @if (m.cout) { <span class="rounded-full bg-surface-100 px-3 py-1 font-mono text-xs dark:bg-surface-800">{{ m.cout }}</span> } @else { <span></span> }
                            <i class="pi pi-arrow-right text-primary"></i>
                        </div>
                    </a>
                }
            </div>
        </div>
    `
})
export class AccueilComponent implements OnInit {
    private api = inject(AnalyseService);
    version = signal('');
    erreur = signal('');

    modules: CarteModule[] = [
        { section: 'Chapitre 3', titre: 'Normes & conditionnement', lien: '/normes', icone: 'pi pi-gauge', texte: '‖·‖₁, ‖·‖₂, ‖·‖∞, Frobenius, ρ(A), κ(A), sensibilité aux perturbations.', cout: '' },
        { section: 'Chapitre 4', titre: 'Systèmes triangulaires', lien: '/triangulaires', icone: 'pi pi-sort-amount-down', texte: 'Descente, remontée et inverse triangulaire (Algorithmes 1 à 3).', cout: '≈ n²/2' },
        { section: 'Chapitre 5.1', titre: 'Pivot de Gauss', lien: '/gauss', icone: 'pi pi-th-large', texte: 'Élimination sans permutation (Algorithme 4) ou avec pivot partiel, étape par étape.', cout: '≈ n³/3' },
        { section: 'Chapitre 5.2', titre: 'Décomposition LU', lien: '/lu', icone: 'pi pi-clone', texte: 'A = LU (Algorithme 5) et PA = LU, puis descente et remontée.', cout: '≈ n³/3 + N n²' },
        { section: 'Chapitre 5.3', titre: 'Cholesky', lien: '/cholesky', icone: 'pi pi-shield', texte: 'A = BBᵀ pour A symétrique définie positive (Algorithme 6).', cout: '≈ n³/6' },
        { section: 'Chapitres 5.4 et 6.2', titre: 'Décomposition QR', lien: '/qr', icone: 'pi pi-objects-column', texte: 'Gram-Schmidt et Householder (Algorithme 7), comparaison de stabilité.', cout: '≈ mn² − n³/3' },
        { section: 'Chapitre 6', titre: 'Moindres carrés', lien: '/moindres-carres', icone: 'pi pi-chart-scatter', texte: 'Équation normale et méthode QR, régression polynomiale sur vos données.', cout: '' },
        { section: 'Chapitres 7 à 9', titre: 'Méthodes itératives', lien: '/iteratives', icone: 'pi pi-sync', texte: 'Jacobi, Gauss-Seidel, gradient, gradient conjugué (préconditionné).', cout: '≈ n² / itération' },
        { section: 'Exemple 4.1.1', titre: 'Équation de la chaleur', lien: '/chaleur', icone: 'pi pi-sun', texte: '−u″ = f sur ]0,1[ discrétisée par le laplacien, résolue par la méthode de votre choix.', cout: '' }
    ];

    ngOnInit() {
        this.api.sante().subscribe({ next: (s) => this.version.set(s.version), error: (e: Error) => this.erreur.set(e.message) });
    }
}
