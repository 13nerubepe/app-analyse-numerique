import { Component, computed, input } from '@angular/core';
import { UIChart } from 'primeng/chart';

export interface Serie {
    nom: string;
    points: [number, number][];
    style?: 'ligne' | 'points';
}

const COULEURS = ['#8b5cf6', '#ec4899', '#0ea5e9', '#f59e0b', '#10b981', '#f97316', '#6366f1'];

// Graphique Chart.js (p-chart) : axes numériques, ordonnée linéaire ou logarithmique
@Component({
    selector: 'app-graphique',
    standalone: true,
    imports: [UIChart],
    template: `<p-chart type="scatter" [data]="donnees()" [options]="options()" [height]="hauteur()" />`
})
export class Graphique {
    series = input<Serie[]>([]);
    logY = input(false);
    titreX = input('');
    titreY = input('');
    hauteur = input('380px');

    donnees = computed(() => ({
        datasets: this.series().map((s, i) => {
            const c = COULEURS[i % COULEURS.length];
            const pts = s.points
                .filter(([x, y]) => Number.isFinite(x) && Number.isFinite(y) && (!this.logY() || y > 0))
                .map(([x, y]) => ({ x, y }));
            return s.style === 'points'
                ? { label: s.nom, data: pts, backgroundColor: c + 'b3', borderColor: '#ffffff', borderWidth: 1, pointRadius: 4, showLine: false }
                : { label: s.nom, data: pts, borderColor: c, backgroundColor: c, borderWidth: 2.5, pointRadius: 0, showLine: true, tension: 0 };
        })
    }));

    options = computed(() => {
        const css = getComputedStyle(document.documentElement);
        const texte = css.getPropertyValue('--p-text-muted-color') || '#64748b';
        const grille = css.getPropertyValue('--p-content-border-color') || '#e2e8f0';
        return {
            maintainAspectRatio: false,
            animation: false,
            plugins: {
                legend: { display: this.series().length > 1, labels: { color: texte, usePointStyle: true } },
                tooltip: { callbacks: { label: (c: { dataset: { label: string }; parsed: { x: number; y: number } }) =>
                    `${c.dataset.label} : (${+c.parsed.x.toPrecision(4)}, ${+c.parsed.y.toPrecision(4)})` } }
            },
            scales: {
                x: { type: 'linear', title: { display: !!this.titreX(), text: this.titreX(), color: texte }, ticks: { color: texte }, grid: { color: grille } },
                y: {
                    type: this.logY() ? 'logarithmic' : 'linear',
                    title: { display: !!this.titreY(), text: this.titreY(), color: texte },
                    ticks: { color: texte, ...(this.logY() ? { callback: (v: number) => { const e = Math.round(Math.log10(v)); return Math.abs(Math.log10(v) - e) < 1e-9 && e % 3 === 0 ? `1e${e}` : ''; }, autoSkip: false } : {}) },
                    grid: { color: grille }
                }
            }
        };
    });
}
