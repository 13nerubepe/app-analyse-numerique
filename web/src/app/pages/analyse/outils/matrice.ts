/** Saisie et affichage de matrices côté client (les calculs sont faits par l'API Python). */
export type Matrice = number[][];
export type Vecteur = number[];

function lireNombre(s: string): number {
  const x = Number(s.replace(/−/g, '-'));
  if (!Number.isFinite(x)) throw new Error(`« ${s} » n'est pas un nombre.`);
  return x;
}

/** Une ligne par rangée ; coefficients séparés par espaces, virgules ou points-virgules. */
export function lireMatrice(texte: string): Matrice {
  const M = texte
    .trim()
    .split(/\n+/)
    .map((l) => l.trim())
    .filter((l) => l.length)
    .map((l) => l.split(/[\s,;]+/).filter((v) => v.length).map(lireNombre));
  if (!M.length) throw new Error('La matrice est vide.');
  if (M.some((l) => l.length !== M[0].length))
    throw new Error('Toutes les lignes doivent avoir le même nombre de coefficients.');
  return M;
}

export function lireVecteur(texte: string): Vecteur {
  const v = texte.split(/[\s,;]+/).filter((s) => s.length).map(lireNombre);
  if (!v.length) throw new Error('Le vecteur est vide.');
  return v;
}

export function formater(x: number | null | undefined, chiffres = 6): string {
  if (x === null || x === undefined) return '—';
  if (!Number.isFinite(x)) return x > 0 ? '∞' : String(x);
  if (Math.abs(x) < 1e-13) return '0';
  const a = Math.abs(x);
  if (a >= 1e6 || a < 1e-4) return x.toExponential(Math.max(1, chiffres - 4)).replace('-', '−');
  return String(Number(x.toPrecision(chiffres))).replace('-', '−');
}

export function matriceVersTexte(A: Matrice): string {
  return A.map((l) => l.map((v) => String(Number(v.toPrecision(10)))).join(' ')).join('\n');
}

export function vecteurVersTexte(v: Vecteur): string {
  return v.map((x) => String(Number(x.toPrecision(10)))).join('\n');
}

/** Générateur pseudo-aléatoire reproductible (mulberry32). */
export function generateur(graine: number): () => number {
  let a = graine >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Loi normale centrée réduite (Box-Muller). */
export function gaussienne(alea: () => number): number {
  return Math.sqrt(-2 * Math.log(1 - alea())) * Math.cos(2 * Math.PI * alea());
}
