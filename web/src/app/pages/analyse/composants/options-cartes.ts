import { Component, input, model } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RadioButton } from 'primeng/radiobutton';

export interface OptionCarte { valeur: string; titre: string; detail?: string; icone?: string; }

// Choix unique présenté sous forme de cartes cliquables (bouton radio PrimeNG)
@Component({
    selector: 'app-options-cartes',
    standalone: true,
    imports: [FormsModule, RadioButton],
    template: `
        <div class="grid gap-3" style="grid-template-columns: repeat(auto-fit, minmax(240px, 1fr))">
            @for (o of options(); track o.valeur) {
                <label class="flex cursor-pointer items-start gap-3 rounded-xl border-2 p-4 transition-colors"
                       [class.border-primary]="valeur() === o.valeur" [class.bg-primary/5]="valeur() === o.valeur"
                       [class.border-surface-200]="valeur() !== o.valeur" [class.dark:border-surface-700]="valeur() !== o.valeur"
                       [class.hover:border-primary-200]="valeur() !== o.valeur">
                    <p-radiobutton [name]="nom()" [value]="o.valeur" [ngModel]="valeur()" (ngModelChange)="valeur.set($event)" [inputId]="nom() + '-' + o.valeur" />
                    <span class="flex flex-col gap-1">
                        <span class="flex items-center gap-2 font-semibold">@if (o.icone) { <i [class]="o.icone + ' text-primary'"></i> }{{ o.titre }}</span>
                        @if (o.detail) { <span class="text-sm text-muted-color">{{ o.detail }}</span> }
                    </span>
                </label>
            }
        </div>
    `
})
export class OptionsCartes {
    nom = input.required<string>();
    options = input<OptionCarte[]>([]);
    valeur = model<string>('');
}
