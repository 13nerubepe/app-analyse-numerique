import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { InputNumber } from 'primeng/inputnumber';
import { Slider } from 'primeng/slider';
import { Textarea } from 'primeng/textarea';

import { AnalyseService } from '@/app/pages/service/service/analyse.service';
import { SessionCalculs } from '@/app/pages/service/service/session-calculs.service';
import { BarreAction } from '../composants/barre-action';
import { EnteteModule } from '../composants/entete-module';
import { OptionsCartes } from '../composants/options-cartes';
import { Vecteur, gaussienne, generateur, lireVecteur } from '../outils/matrice';

export interface EntreeMoindresCarres {
    source: 'synthetique' | 'saisie';
    x: Vecteur; y: Vecteur; degre: number;
    m: number; bruit: number; graine: number;
}

// Moindres carrés — page « Données »
@Component({
    selector: 'app-moindres-carres-saisie',
    standalone: true,
    imports: [FormsModule, InputNumber, Slider, Textarea, EnteteModule, OptionsCartes, BarreAction],
    template: `
        <div class="flex flex-col gap-6">
            <app-entete-module section="Moindres carrés & itératives" titre="Moindres carrés" icone="pi pi-chart-scatter" module="moindres-carres" [etape]="1"
                description="Régression polynomiale : on cherche P de degré k minimisant ‖Ax − b‖₂, par la méthode QR et par l'équation normale (chapitre 6, Exemple 4.2.1)." />

            <div class="card !mb-0 flex flex-col gap-4">
                <h2 class="!m-0 !text-lg !font-semibold">Source des données</h2>
                <app-options-cartes nom="source" [(valeur)]="source" [options]="[
                    { valeur: 'synthetique', titre: 'Données synthétiques', icone: 'pi pi-sparkles', detail: 'y = 0,5x³ − x² + 1 + bruit gaussien' },
                    { valeur: 'saisie', titre: 'Mes données', icone: 'pi pi-pencil', detail: 'Saisir ou coller des couples (xᵢ, yᵢ)' }
                ]" />
            </div>

            <div class="card !mb-0 flex flex-col gap-6">
                @if (source() === 'synthetique') {
                    <h2 class="!m-0 !text-lg !font-semibold">Paramètres de génération</h2>
                    <div class="grid grid-cols-1 gap-6 md:grid-cols-3">
                        <div class="flex flex-col gap-3"><label class="text-sm font-medium">Nombre de points : {{ m() }}</label><p-slider [min]="5" [max]="200" [(ngModel)]="m" /></div>
                        <div class="flex flex-col gap-3"><label class="text-sm font-medium">Bruit : {{ bruit() }}</label><p-slider [min]="0" [max]="2" [step]="0.1" [(ngModel)]="bruit" /></div>
                        <div class="flex flex-col gap-2"><label class="text-sm font-medium" for="graine">Graine aléatoire</label><p-inputnumber inputId="graine" [(ngModel)]="graine" [useGrouping]="false" /></div>
                    </div>
                } @else {
                    <h2 class="!m-0 !text-lg !font-semibold">Points (xᵢ, yᵢ)</h2>
                    <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <div class="flex flex-col gap-2"><label class="text-sm font-medium" for="mx">Abscisses x</label>
                            <textarea pTextarea id="mx" rows="7" spellcheck="false" class="w-full !font-mono" [(ngModel)]="texteX"></textarea></div>
                        <div class="flex flex-col gap-2"><label class="text-sm font-medium" for="my">Ordonnées y</label>
                            <textarea pTextarea id="my" rows="7" spellcheck="false" class="w-full !font-mono" [(ngModel)]="texteY"></textarea></div>
                    </div>
                }
                <div class="flex max-w-md flex-col gap-3"><label class="text-sm font-medium">Degré du polynôme k = {{ degre() }}</label><p-slider [min]="1" [max]="8" [(ngModel)]="degre" /></div>
            </div>

            <app-barre-action libelle="Ajuster le polynôme" aide="Méthode QR : ≈ mn² − n³/3, sans former AᵀA" [chargement]="chargement()"
                [erreur]="erreur()" (valider)="calculer()" />
        </div>
    `
})
export class MoindresCarresSaisie {
    private api = inject(AnalyseService);
    private session = inject(SessionCalculs);
    private p = this.session.entree<EntreeMoindresCarres>('moindres-carres');
    source = signal<string>(this.p?.source ?? 'synthetique');
    m = signal(this.p?.m ?? 40);
    bruit = signal(this.p?.bruit ?? 0.3);
    graine = signal(this.p?.graine ?? 42);
    degre = signal(this.p?.degre ?? 3);
    texteX = signal(this.p?.source === 'saisie' ? this.p.x.join('\n') : '0\n1\n2\n3\n4\n5');
    texteY = signal(this.p?.source === 'saisie' ? this.p.y.join('\n') : '1.1\n2.9\n5.2\n7.1\n8.8\n11.2');
    chargement = signal(false);
    erreur = signal('');

    calculer() {
        let x: Vecteur, y: Vecteur;
        try {
            if (this.source() === 'synthetique') {
                const alea = generateur(this.graine() ?? 42);
                x = Array.from({ length: this.m() }, () => -2 + 4 * alea()).sort((a, b) => a - b);
                y = x.map((t) => 0.5 * t ** 3 - t ** 2 + 1 + this.bruit() * gaussienne(alea));
            } else {
                x = lireVecteur(this.texteX());
                y = lireVecteur(this.texteY());
                if (x.length !== y.length) throw new Error(`Il faut autant de x (${x.length}) que de y (${y.length}).`);
            }
        } catch (e) {
            this.erreur.set((e as Error).message);
            return;
        }
        const entree: EntreeMoindresCarres = {
            source: this.source() as EntreeMoindresCarres['source'], x, y, degre: this.degre(), m: this.m(), bruit: this.bruit(), graine: this.graine() ?? 42
        };
        this.session.executer('moindres-carres', entree, this.api.moindresCarres(x, y, entree.degre), this);
    }
}
