import { Component } from '@angular/core';

@Component({
    standalone: true,
    selector: 'app-footer',
    template: `<div class="layout-footer">
        <span class="font-bold text-primary">Analyse Numérique Matricielle</span>
        <span class="text-muted-color">· Cours du Pr. TEMGOUA Etienne · Angular + API Python · © {{ annee }}</span>
    </div>`
})
export class AppFooter {
    readonly annee = new Date().getFullYear();
}
