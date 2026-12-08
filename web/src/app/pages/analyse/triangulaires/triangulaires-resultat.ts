import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button, ButtonDirective } from 'primeng/button';

import { ResultatTriangulaire } from '@/app/models/analyse.models';
import { SessionCalculs } from '@/app/pages/service/service/session-calculs.service';
import { EnteteModule } from '../composants/entete-module';
import { Indicateur, Indicateurs } from '../composants/indicateurs';
import { ResultatAbsent } from '../composants/resultat-absent';
import { TableauMatrice } from '../composants/tableau-matrice';
import { formater } from '../outils/matrice';
import { EntreeTriangulaire } from './triangulaires-saisie';

// Systèmes triangulaires — page « Résultats »
@Component({
    selector: 'app-triangulaires-resultat',
    standalone: true,
    imports: [RouterLink, Button, ButtonDirective, EnteteModule, Indicateurs, TableauMatrice, ResultatAbsent],
    template: `
        <div class="flex flex-col gap-6">
            <app-entete-module section="Fondamentaux" titre="Systèmes triangulaires" icone="pi pi-sort-amount-down" module="triangulaires" [etape]="2"
                [description]="'Solution obtenue par ' + (calcul?.entree?.type === 'superieure' ? 'remontée.' : 'descente.')">
                <a pButton routerLink="/triangulaires" icon="pi pi-pencil" label="Modifier les données" severity="secondary" [outlined]="true"></a>
                <p-button icon="pi pi-print" label="Imprimer" severity="secondary" [text]="true" (onClick)="imprimer()" />
            </app-entete-module>

            @if (calcul; as c) {
                <app-indicateurs [elements]="indicateurs()" />
                <div class="card !mb-0">
                    <app-tableau-matrice titre="Solution x" [vecteur]="c.resultat.x" prefixeColonnes="x" />
                    <p class="!m-0 font-mono text-sm text-muted-color">Vérification : ‖b − Ax‖₂ = {{ f(c.resultat.residu) }}</p>
                </div>
                <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    <div class="card !mb-0 min-w-0"><app-tableau-matrice titre="Matrice saisie" [matrice]="c.entree.A" /></div>
                    @if (c.resultat.inverse) {
                        <div class="card !mb-0 min-w-0"><app-tableau-matrice titre="Inverse A⁻¹ (Algorithme 1, ≈ n³/6)" [matrice]="c.resultat.inverse" /></div>
                    }
                </div>
            } @else {
                <app-resultat-absent module="triangulaires" />
            }
        </div>
    `
})
export class TriangulairesResultat {
    private session = inject(SessionCalculs);
    calcul = this.session.lire<EntreeTriangulaire, ResultatTriangulaire>('triangulaires');
    f = formater;

    indicateurs = computed<Indicateur[]>(() => {
        const c = this.calcul;
        if (!c) return [];
        const n = c.resultat.x.length;
        return [
            { libelle: 'Statut', valeur: 'Résolu', icone: 'pi pi-check', ton: 'succes' },
            { libelle: 'Algorithme', valeur: c.entree.type === 'superieure' ? 'Remontée' : 'Descente', icone: c.entree.type === 'superieure' ? 'pi pi-arrow-up' : 'pi pi-arrow-down' },
            { libelle: 'Résidu ‖b − Ax‖₂', valeur: formater(c.resultat.residu, 3), icone: 'pi pi-bullseye', ton: c.resultat.residu < 1e-8 ? 'succes' : 'alerte' },
            { libelle: 'Complexité', valeur: `≈ ${formater((n * (n + 1)) / 2, 3)}`, detail: 'n(n+1)/2 opérations', icone: 'pi pi-bolt' }
        ];
    });

    imprimer() { window.print(); }
}
