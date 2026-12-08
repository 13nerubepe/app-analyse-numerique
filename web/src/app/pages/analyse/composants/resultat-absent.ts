import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonDirective } from 'primeng/button';

// Affiché quand on ouvre une page « Résultats » sans avoir lancé de calcul
@Component({
    selector: 'app-resultat-absent',
    standalone: true,
    imports: [RouterLink, ButtonDirective],
    template: `
        <div class="card !mb-0 flex flex-col items-center gap-3 py-12 text-center">
            <div class="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary"><i class="pi pi-inbox text-2xl"></i></div>
            <h2 class="!m-0 !text-lg !font-semibold">Aucun résultat pour l'instant</h2>
            <p class="!m-0 text-muted-color">Saisissez d'abord les données, puis lancez le calcul.</p>
            <a pButton [routerLink]="['/', module()]" icon="pi pi-pencil" label="Saisir les données"></a>
        </div>
    `
})
export class ResultatAbsent {
    module = input.required<string>();
}
