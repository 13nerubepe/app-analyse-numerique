import { Component, OnInit, inject, signal } from '@angular/core';
import { Panel } from 'primeng/panel';
import { Perturbation } from '@/app/models/analyse.models';
import { AnalyseService } from '@/app/pages/service/service/analyse.service';
import { SessionCalculs } from '@/app/pages/service/service/session-calculs.service';
import { BarreAction } from '../composants/barre-action';
import { EnteteModule } from '../composants/entete-module';
import { SaisieSysteme, Systeme } from '../composants/saisie-systeme';
import { TableauMatrice } from '../composants/tableau-matrice';
import { Matrice, formater } from '../outils/matrice';

export interface EntreeNormes { A: Matrice; }

// Normes & conditionnement — page « Données »
@Component({
    selector: 'app-normes-saisie',
    standalone: true,
    imports: [Panel, EnteteModule, SaisieSysteme, TableauMatrice, BarreAction],
    template: `
        <div class="flex flex-col gap-6">
            <app-entete-module section="Fondamentaux" titre="Normes & conditionnement" icone="pi pi-gauge" module="normes" [etape]="1"
                description="Analyse d'une matrice : propriétés, normes subordonnées, spectre, conditionnement et méthode de résolution conseillée (chapitres 2 à 4)." />

            <app-saisie-systeme [avecB]="false" exempleDefaut="Mal conditionnée (Exemple 4.3.1)" [initial]="initial" (systeme)="systeme.set($event)" />

            <app-barre-action libelle="Analyser la matrice" aide="‖·‖₁, ‖·‖₂, ‖·‖∞, Frobenius, ρ(A), κ₂(A), det(A)" [chargement]="chargement()"
                [desactive]="!systeme()" [erreur]="erreur()" (valider)="analyser()" />

            @if (p(); as p) {
                <p-panel header="Expérience du cours — sensibilité aux perturbations (Exemple 4.3.1)" [toggleable]="true" [collapsed]="true">
                    <app-tableau-matrice [matrice]="tableau(p)" prefixeLignes="i = " />
                    <p class="!m-0 text-sm text-muted-color">
                        Colonnes : b, b′ (perturbé), x, x′. Une erreur relative de {{ f(p.erreurRelativeB, 2) }} sur b produit une erreur relative de
                        {{ f(p.erreurRelativeX, 3) }} sur x (×{{ f(p.erreurRelativeX / p.erreurRelativeB, 3) }} ; borne κ₂(A) = {{ f(p.conditionnement2, 4) }}).
                        Le polycopié indique x′₁ = −2.31 ; la valeur exacte est −2.34.
                    </p>
                </p-panel>
            }
        </div>
    `
})
export class NormesSaisie implements OnInit {
    private api = inject(AnalyseService);
    private session = inject(SessionCalculs);
    private precedent = this.session.entree<EntreeNormes>('normes');
    initial: Systeme | null = this.precedent ? { A: this.precedent.A, b: [] } : null;
    systeme = signal<Systeme | null>(null);
    p = signal<Perturbation | null>(null);
    chargement = signal(false);
    erreur = signal('');
    f = formater;

    ngOnInit() {
        this.api.perturbation().subscribe({ next: (p) => this.p.set(p), error: () => {} });
    }

    analyser() {
        const s = this.systeme();
        if (s) this.session.executer('normes', { A: s.A }, this.api.diagnostic(s.A), this);
    }

    tableau(p: Perturbation) {
        return p.b.map((_, i) => [p.b[i], p.bPerturbe[i], p.x[i], p.xPerturbe[i]]);
    }
}
