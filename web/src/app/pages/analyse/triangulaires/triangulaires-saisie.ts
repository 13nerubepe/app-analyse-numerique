import { Component, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Textarea } from 'primeng/textarea';
import { AnalyseService } from '@/app/pages/service/service/analyse.service';
import { SessionCalculs } from '@/app/pages/service/service/session-calculs.service';
import { BarreAction } from '../composants/barre-action';
import { EnteteModule } from '../composants/entete-module';
import { OptionsCartes } from '../composants/options-cartes';
import { Systeme } from '../composants/saisie-systeme';
import { lireMatrice, lireVecteur, matriceVersTexte, vecteurVersTexte } from '../outils/matrice';

export interface EntreeTriangulaire extends Systeme { type: 'inferieure' | 'superieure'; }

const INF = '4 0 0 0\n2 5 0 0\n-1 3 6 0\n1 -2 4 7';
const SUP = '4 2 -1 1\n0 5 3 -2\n0 0 6 4\n0 0 0 7';

// Systèmes triangulaires — page « Données »
@Component({
    selector: 'app-triangulaires-saisie',
    standalone: true,
    imports: [FormsModule, Textarea, EnteteModule, OptionsCartes, BarreAction],
    template: `
        <div class="flex flex-col gap-6">
            <app-entete-module section="Fondamentaux" titre="Systèmes triangulaires" icone="pi pi-sort-amount-down" module="triangulaires" [etape]="1"
                description="Résolution directe d'un système triangulaire en ≈ n²/2 opérations (Algorithmes 2 et 3)." />

            <div class="card !mb-0 flex flex-col gap-4">
                <h2 class="!m-0 !text-lg !font-semibold">Type de système</h2>
                <app-options-cartes nom="type" [(valeur)]="type" [options]="[
                    { valeur: 'inferieure', titre: 'Triangulaire inférieure', icone: 'pi pi-arrow-down', detail: 'Algorithme de descente ; inverse par l’Algorithme 1' },
                    { valeur: 'superieure', titre: 'Triangulaire supérieure', icone: 'pi pi-arrow-up', detail: 'Algorithme de remontée' }
                ]" />
            </div>

            <div class="card !mb-0 flex flex-col gap-4">
                <h2 class="!m-0 !text-lg !font-semibold">Matrice et second membre</h2>
                <div class="grid grid-cols-1 gap-4 md:grid-cols-4">
                    <div class="flex flex-col gap-2 md:col-span-3">
                        <label class="text-sm font-medium" for="tri-a">Matrice — une ligne par rangée</label>
                        <textarea pTextarea id="tri-a" rows="6" spellcheck="false" class="w-full !font-mono" [(ngModel)]="texteA"></textarea>
                    </div>
                    <div class="flex flex-col gap-2">
                        <label class="text-sm font-medium" for="tri-b">Second membre b</label>
                        <textarea pTextarea id="tri-b" rows="6" spellcheck="false" class="w-full !font-mono" [(ngModel)]="texteB"></textarea>
                    </div>
                </div>
            </div>

            <app-barre-action libelle="Résoudre" aide="Complexité ≈ n²/2 multiplications" [chargement]="chargement()"
                [erreur]="erreur()" (valider)="resoudre()" />
        </div>
    `
})
export class TriangulairesSaisie {
    private api = inject(AnalyseService);
    private session = inject(SessionCalculs);
    private precedent = this.session.entree<EntreeTriangulaire>('triangulaires');
    type = signal<string>(this.precedent?.type ?? 'inferieure');
    texteA = signal(this.precedent ? matriceVersTexte(this.precedent.A) : INF);
    texteB = signal(this.precedent ? vecteurVersTexte(this.precedent.b) : '4\n7\n8\n10');
    chargement = signal(false);
    erreur = signal('');
    private premier = true;

    constructor() {
        // Au changement de type, on propose un exemple adapté (sauf au premier affichage)
        effect(() => {
            const t = this.type();
            if (this.premier) { this.premier = false; return; }
            this.texteA.set(t === 'inferieure' ? INF : SUP);
        });
    }

    resoudre() {
        try {
            const A = lireMatrice(this.texteA()), b = lireVecteur(this.texteB());
            const type = this.type() as EntreeTriangulaire['type'];
            this.session.executer('triangulaires', { A, b, type }, this.api.triangulaire(A, b, type), this);
        } catch (e) {
            this.erreur.set((e as Error).message);
        }
    }
}
