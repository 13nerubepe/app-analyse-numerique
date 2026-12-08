import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button, ButtonDirective } from 'primeng/button';

import { ResultatChaleur } from '@/app/models/analyse.models';
import { SessionCalculs } from '@/app/pages/service/service/session-calculs.service';
import { EnteteModule } from '../composants/entete-module';
import { Graphique, Serie } from '../composants/graphique';
import { Indicateur, Indicateurs } from '../composants/indicateurs';
import { ResultatAbsent } from '../composants/resultat-absent';
import { formater } from '../outils/matrice';
import { EntreeChaleur, METHODES_CHALEUR } from './chaleur-saisie';

// Équation de la chaleur — page « Résultats »
@Component({
    selector: 'app-chaleur-resultat',
    standalone: true,
    imports: [RouterLink, Button, ButtonDirective, EnteteModule, Indicateurs, Graphique, ResultatAbsent],
    template: `
        <div class="flex flex-col gap-6">
            <app-entete-module section="Application" titre="Équation de la chaleur" icone="pi pi-sun" module="chaleur" [etape]="2"
                [description]="calcul?.resultat?.source ?? ''">
                <a pButton routerLink="/chaleur" icon="pi pi-pencil" label="Modifier les données" severity="secondary" [outlined]="true"></a>
                <p-button icon="pi pi-print" label="Imprimer" severity="secondary" [text]="true" (onClick)="imprimer()" />
            </app-entete-module>

            @if (calcul; as c) {
                <app-indicateurs [elements]="indicateurs()" />
                <div class="card !mb-0">
                    <h2 class="!mb-4 !mt-0 !text-lg !font-semibold">Solution exacte et solution approchée</h2>
                    <app-graphique [series]="series()" titreX="x" titreY="u(x)" />
                    <p class="!mb-0 !mt-4 text-xs text-muted-color">
                        κ₂(Aₕ) = sin²(Nπ/2(N+1)) / sin²(π/2(N+1)) croît comme 4/(π²h²) : plus h est petit, plus le problème est mal conditionné (Exemple 4.3.2).
                    </p>
                </div>
            } @else {
                <app-resultat-absent module="chaleur" />
            }
        </div>
    `
})
export class ChaleurResultat {
    private session = inject(SessionCalculs);
    calcul = this.session.lire<EntreeChaleur, ResultatChaleur>('chaleur');

    indicateurs = computed<Indicateur[]>(() => {
        const c = this.calcul;
        if (!c) return [];
        const r = c.resultat;
        const m = METHODES_CHALEUR.find((x) => x.id === c.entree.methode);
        return [
            { libelle: 'Méthode', valeur: m?.nom ?? c.entree.methode, detail: `méthode ${m?.type ?? ''}`, icone: 'pi pi-cog' },
            { libelle: 'Résolution', valeur: r.iterations === null ? 'Directe' : `${r.iterations} itérations`, icone: 'pi pi-sync',
              ton: r.converge ? 'succes' : 'danger', detail: r.converge ? 'convergé' : 'non convergé' },
            { libelle: 'Erreur max |u − uₕ|', valeur: formater(r.erreurMax, 3), icone: 'pi pi-bullseye', ton: r.erreurMax < 1e-2 ? 'succes' : 'alerte' },
            { libelle: 'Conditionnement κ₂(Aₕ)', valeur: formater(r.conditionnement, 4), detail: `N = ${c.entree.N}`, icone: 'pi pi-gauge' }
        ];
    });

    series = computed<Serie[]>(() => {
        const r = this.calcul?.resultat;
        if (!r) return [];
        return [
            { nom: 'solution exacte u', points: r.xExact.map((x, i) => [x, r.uExact[i]] as [number, number]) },
            { nom: 'solution approchée uₕ', style: r.x.length <= 60 ? 'points' : 'ligne', points: r.x.map((x, i) => [x, r.u[i]] as [number, number]) }
        ];
    });

    imprimer() { window.print(); }
}
