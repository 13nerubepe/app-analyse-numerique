import { Component, input, output } from '@angular/core';
import { Button } from 'primeng/button';
import { Message } from 'primeng/message';

// Bas du formulaire « Données » : message d'erreur éventuel, aide et bouton de calcul (avec chargement)
@Component({
    selector: 'app-barre-action',
    standalone: true,
    imports: [Button, Message],
    template: `
        @if (erreur()) { <p-message severity="error" icon="pi pi-times-circle" [text]="erreur()" /> }
        <div class="card !mb-0 sticky bottom-4 z-10 flex flex-wrap items-center justify-between gap-3 !py-4 shadow-lg">
            <span class="flex items-center gap-2 text-sm text-muted-color"><i class="pi pi-info-circle"></i>{{ aide() }}</span>
            <p-button [label]="chargement() ? 'Calcul en cours…' : libelle()" icon="pi pi-arrow-right" iconPos="right"
                      [loading]="chargement()" [disabled]="desactive()" (onClick)="valider.emit()" />
        </div>
    `
})
export class BarreAction {
    libelle = input.required<string>();
    aide = input('');
    chargement = input(false);
    desactive = input(false);
    erreur = input('');
    valider = output<void>();
}
