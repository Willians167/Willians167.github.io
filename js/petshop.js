import { Pintor, abrirTela, entre, faixa, iniciarCena, suave } from './nucleo.js';
import { iniciarLoja } from './petshop.loja.js';
import { LOJA, VS_LOJA, enderecoLoja, mirar, percorrer } from './petshop.camera.js';
import { BOLHA, FOTO, VS } from './petshop.shaders.js';
const PASTA = '/petshop/', FOTOS = ['sujo', 'banho', 'molhado', 'sacode-e', 'sacode-d', 'pronto'];
const ROSTO = [858, 330], PALPEBRAS = [520, 90, 680, 520], BOLHAS = 26;
const BANHO = .47, PARADAS = [
    { chega: 0, sai: .03, vista: mirar(768, 432, .88) }, { chega: .115, sai: .185, vista: mirar(1390, 375, .3) },
    { chega: .255, sai: .315, vista: mirar(300, 385, .36) }, { chega: .365, sai: .42, vista: mirar(255, 600, innerHeight > innerWidth ? .27 : .19) }, { chega: .468, sai: 1, vista: innerHeight > innerWidth ? mirar(262, 610, .13) : mirar(806, 600, .03) },
];
const OLHOS = { sujo: [[768, 301], [941, 297]], pronto: [[768, 293], [941, 290]] };
const secao = document.querySelector('#cena'), canvas = secao.querySelector('canvas');
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
iniciarLoja();
const gl = abrirTela(canvas);
if (gl)
    await montar(gl);
