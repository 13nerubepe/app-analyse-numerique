import { Component, OnInit, computed, effect, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Select } from 'primeng/select';
import { Textarea } from 'primeng/textarea';
import { Message } from 'primeng/message';
import { Tag } from 'primeng/tag';

import { Exemple } from '@/app/models/analyse.models';
import { AnalyseService } from '@/app/pages/service/service/analyse.service';
import { Matrice, Vecteur, lireMatrice, lireVecteur, matriceVersTexte, vecteurVersTexte } from '../outils/matrice';

export interface Systeme { A: Matrice; b: Vecteur; }

// Saisie d'une matrice A (et d'un second membre b), avec choix d'un exemple du cours
@Component({
    selector: 'app-saisie-systeme',
    standalone: true,
    imports: [FormsModule, Select, Textarea, Message, Tag],
    template: `
        <div class="card !mb-0 flex flex-col gap-4">
            <div class="flex flex-wrap items-center justify-between gap-3">
                <h2 class="!m-0 !text-lg !font-semibold">{{ avecB() ? 'Matrice et second membre' : 'Matrice' }}</h2>
                @if (lecture().systeme; as s) { <p-tag [value]="s.A.length + ' × ' + s.A[0].length" severity="secondary" /> }
            </div>

            <div class="flex flex-col gap-2">
                <label class="text-sm font-medium" for="exemple">Exemple du cours</label>
                <p-select inputId="exemple" [options]="exemples()" optionLabel="nom" optionValue="nom" [ngModel]="exempleChoisi()"
                          (ngModelChange)="choisir($event)" placeholder="Saisie libre" [showClear]="true" class="w-full" />
            </div>

            <div class="grid grid-cols-1 gap-4" [class.md:grid-cols-4]="avecB()">
                <div class="flex flex-col gap-2" [class.md:col-span-3]="avecB()">
                    <label class="text-sm font-medium" for="matrice">Matrice A <span class="font-normal text-muted-color">— une ligne par rangée, coefficients séparés par des espaces</span></label>
                    <textarea pTextarea id="matrice" rows="7" spellcheck="false" class="w-full !font-mono" [ngModel]="texteA()" (ngModelChange)="modifierA($event)"></textarea>
                </div>
                @if (avecB()) {
                    <div class="flex flex-col gap-2">
                        <label class="text-sm font-medium" for="b">Second membre b</label>
                        <textarea pTextarea id="b" rows="7" spellcheck="false" class="w-full !font-mono" [ngModel]="texteB()" (ngModelChange)="modifierB($event)"></textarea>
                    </div>
                }
            </div>

            @if (erreurApi()) { <p-message severity="error" [text]="erreurApi()" /> }
            @if (lecture().erreur; as e) { <p-message severity="warn" [text]="e" /> }
        </div>
    `
})
export class SaisieSysteme implements OnInit {
    private api = inject(AnalyseService);

    exempleDefaut = input('Diagonale strictement dominante 4×4');
    avecB = input(true);
    carree = input(true);
    // Saisie précédente à restaurer (retour depuis la page Résultats)
    initial = input<Systeme | null | undefined>(null);
    systeme = output<Systeme | null>();

    exemples = signal<Exemple[]>([]);
    exempleChoisi = signal<string | null>(null);
    erreurApi = signal('');
    texteA = signal('');
    texteB = signal('');

    lecture = computed<{ systeme?: Systeme; erreur?: string }>(() => {
        if (!this.texteA().trim()) return { erreur: 'Saisissez une matrice.' };
        try {
            const A = lireMatrice(this.texteA());
            if (this.carree() && A.length !== A[0].length) return { erreur: 'A doit être carrée.' };
            let b: Vecteur = [];
            if (this.avecB()) {
                b = lireVecteur(this.texteB());
                if (b.length !== A.length) return { erreur: `b doit avoir ${A.length} composantes.` };
            }
            return { systeme: { A, b } };
        } catch (e) {
            return { erreur: (e as Error).message };
        }
    });

    constructor() {
        effect(() => this.systeme.emit(this.lecture().systeme ?? null));
    }

    ngOnInit() {
        this.api.exemples().subscribe({
            next: (ex) => {
                this.exemples.set(ex);
                const init = this.initial();
                if (init) {
                    this.texteA.set(matriceVersTexte(init.A));
                    this.texteB.set(vecteurVersTexte(init.b ?? []));
                    const meme = ex.find((e) => JSON.stringify(e.A) === JSON.stringify(init.A) && (!this.avecB() || JSON.stringify(e.b) === JSON.stringify(init.b)));
                    this.exempleChoisi.set(meme?.nom ?? null);
                    return;
                }
                this.choisir(ex.some((e) => e.nom === this.exempleDefaut()) ? this.exempleDefaut() : (ex[0]?.nom ?? null));
            },
            error: (e: Error) => this.erreurApi.set(e.message)
        });
    }

    choisir(nom: string | null) {
        this.exempleChoisi.set(nom);
        const e = this.exemples().find((x) => x.nom === nom);
        if (e) {
            this.texteA.set(matriceVersTexte(e.A));
            this.texteB.set(vecteurVersTexte(e.b));
        }
    }

    modifierA(t: string) { this.texteA.set(t); this.exempleChoisi.set(null); }
    modifierB(t: string) { this.texteB.set(t); this.exempleChoisi.set(null); }
}
