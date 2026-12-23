const A = [[71, 1], [71, 1], [72, 1], [74, 1], [74, 1], [72, 1], [71, 1], [69, 1], [67, 1], [67, 1], [69, 1], [71, 1]];
const MEIA = [[71, 1.5], [69, .5], [69, 2]], FIM = [[69, 1.5], [67, .5], [67, 2]];
const B = [[69, 1], [69, 1], [71, 1], [67, 1], [69, 1], [71, .5], [72, .5], [71, 1], [67, 1], [69, 1], [71, .5], [72, .5], [71, 1], [69, 1], [67, 1], [69, 1], [62, 2]];
let em = 0;
export const MELODIA = [...A, ...MEIA, ...A, ...FIM, ...B, ...A, ...FIM].map(([midi, dura]) => { const n = { em, dura, midi }; em += dura; return n; });
export const TEMPOS = em;
const PARTE = [['G', 4], ['D', 4], ['G', 4]];
const CIFRAS = [...PARTE, ['G', 2], ['D', 2], ...PARTE, ['D', 2], ['G', 2], ['D', 2], ['G', 2], ['D', 2], ['G', 2], ['D', 2], ['B7', 2], ['Em', 1], ['A', 1], ['D', 2], ...PARTE, ['D', 2], ['G', 2]];
const ACORDES = {
    G: { baixo: 31, notas: [55, 59, 62] }, D: { baixo: 38, notas: [54, 57, 62] }, B7: { baixo: 35, notas: [57, 59, 63] }, Em: { baixo: 28, notas: [55, 59, 64] }, A: { baixo: 33, notas: [52, 57, 61] },
};
let onde = 0;
export const HARMONIA = CIFRAS.map(([cifra, dura]) => { const c = { em: onde, dura, cifra }; onde += dura; return c; });
export const ENTRADA = { violao: 0, baixo: 16, teclado: 32, cajon: 40, voz: 48 };
export const BATIDAS = (() => {
    const b = [];
    const por = (quem, em, dura, midi, forca = 1) => { if (em >= ENTRADA[quem])
        b.push({ quem, em, dura, midi, forca }); };
    for (const n of MELODIA) {
        if (n.em < ENTRADA.voz)
            por('violao', n.em, n.dura, n.midi - 12);
        por('voz', n.em, n.dura, n.midi);
    }
    for (const c of HARMONIA) {
        const a = ACORDES[c.cifra];
        for (let t = 0; t < c.dura; t += 2) {
            por('baixo', c.em + t, 2, a.baixo);
            for (const n of a.notas)
                por('teclado', c.em + t, Math.min(2, c.dura), n, .55);
        }
        if (c.em >= ENTRADA.voz)
            for (let t = 0; t < c.dura; t += .5)
                por('violao', c.em + t, .5, a.notas[Math.round(t * 2) % a.notas.length], .55);
    }
    for (let t = 40; t < TEMPOS; t++) {
        por('cajon', t, 1, t % 2 ? 60 : 40, t % 2 ? .7 : 1);
        if (t % 4 === 2)
            por('cajon', t + .5, .5, 40, .6);
    }
    return b.sort((x, y) => x.em - y.em);
})();
const PASSO = 84, LINHA = 10, BASE = 86, MEIO = 4;
export function altura(midi) {
    const grau = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6][midi % 12];
    return grau + 7 * (Math.floor(midi / 12) - 1) - (2 + 7 * 4);
}
const x = (t) => t * PASSO, y = (midi) => BASE - altura(midi) * LINHA / 2;
export function desenharPartitura(svg) {
    const linhas = [0, 1, 2, 3, 4].map(i => `<line x1="0" x2="100%" y1="${BASE - i * LINHA}" y2="${BASE - i * LINHA}"/>`).join('');
    let notas = '', barras = '';
    for (let c = 1; c <= TEMPOS / 4; c++)
        barras += `<line x1="${x(c * 4) - 22}" x2="${x(c * 4) - 22}" y1="${BASE - 40}" y2="${BASE}"/>`;
    barras += `<rect x="${x(TEMPOS) - 17}" y="${BASE - 40}" width="4" height="40"/>`;
    MELODIA.forEach((n, i) => {
        const cx = x(n.em), cy = y(n.midi), desce = altura(n.midi) >= MEIO, s = desce ? 1 : -1, hx = cx - s * 5.7, ponta = cy + s * 34, colcheia = n.dura === .5;
        const par = colcheia && MELODIA[i + 1]?.dura === .5, segunda = colcheia && MELODIA[i - 1]?.dura === .5;
        let g = `<ellipse cx="${cx}" cy="${cy}" rx="6.6" ry="4.5" transform="rotate(-22 ${cx} ${cy})"${n.dura === 2 ? ' class="vazada"' : ''}/>`;
        const fim = par || segunda ? y(71) + 34 : ponta;
        g += `<line class="haste" x1="${hx}" x2="${hx}" y1="${cy}" y2="${fim}"/>`;
        if (par)
            g += `<line class="barra" x1="${hx - .7}" x2="${x(n.em + .5) - 5}" y1="${fim}" y2="${fim}"/>`;
        if (colcheia && !par && !segunda)
            g += `<path d="M${hx} ${fim}c1 9 11 10 7 23c0-8-3-11-7-13z"/>`;
        if (n.dura === 1.5)
            g += `<circle cx="${cx + 13}" cy="${altura(n.midi) % 2 ? cy : cy - 5}" r="2"/>`;
        notas += `<g class="figura">${g}</g>`;
    });
    const cifras = HARMONIA.filter((c, i) => c.cifra !== HARMONIA[i - 1]?.cifra).map(c => `<text x="${x(c.em) - 7}" y="24">${c.cifra}</text>`).join('');
    svg.innerHTML = `<g class="pauta">${linhas}</g><g class="anda"><g class="barras">${barras}</g>${cifras}${notas}</g><rect class="fundo" width="92" height="100%"/><g class="pauta">${linhas.replaceAll('100%', '92')}</g>
    <text class="clave" x="12" y="${BASE - 10}">\u{1D11E}</text><text class="sustenido" x="50" y="${BASE - 40}">\u266F</text><text class="formula" x="66" y="${BASE - 21}">4</text><text class="formula" x="66" y="${BASE - 1}">4</text><line class="agora" y1="30" y2="${BASE + 16}"/>`;
    const anda = svg.querySelector('.anda'), agora = svg.querySelector('.agora'), lista = [...svg.querySelectorAll('.figura')];
    let feitas = -1;
    return (tempo) => {
        const px = Math.round(Math.max(150, svg.clientWidth * .3));
        agora.setAttribute('x1', String(px));
        agora.setAttribute('x2', String(px));
        anda.setAttribute('transform', `translate(${(px - x(tempo)).toFixed(1)} 0)`);
        const n = tempo < 0 ? 0 : MELODIA.filter(m => m.em <= tempo).length;
        if (n !== feitas) {
            feitas = n;
            lista.forEach((g, i) => g.classList.toggle('tocada', i < n));
        }
    };
}
