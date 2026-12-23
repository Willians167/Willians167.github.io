import { Pintor, abrirTela, entre, faixa, iniciarCena, suave } from './nucleo.js';
import { CIDADE, COPA, LUZES, VS } from './cidade.shaders.js';
import { CASA, CHUVA, DETALHE, GOTAS, JANELA, RUA, SALA, TELAO } from './escritorio.shaders.js';
const secao = document.querySelector('#abertura'), canvas = secao.querySelector('canvas'), letreiro = secao.querySelector('.letreiro h2');
const gl = abrirTela(canvas);
if (gl)
    await montar(gl);
function vista(proporcao) {
    if (proporcao < .9) {
        const w = Math.max(520, 1126 * proporcao), h = w / proporcao;
        return [855 - w / 2, 1024 - h, w, h];
    }
    if (proporcao >= 1.5)
        return [0, 0, 1536, 1536 / proporcao];
    const w = 1024 * proporcao;
    return [(1536 - w) * .5, 0, w, 1024];
}
const DEITADA = { arte: '', w: 1536, h: 1024, telao: [519, 262, 499, 296], ex: 638, ey: 515, dx: 877, dy: 511, letreiro: [768, 206, 700], vidro: [42, 152, 163, 545], rack: .78 };
const EM_PE = { arte: '-celular', w: 896, h: 1664, telao: [218, 446, 486, 464], ex: 323, ey: 851, dx: 558, dy: 848, letreiro: [461, 362, 650], vidro: [0, 300, 70, 760], rack: .93 };
const FIM_DA_RUA = [778, 590];
function naTela([x, y], anda) {
    const dx = x - FIM_DA_RUA[0], dy = y - FIM_DA_RUA[1], r = (dx ** 4 + dy ** 4) ** .25, k = (1 + .12 * anda) / (1 - .0026 * anda * r);
    return [FIM_DA_RUA[0] + dx * k, FIM_DA_RUA[1] + dy * k];
}
const naJanela = (x, y) => [JANELA[0] + x / 1536 * JANELA[2], JANELA[1] + y / 1024 * JANELA[3]];
const CENTRO = naJanela(752, 640), VIDRO = naJanela(907, 430);
async function montar(gl) {
    const pintor = new Pintor(gl, VS, { cidade: CIDADE, copa: COPA, luzes: LUZES, detalhe: DETALHE, sala: SALA, telao: TELAO, gotas: GOTAS, chuva: CHUVA });
    const carregar = (nomes) => Promise.all(nomes.map(n => pintor.carregar(`/inicio/${n}.webp`)));
    const [cidade, perto, copa, luzes, luzesPerto] = await carregar(['cidade', 'perto', 'copa', 'luzes', 'luzes-perto']);
    const salas = new Map(), pedidas = new Set();
    let detalhes;
    const pedir = (sala) => {
        if (pedidas.has(sala))
            return;
        pedidas.add(sala);
        void carregar([`escritorio${sala.arte}`, `telao${sala.arte}`]).then(t => { salas.set(sala, t); cena.redesenhar(); });
    };
    const cena = iniciarCena(secao, canvas, (p, t) => {
        gl.viewport(0, 0, canvas.width, canvas.height);
        const prop = canvas.width / canvas.height, sala = prop < .9 ? EM_PE : DEITADA, casa = detalhes, [arteSala, arteTelao] = salas.get(sala) ?? [];
        pedir(sala);
        const c = faixa(0, .34, p) * .7, z = casa && arteSala ? suave(.34, .7, p) : 0;
        const rua = suave(0, 1, c) * .75 + c * .25, anda = rua * (1 - suave(0, .55, z)), noite = suave(.16, .52, c), chuva = suave(.27, .36, p);
        const V0 = vista(prop), janela0 = naTela(CENTRO, rua), s0 = [(janela0[0] - V0[0]) / V0[2], (janela0[1] - V0[1]) / V0[3]], mira = suave(0, .5, z), entra = suave(.68, .94, z);
        const w = V0[2] * (Math.min(8, 9 * prop) / V0[2]) ** z, h = w / prop, alvo = naTela([entre(CENTRO[0], VIDRO[0], entra), entre(CENTRO[1], VIDRO[1], entra)], anda);
        const V = z ? [alvo[0] - entre(s0[0], .5, mira) * w, alvo[1] - entre(s0[1], .5, mira) * h, w, h] : V0;
        const comum = { t, anda, noite, chuva }, dentro = p >= .7 && z === 1;
        letreiro.style.visibility = dentro ? 'visible' : 'hidden';
        if (!dentro) {
            const comRua = casa ? suave(780, 470, h) : 0, comCasa = casa ? suave(200, 135, h) : 0, comJanela = casa ? suave(86, 62, h) : 0, abre = suave(62, 38, h), aberta = comJanela === 1;
            const deRua = { ...comum, plano: 1 };
            const cobre = ([x, y, l, a], m) => m === 1 && V[0] > x + l * .14 && V[1] > y + a * .14 && V[0] + w < x + l * .86 && V[1] + h < y + a * .86, soCasa = cobre(CASA, comCasa);
            if (!soCasa && !cobre(RUA, comRua))
                for (const [plano, arte, luz] of [[0, cidade, luzes], [1, perto, luzesPerto]]) {
                    pintor.pintar('cidade', arte, V, V, { ...comum, plano });
                    if (noite > 0)
                        pintor.pintar('luzes', luz, V, V, { ...comum, plano });
                }
            const k = 1 + rua * 2.6, sobe = prop < .9 ? [200, V0[1] - 60] : [0, 0];
            if (rua < .7)
                pintor.pintar('copa', copa, [778 - 778 * k + sobe[0], 590 - 590 * k + sobe[1], 1536 * k, 1024 * k], V, comum);
            if (casa && comRua > 0 && !soCasa)
                pintor.pintar('detalhe', casa[0], V, V, { ...deRua, etapa: 0, mistura: comRua, some: 0, luz: 0 });
            if (casa && comCasa > 0) {
                if (aberta) {
                    pintarSala(entre(prop < .9 ? .93 : .86, 1, suave(.6, 1, z)), V, abre, 0);
                    pintor.pintar('gotas', casa[2], V, V, { ...deRua, forca: suave(62, 50, h) * suave(5, 14, h) });
                }
                pintor.pintar('detalhe', casa[1], V, V, { ...deRua, etapa: 1, mistura: comCasa, some: Number(aberta), luz: 1 });
                if (comJanela > 0)
                    pintor.pintar('detalhe', casa[2], V, V, { ...deRua, etapa: 2, mistura: comJanela, some: 0, luz: Number(!aberta) });
            }
            const forca = chuva * suave(7, 34, h);
            if (forca > 0)
                pintor.pintar('chuva', cidade, V, V, { ...comum, forca, prop, densa: prop < .9 ? .62 : .5 });
            return;
        }
        pintarSala(1 + .03 * faixa(.7, .8, p), V0, 1, suave(.8, .9, p));
        function pintarSala(escala, vista, abre, perto) {
            const cheia = Math.min(sala.w, sala.h * prop), foco = prop < .9 ? .3 : .42, x = (sala.w - cheia) / 2, y = (sala.h - cheia / prop) * foco;
            const [tx, ty, tw] = sala.telao, livre = Math.min(sala.ey, sala.dy) - ty - 4, fw = Math.min(tw - 12, (livre - 6) * prop);
            const lw = cheia / escala * (fw / (cheia / escala)) ** perto, k = cheia === fw ? 0 : (cheia / escala - lw) / (cheia / escala - fw);
            const cx = entre(x + cheia / 2, tx + tw / 2, k), cy = entre(y + cheia / prop / 2, ty + 6 + fw / prop / 2, k), O = [cx - lw / 2, cy - lw / prop / 2, lw, lw / prop];
            const valores = { ...comum, plano: 1, sx: O[0] / sala.w, sy: O[1] / sala.h, sl: O[2] / sala.w, sa: O[3] / sala.h, abre, rack: sala.rack };
            if (dentro) {
                pintor.pintar('sala', arteSala, O, O, { ...valores, dentro: 1 });
                if (chuva > 0)
                    pintor.pintar('chuva', arteSala, sala.vidro, O, { ...comum, forca: .55, prop, densa: .5 });
                if (perto > 0)
                    pintor.pintar('telao', arteTelao, sala.telao, O, { ...comum, forca: suave(0, .25, perto), ex: sala.ex, ey: sala.ey, dx: sala.dx, dy: sala.dy });
                const [lx, ly, largura] = sala.letreiro, px = canvas.clientWidth / O[2];
                letreiro.style.left = `${((lx - O[0]) * px).toFixed(1)}px`;
                letreiro.style.top = `${((ly - O[1]) * px).toFixed(1)}px`;
                letreiro.style.width = `${(largura * px).toFixed(1)}px`;
                letreiro.style.fontSize = `${(largura * px * (sala === EM_PE ? .082 : .051)).toFixed(2)}px`;
            }
            else
                pintor.pintar('sala', arteSala, vista, vista, { ...valores, dentro: 0 });
        }
    });
    void carregar(['rua', 'casa', 'janela']).then(t => { detalhes = t; cena.redesenhar(); });
    for (const img of secao.querySelectorAll('.skills img'))
        img.loading = 'eager';
}