function vista(proporcao, p) {
    const perto = 1 + .05 * suave(.03, .16, p) * (1 - suave(.2, .3, p)) + .05 * suave(.86, .97, p);
    let w, h, x, y;
    if (proporcao < .9) {
        w = Math.max(900, 1500 * proporcao);
        h = w / proporcao;
        x = ROSTO[0] - w / 2;
        y = 1200 - h;
    }
    else {
        h = Math.max(1230, 1760 / proporcao);
        w = h * proporcao;
        x = 864 - w * entre(.55, .645, faixa(1.2, 1.7, proporcao));
        y = 1190 - h;
    }
    const [fx, fy] = [ROSTO[0], ROSTO[1] + 130];
    return [fx - (fx - x) / perto, fy - (fy - y) / perto, w / perto, h / perto];
}
function criarOlhar() {
    let ponteiro = null;
    const cabeca = [0, 0], olhos = [0, 0];
    const anotar = (e) => { ponteiro = [e.clientX, e.clientY]; };
    addEventListener('pointermove', anotar, { passive: true });
    addEventListener('pointerdown', anotar, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => { ponteiro = null; });
    return (V) => {
        const c = canvas.getBoundingClientRect(), px = c.width / V[2];
        const rosto = [c.left + (ROSTO[0] - V[0]) * px, c.top + (ROSTO[1] - V[1]) * px];
        for (const i of [0, 1]) {
            const d = ponteiro ? (ponteiro[i] - rosto[i]) / (330 * px) : 0;
            cabeca[i] = entre(cabeca[i], Math.tanh(d * .6), .075);
            olhos[i] = entre(olhos[i], Math.tanh(d * 1.5), .22);
        }
        canvas.dataset.olhar = cabeca.map(v => v.toFixed(2)).join(' ');
        return { cabeca, olhos };
    };
}
function piscar(t) {
    if (!t)
        return 0;
    const n = Math.floor(t / 3.7), sorte = Math.abs(Math.sin(n * 91.7) * 4375.5) % 1, s = t - n * 3.7 - .4 - sorte * 2.4;
    const uma = (v) => suave(0, .07, v) * (1 - suave(.11, .22, v));
    return Math.max(uma(s), sorte > .7 ? uma(s - .3) : 0);
}
async function montar(gl) {
    const pintor = new Pintor(gl, VS, { foto: FOTO, bolha: BOLHA }), fim = innerWidth < 700 && devicePixelRatio < 2.5 ? '-p' : '';
    const nomes = [...FOTOS.map(n => n + fim), 'sujo-olhos', 'pronto-olhos'];
    const [sujo, banho, molhado, esquerda, direita, pronto, sujoOlhos, prontoOlhos] = await Promise.all(nomes.map(n => pintor.carregar(`${PASTA}${n}.webp`)));
    const naLoja = new Pintor(gl, VS_LOJA, { loja: LOJA }), loja = await naLoja.carregar(enderecoLoja());
    const olhar = criarOlhar(), estouradas = new Map();
    let V = [0, 0, 1728, 1152], agora = 0, progresso = 0;
    const bolha = (i, p, t) => {
        const [a, b, c, d] = [12.9, 78.2, 37.7, 53.1].map(n => Math.abs(Math.sin(i * n + n) * 43758.5) % 1), s = faixa(.23 + a * .13, .40 + a * .13, p);
        const r = (13 + c * c * 52) * suave(0, .12, s), lado = b < .5 ? -1 : 1;
        return { s, r, x: 858 + lado * (120 + b * 560) + Math.sin(s * 7 + i + t * .5) * 34, y: 660 - d * 160 - s * (760 + c * 380) + Math.sin(t * .8 + i) * 8, cor: d };
    };
    const desenhar = (rolagem, t) => {
        const p = faixa(BANHO, 1, rolagem), dentro = 1 - suave(.459, .487, rolagem);
        agora = t;
        progresso = p;
        gl.viewport(0, 0, canvas.width, canvas.height);
        if (dentro < 1)
            banhar(p, t);
        if (dentro > 0) {
            const prop = canvas.width / canvas.height, v = percorrer(PARADAS, rolagem, prop);
            naLoja.pintar('loja', loja, [0, 0, 1, 1], [0, 0, 1, 1], { vista: [v.lado, v.baixo, v.abre], prop, t, alfa: dentro });
        }
    };
    const banhar = (p, t) => {
        V = vista(canvas.width / canvas.height, p);
        const { cabeca, olhos } = olhar(V);
        const lente = suave(.585, .64, p) * (1 - suave(.70, .80, p)), desce = faixa(.6, .8, p);
        const base = (o = {}) => ({ t, alfa: 1, modo: 0, k: 0, giro: 0, borrao: 0, lente, desce, palpebra: -1, olhar: [0, 0, 0], olhoE: [0, 0, 0], olhoD: [0, 0, 0], ...o });
        const atento = (quem, peso, o = {}) => {
            const [e, d] = OLHOS[quem], v = calmo ? 0 : peso;
            return base({ olhar: [cabeca[0], cabeca[1], v], olhoE: [...e, olhos[0] * 10], olhoD: [...d, olhos[1] * 8], ...o });
        };
        const foto = (tx, valores) => pintor.pintar('foto', tx, V, V, valores);
        const fechar = (tx, valores, quanto) => { if (quanto > .01)
            pintor.pintar('foto', tx, PALPEBRAS, V, { ...valores, palpebra: quanto }); };
        const espuma = faixa(.195, .35, p), enxague = faixa(.45, .555, p), secar = faixa(.725, .835, p);
        if (espuma < 1) {
            const v = atento('sujo', 1 - suave(.15, .2, p));
            foto(sujo, v);
            fechar(sujoOlhos, v, Math.max(piscar(t), suave(.165, .195, p)));
        }
        if (espuma > 0 && enxague < 1)
            foto(banho, base({ modo: espuma < 1 ? 1 : 0, k: espuma }));
        if (enxague > 0 && secar < 1)
            sacudir(p, enxague, foto, base);
        if (secar > 0) {
            const v = atento('pronto', suave(.85, .9, p), { modo: secar < 1 ? 3 : 0, k: secar });
            foto(pronto, v);
            fechar(prontoOlhos, v, Math.max(1 - suave(.845, .875, p), piscar(t)));
        }
        if (p > .22 && p < .56)
            for (let i = 0; i < BOLHAS; i++) {
                const b = bolha(i, p, t), quando = estouradas.get(i), e = quando === undefined ? 0 : (calmo ? 1 : (t - quando) / .28);
                if (b.s <= 0 || b.s >= 1) {
                    estouradas.delete(i);
                    continue;
                }
                if (e < 1)
                    pintor.pintar('bolha', sujo, [b.x - b.r, b.y - b.r, b.r * 2, b.r * 2], V, { t, cor0: b.cor, estouro: Math.max(0, e) });
            }
        else
            estouradas.clear();
    };
    const sacudir = (p, enxague, foto, base) => {
        const u = faixa(.575, .715, p), forca = suave(0, .12, u) * (1 - suave(.84, 1, u)), fase = u * Math.PI * 2 * 3.5;
        const s = Math.sin(fase) * forca, veloz = Math.abs(Math.cos(fase)) * forca, borrao = veloz * veloz * .17;
        const lado = suave(.44, .5, Math.abs(s)), comum = { borrao, modo: enxague < 1 ? 2 : 0, k: enxague };
        foto(molhado, base({ ...comum, giro: s * .22 }));
        if (lado > 0)
            foto(s < 0 ? esquerda : direita, base({ borrao, giro: (s - Math.sign(s) * .9) * .3, alfa: lado }));
    };
    const cena = iniciarCena(secao, canvas, desenhar);
    secao.addEventListener('pointerdown', e => {
        const c = canvas.getBoundingClientRect(), px = V[2] / c.width, x = V[0] + (e.clientX - c.left) * px, y = V[1] + (e.clientY - c.top) * px;
        for (let i = BOLHAS - 1; i >= 0; i--) {
            const b = bolha(i, progresso, agora);
            if (b.s <= 0 || b.s >= 1 || estouradas.has(i) || Math.hypot(b.x - x, b.y - y) > Math.max(b.r, 22 * px))
                continue;
            estouradas.set(i, agora);
            canvas.dataset.estouradas = String(estouradas.size);
            cena.redesenhar();
            break;
        }
    });
    document.querySelector('#repetir').addEventListener('click', e => { e.preventDefault(); cena.irAoInicio(); document.querySelector('#titulo').focus({ preventScroll: true }); });
    canvas.dataset.pronta = 'sim';
    cena.redesenhar();
}
