import { Component, inject, signal } from '@angular/core';
import { AnalyseService } from '@/app/pages/service/service/analyse.service';
import { SessionCalculs } from '@/app/pages/service/service/session-calculs.service';
import { BarreAction } from '../composants/barre-action';
import { EnteteModule } from '../composants/entete-module';
import { OptionsCartes } from '../composants/options-cartes';
import { SaisieSysteme, Systeme } from '../composants/saisie-systeme';
import { Matrice } from '../outils/matrice';

export interface EntreeQR { A: Matrice; methode: 'householder' | 'gram-schmidt'; }

// Décomposition QR — page « Données »
@Component({
    selector: 'app-qr-saisie',
    standalone: true,
    imports: [EnteteModule, SaisieSysteme, OptionsCartes, BarreAction],
    template: `
        <div class="flex flex-col gap-6">
            <app-entete-module section="Méthodes directes" titre="Décomposition QR" icone="pi pi-objects-column" module="qr" [etape]="1"
                description="A = QR avec Q orthogonale et R triangulaire supérieure. A peut être rectangulaire (m ≥ n) — sections 5.4 et 6.2." />

            <app-saisie-systeme [avecB]="false" [carree]="false" exempleDefaut="Exercice 1.3.1 (valeurs propres 1, 3, −5)"
                [initial]="initial" (systeme)="systeme.set($event)" />

            <div class="card !mb-0 flex flex-col gap-4">
                <h2 class="!m-0 !text-lg !font-semibold">Méthode</h2>
                <app-options-cartes nom="methode" [(valeur)]="methode" [options]="[
                    { valeur: 'householder', titre: 'Householder', icone: 'pi pi-star', detail: 'Algorithme 7 — stable, ≈ mn² − n³/3' },
                    { valeur: 'gram-schmidt', titre: 'Gram-Schmidt', icone: 'pi pi-exclamation-triangle', detail: 'Théorème 5.4 — sensible aux erreurs d’arrondi' }
                ]" />
            </div>

            <app-barre-action libelle="Décomposer" aide="La page Résultats inclut une étude de stabilité sur la matrice de Hilbert"
                [chargement]="chargement()" [desactive]="!systeme()" [erreur]="erreur()" (valider)="resoudre()" />
        </div>
    `
})
export class QrSaisie {
    private api = inject(AnalyseService);
    private session = inject(SessionCalculs);
    private precedent = this.session.entree<EntreeQR>('qr');
    initial: Systeme | null = this.precedent ? { A: this.precedent.A, b: [] } : null;
    systeme = signal<Systeme | null>(null);
    methode = signal<string>(this.precedent?.methode ?? 'householder');
    chargement = signal(false);
    erreur = signal('');

    resoudre() {
        const s = this.systeme();
        if (!s) return;
        const m = this.methode() as EntreeQR['methode'];
        this.session.executer('qr', { A: s.A, methode: m }, this.api.qr(s.A, m), this);
    }
}
