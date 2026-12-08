import { Component, inject, signal } from '@angular/core';
import { Message } from 'primeng/message';
import { AnalyseService } from '@/app/pages/service/service/analyse.service';
import { SessionCalculs } from '@/app/pages/service/service/session-calculs.service';
import { BarreAction } from '../composants/barre-action';
import { EnteteModule } from '../composants/entete-module';
import { SaisieSysteme, Systeme } from '../composants/saisie-systeme';

// Méthode de Cholesky — page « Données »
@Component({
    selector: 'app-cholesky-saisie',
    standalone: true,
    imports: [Message, EnteteModule, SaisieSysteme, BarreAction],
    template: `
        <div class="flex flex-col gap-6">
            <app-entete-module section="Méthodes directes" titre="Méthode de Cholesky" icone="pi pi-shield" module="cholesky" [etape]="1"
                description="Pour A symétrique définie positive : A = B Bᵀ avec B triangulaire inférieure à diagonale strictement positive (Théorème 5.3)." />

            <app-saisie-systeme exempleDefaut="Symétrique définie positive 3×3" [initial]="precedent" (systeme)="systeme.set($event)" />

            <p-message severity="info" icon="pi pi-info-circle"
                text="La matrice doit être symétrique définie positive. Sinon, l'API renvoie une erreur : utilisez alors LU ou le pivot de Gauss." />

            <app-barre-action libelle="Décomposer et résoudre" aide="Complexité ≈ n³/6 — deux fois moins que LU" [chargement]="chargement()"
                [desactive]="!systeme()" [erreur]="erreur()" (valider)="resoudre()" />
        </div>
    `
})
export class CholeskySaisie {
    private api = inject(AnalyseService);
    private session = inject(SessionCalculs);
    precedent = this.session.entree<Systeme>('cholesky');
    systeme = signal<Systeme | null>(null);
    chargement = signal(false);
    erreur = signal('');

    resoudre() {
        const s = this.systeme();
        if (s) this.session.executer('cholesky', s, this.api.cholesky(s.A, s.b), this);
    }
}
