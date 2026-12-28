import { criarMinhoca } from './engenharia.minhoca.js';
const VERDES = ['#0e4429', '#006d32', '#26a641', '#39d353'], ROXO = '#a371f7';
const CHEIO = .032, PASSO = 165, COM_PRESSA = 80, NASCER = 420;
const area = document.querySelector('.vivo'), tela = area.querySelector('canvas'), g = tela.getContext('2d');
const quieto = matchMedia('(prefers-reduced-motion: reduce)');
let lado = 22, colunas = 0, linhas = 0, folga = 0, minhoca;
let forca = new Float32Array(0);
let sobre = -1, comendo = null, sujas = new Set();
const nascendo = new Map();
function montar() {
    const { width, height } = area.getBoundingClientRect(), nitidez = Math.min(devicePixelRatio || 1, 2);
    lado = width < 700 ? 18 : 22;
    const c = Math.ceil(width / lado), l = Math.ceil(height / lado);
    tela.width = Math.round(width * nitidez);
    tela.height = Math.round(height * nitidez);
    g.setTransform(nitidez, 0, 0, nitidez, 0, 0);
    folga = (width - c * lado) / 2;
    if (c !== colunas || l !== linhas) {
        colunas = c;
        linhas = l;
        minhoca = criarMinhoca(c, l);
        comendo = null;
        sobre = -1;
        nascendo.clear();
    }
    medirTextos();
    for (let falta = Math.round(c * l * CHEIO) - minhoca.commits.size; falta > 0; falta--)
        brotar(0, l);
    for (let i = 0; i < c * l; i++)
        casa(i);
    desenharMinhoca(1);
}
function medirTextos() {
    forca = new Float32Array(colunas * linhas).fill(1);
    const canto = area.getBoundingClientRect(), trecho = document.createRange();
    for (const e of area.querySelectorAll('h3,p,dt,dd,pre,.partes b,.laco>b,.recado>span')) {
        trecho.selectNodeContents(e);
        for (const r of e.matches('h3,p,dt,dd') ? trecho.getClientRects() : [e.getBoundingClientRect()]) {
            const x0 = coluna(r.left - canto.left - 5), x1 = coluna(r.right - canto.left + 5), y0 = linha(r.top - canto.top), y1 = linha(r.bottom - canto.top);
            for (let y = y0; y <= y1; y++)
                for (let x = x0; x <= x1; x++)
                    forca[y * colunas + x] = .3;
        }
    }
}
const coluna = (x) => Math.max(0, Math.min(colunas - 1, Math.floor((x - folga) / lado)));
const linha = (y) => Math.max(0, Math.min(linhas - 1, Math.floor(y / lado)));
function brotar(de, ate) {
    for (let i = 0; i < 12; i++) {
        const c = (de + Math.floor(Math.random() * (ate - de))) * colunas + Math.floor(Math.random() * colunas);
        if (forca[c] < 1 || minhoca.commits.has(c) || minhoca.corpo.includes(c))
            continue;
        minhoca.por(c, { nivel: Math.floor(Math.random() ** 1.6 * 4), seu: false });
        return c;
    }
    return -1;
}
function quadrado(x, y, tamanho, cor, alfa) {
    g.globalAlpha = alfa;
    g.fillStyle = cor;
    g.beginPath();
    g.roundRect(x - tamanho / 2, y - tamanho / 2, tamanho, tamanho, tamanho * .22);
    g.fill();
}
function casa(i, crescer = 1) {
    const x = folga + (i % colunas + .5) * lado, y = (Math.floor(i / colunas) + .5) * lado, t = lado - 5, f = forca[i], commit = minhoca.commits.get(i);
    g.clearRect(x - lado / 2, y - lado / 2, lado, lado);
    quadrado(x, y, t, '#fff', .03 * f);
    if (commit)
        quadrado(x, y, t * crescer, VERDES[commit.nivel], (commit.seu ? .95 : .5) * f);
    if (i === sobre) {
        g.globalAlpha = .75;
        g.strokeStyle = VERDES[3];
        g.lineWidth = 1.5;
        g.beginPath();
        g.roundRect(x - t / 2 + .75, y - t / 2 + .75, t - 1.5, t - 1.5, t * .22);
        g.stroke();
    }
}
function desenharMinhoca(t) {
    const { corpo, antes } = minhoca;
    if (comendo)
        quadrado(folga + (comendo.casa % colunas + .5) * lado, (Math.floor(comendo.casa / colunas) + .5) * lado, (lado - 5) * (1 - t), VERDES[comendo.nivel], .8 * forca[comendo.casa]);
    for (let i = corpo.length - 1; i >= 0; i--) {
        const a = antes[i], b = corpo[i], x = a % colunas + (b % colunas - a % colunas) * t, y = Math.floor(a / colunas) + (Math.floor(b / colunas) - Math.floor(a / colunas)) * t;
        const f = forca[a] + (forca[b] - forca[a]) * t;
        quadrado(folga + (x + .5) * lado, (y + .5) * lado, (lado - 3) * (1 - .45 * i / corpo.length), ROXO, .78 * f);
        sujas.add(a);
        sujas.add(b);
    }
}
let antes = 0, andado = 1, broto = 0, rodando = false, visivel = false;
function quadro(agora) {
    if (!rodando)
        return;
    requestAnimationFrame(quadro);
    const passou = Math.min(agora - antes, 60);
    antes = agora;
    const limpar = sujas;
    sujas = new Set();
    const r = area.getBoundingClientRect(), de = linha(-r.top), ate = linha(innerHeight - r.top) + 1, y = Math.floor(minhoca.corpo[0] / colunas);
    andado += passou / ([...minhoca.commits.values()].some(c => c.seu) || y < de || y >= ate ? COM_PRESSA : PASSO);
    if (andado >= 1) {
        andado %= 1;
        minhoca.olhar(de, ate);
        const comeu = minhoca.andar();
        comendo = comeu && { casa: comeu.casa, nivel: comeu.commit.nivel };
        if (comeu) {
            nascendo.delete(comeu.casa);
            limpar.add(comeu.casa);
        }
    }
    if ((broto -= passou) < 0 && minhoca.commits.size < colunas * linhas * CHEIO) {
        const c = brotar(de, ate);
        if (c >= 0)
            nascendo.set(c, agora);
        broto = 180 + Math.random() * 500;
    }
    for (const c of limpar)
        casa(c);
    for (const [c, inicio] of nascendo) {
        const t = Math.min(1, (agora - inicio) / NASCER);
        casa(c, 1 - (1 - t) ** 3 * Math.cos(t * 7));
        if (t === 1)
            nascendo.delete(c);
    }
    desenharMinhoca(andado);
}
function ligar() {
    const deve = visivel && !quieto.matches;
    if (deve && !rodando) {
        rodando = true;
        antes = performance.now();
        requestAnimationFrame(quadro);
    }
    if (!deve)
        rodando = false;
}
const casaDe = (e) => { const r = area.getBoundingClientRect(); return linha(e.clientY - r.top) * colunas + coluna(e.clientX - r.left); };
function apontar(c) { if (c === sobre)
    return; const velha = sobre; sobre = c; if (velha >= 0)
    casa(velha); if (c >= 0)
    casa(c); }
area.addEventListener('pointermove', e => apontar(rodando && e.pointerType === 'mouse' && !e.target.closest('a') ? casaDe(e) : -1));
area.addEventListener('pointerleave', () => apontar(-1));
area.addEventListener('click', e => {
    if (!rodando || e.target.closest('a') || !getSelection()?.isCollapsed)
        return;
    const c = minhoca.por(casaDe(e), { nivel: 3, seu: true });
    if (c >= 0)
        nascendo.set(c, performance.now());
});
new ResizeObserver(montar).observe(area);
new IntersectionObserver(([e]) => { visivel = e.isIntersecting; ligar(); }).observe(area);
quieto.addEventListener('change', ligar);
document.fonts.ready.then(montar);
