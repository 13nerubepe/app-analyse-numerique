import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MenuItem } from 'primeng/api';
import { AppMenuitem } from './app.menuitem';

// Le lien reste actif sur la page « Résultats » du module (/gauss/resultat…)
const SOUS_ROUTES = { paths: 'subset', queryParams: 'ignored', matrixParams: 'ignored', fragment: 'ignored' } as const;

@Component({
    selector: 'app-menu',
    standalone: true,
    imports: [CommonModule, AppMenuitem, RouterModule],
    template: `<ul class="layout-menu">
        @for (item of model; track item.label) {
            @if (!item.separator) {
                <li app-menuitem [item]="item" [root]="true"></li>
            } @else {
                <li class="menu-separator"></li>
            }
        }
    </ul> `,
})
export class AppMenu {
    model: MenuItem[] = [];

    ngOnInit() {
        this.model = [
            {
                label: 'Accueil',
                items: [{ label: 'Tableau de bord', icon: 'pi pi-fw pi-home', routerLink: ['/accueil'] }]
            },
            {
                label: 'Fondamentaux',
                items: [
                    { label: 'Normes & conditionnement', icon: 'pi pi-fw pi-gauge', routerLink: ['/normes'], routerLinkActiveOptions: SOUS_ROUTES },
                    { label: 'Systèmes triangulaires', icon: 'pi pi-fw pi-sort-amount-down', routerLink: ['/triangulaires'], routerLinkActiveOptions: SOUS_ROUTES }
                ]
            },
            {
                label: 'Méthodes directes',
                items: [
                    { label: 'Pivot de Gauss', icon: 'pi pi-fw pi-th-large', routerLink: ['/gauss'], routerLinkActiveOptions: SOUS_ROUTES },
                    { label: 'Décomposition LU', icon: 'pi pi-fw pi-clone', routerLink: ['/lu'], routerLinkActiveOptions: SOUS_ROUTES },
                    { label: 'Cholesky', icon: 'pi pi-fw pi-shield', routerLink: ['/cholesky'], routerLinkActiveOptions: SOUS_ROUTES },
                    { label: 'Décomposition QR', icon: 'pi pi-fw pi-objects-column', routerLink: ['/qr'], routerLinkActiveOptions: SOUS_ROUTES }
                ]
            },
            {
                label: 'Moindres carrés & itératives',
                items: [
                    { label: 'Moindres carrés', icon: 'pi pi-fw pi-chart-scatter', routerLink: ['/moindres-carres'], routerLinkActiveOptions: SOUS_ROUTES },
                    { label: 'Méthodes itératives', icon: 'pi pi-fw pi-sync', routerLink: ['/iteratives'], routerLinkActiveOptions: SOUS_ROUTES }
                ]
            },
            {
                label: 'Application',
                items: [{ label: 'Équation de la chaleur', icon: 'pi pi-fw pi-sun', routerLink: ['/chaleur'], routerLinkActiveOptions: SOUS_ROUTES }]
            }
        ];
    }
}
