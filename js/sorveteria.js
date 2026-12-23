import { Pintor, TOQUE, abrirTela, faixa, iniciarCena, limitar, suave } from './nucleo.js';
import { CENTRO, vista } from './sorveteria.vista.js';
import { iniciarLoja } from './sorveteria.loja.js';
import { CALDA, FOLHA, FUNDO, PECA, VS } from './sorveteria.shaders.js';
const PASTA = '/sorveteria/', LADO = 338 / 840 * 1024, QUEDA = .13, FOLHAS = 48;
const SABORES = [
    { nome: 'manga', de: .07, apoio: 650, ganho: [1.06, .93, .62], sat: 1.35 },
    { nome: 'framboesa', de: .23, apoio: 510, ganho: [.9, .6, 1.22], sat: 1.25 },
    { nome: 'pistache', de: .39, apoio: 372, ganho: [.93, .97, .72], sat: 1.5 },
];
const secao = document.querySelector('#cena'), canvas = secao.querySelector('canvas'), topo = secao.querySelector('.topo');
const gl = abrirTela(canvas);
iniciarLoja();
if (gl)
    await montar(gl);
function queda(de, p) {
    const s = faixa(de, de + QUEDA, p), c = limitar(s / .62), q = s > .62 ? (s - .62) / .38 : 0;
    return { s, y: -(1 - c * c) * 1050, amasso: q > 0 && q < 1 ? Math.exp(-4 * q) * Math.sin(q * 13) * (1 - q) : 0, posta: c >= 1 ? 1 : 0 };
}
async function montar(gl) {
    const pintor = new Pintor(gl, VS, { fundo: FUNDO, peca: PECA, folha: FOLHA, calda: CALDA });
    const [fundo, casquinha, ...bolas] = await Promise.all(['fundo', 'casquinha', ...SABORES.map(b => b.nome)].map(n => pintor.carregar(`${PASTA}${n}.webp`)));
    const gotas = await Promise.all(SABORES.map(b => pintor.carregar(`${PASTA}vitrine/gota-${b.nome}.webp`)));
    const folhas = [];
    const desenhar = (p, t) => {
        gl.viewport(0, 0, canvas.width, canvas.height);
        const V = vista(canvas.width / canvas.height, p), quedas = SABORES.map(b => queda(b.de, p)), mar = suave(.79, .935, p);
        if (mar < 1) {
            const framboesa = suave(.27, .35, p) * (1 - suave(.43, .50, p)), pistache = suave(.43, .50, p) * (1 - suave(.58, .66, p));
            pintor.pintar('fundo', fundo, V, V, { t, tinta: framboesa > pistache ? [1.18, .42, .62] : [.86, .95, .42], kt: Math.max(framboesa, pistache) });
            const troca = folhas[0] ? faixa(.555, .562, p) : 0;
            if (troca < 1) {
                montado(V, quedas, t);
                respingo(V, p, t);
            }
            if (troca > 0) {
                let i = Math.round(faixa(.555, .87, p) * (FOLHAS - 1));
                while (!folhas[i])
                    i--;
                pintor.pintar('folha', folhas[i], [919, 73.4, 392.1, 889.7], V, { t, alfa: troca });
            }
        }
        if (mar > 0)
            pintor.pintar('calda', fundo, V, V, { t, nivel: mar, fim: suave(.9, .97, p), asp: canvas.width / canvas.height });
    };
    const montado = (V, quedas, t) => {
        const peso = quedas.reduce((a, q) => a + q.amasso, 0) * 5, cx = 252 / 406, cy = 430 / 851;
        pintor.pintar('peca', casquinha, [CENTRO - 340 * cx, 526 - 96 * cy + peso, 683 * cx, 1024 * cy], V, { t, sat: 1.05, sombra: quedas[0].posta * .5, luz: .12, fundo: 918, ganho: [1.02, .96, .86] });
        SABORES.forEach((b, i) => {
            const q = quedas[i];
            if (q.s <= 0)
                return;
            const amasso = quedas.slice(i + 1).reduce((a, c) => a + c.amasso * .5, q.amasso);
            const w = LADO * (1 + amasso * .16), h = LADO * (1 - amasso * .2), base = b.apoio + q.y + peso;
            pintor.pintar('peca', bolas[i], [CENTRO - w / 2, base - h * .845, w, h], V, { t, sat: b.sat, sombra: i < 2 ? quedas[i + 1].posta * .8 : 0, fundo: 0, luz: .3, ganho: b.ganho });
        });
    };
    const respingo = (V, p, t) => SABORES.forEach((b, i) => {
        const s = faixa(b.de + QUEDA * .6, b.de + QUEDA * .6 + .075, p);
        if (s <= 0 || s >= 1)
            return;
        for (let k = 0; k < 14; k++) {
            const [a, c, e] = [127.1, 269.5, 419.2].map(n => Math.abs(Math.sin(k * n + i * 31.7 + n) * 43758.5) % 1), lado = e > .5 ? 1 : -1;
            const w = 9 + e * e * 44, h = w * 64 / 48, x = CENTRO + lado * (120 + a * 50 + (30 + c * 420) * s), y = b.apoio - 40 - (120 + a * 760) * s + 1500 * s * s;
            pintor.pintar('peca', gotas[i], [x - w / 2, y - h / 2, w, h], V, { t, sat: 1.1, sombra: 0, fundo: 918, luz: .3, ganho: [1.12, 1.08, .95] });
        }
    });
    const cena = iniciarCena(secao, canvas, desenhar, p => { topo.style.color = p > .885 ? 'var(--creme)' : ''; });
    const botao = document.querySelector('#repetir');
    botao.addEventListener('click', e => {
        e.preventDefault();
        cena.irAoInicio();
        secao.querySelector('.t .botao').focus({ preventScroll: true });
    });
    await carregarFolhas(pintor, folhas, cena);
}
async function carregarFolhas(pintor, folhas, cena) {
    const k = innerWidth < 700 ? .75 : 1, pasta = TOQUE ? 'derrete-p' : 'derrete', medida = TOQUE ? {} : { resizeWidth: 532 * k, resizeHeight: 1200 * k, resizeQuality: 'high' };
    const fila = TOQUE ? [0, 46, ...Array.from({ length: 22 }, (_, i) => i * 2 + 2)] : [0, FOLHAS - 1, ...Array.from({ length: FOLHAS - 2 }, (_, i) => i + 1)];
    if (TOQUE && scrollY < 40)
        await new Promise(r => addEventListener('scroll', r, { once: true, passive: true }));
    const baixar = async () => {
        for (let i = fila.shift(); i !== undefined; i = fila.shift()) {
            try {
                const resposta = await fetch(`${PASTA}${pasta}/${String(i).padStart(2, '0')}.webp`);
                if (!resposta.ok)
                    continue;
                const imagem = await createImageBitmap(await resposta.blob(), { premultiplyAlpha: 'premultiply', ...medida });
                folhas[i] = pintor.textura(imagem);
                imagem.close();
                canvas.dataset.folhas = String(folhas.filter(Boolean).length);
                cena.redesenhar();
            }
            catch { }
        }
    };
    await Promise.all([baixar(), baixar(), baixar(), baixar()]);
}
