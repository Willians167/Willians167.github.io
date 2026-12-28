import { Pintor, entre, suave } from './nucleo.js';
import { BALCAO, N6, PERTO, camera, janela } from './construcao.camera.js';
import { SHADERS, VERTICE } from './construcao.shaders.js';
const PAREDE = [0, 0, 1792, 1008], TORNEIRA = [793.8, 711.9, 186.2, 163.4], PORTAL = [434.2, 135.4, 906.4, 657.4], LONGE = [0, 0, 1792, 790];
const PAINEIS = [{ x: 459, largura: 425, anda: -416 }, { x: 884, largura: 441, anda: 420 }];
const BRANCO = [1, 1, 1];
export const gavetaAberta = (p) => suave(.425, .485, p) * (1 - suave(.56, .592, p));
export const paredeAberta = (p) => suave(.63, .715, p) * (1 - suave(.885, .938, p));
export async function abrirLoja(gl, aoChegar) {
    const pintor = new Pintor(gl, VERTICE, SHADERS), fotos = {};
    const trazer = (...nomes) => Promise.all(nomes.map(async (n) => { fotos[n] = await pintor.carregar(`/construcao/${n}.webp`); aoChegar(); }));
    const pintar = (shader, nome, onde, V, valores = {}) => { const foto = fotos[nome]; if (foto)
        pintor.pintar(shader, foto, onde, V, { forca: 1, luz: BRANCO, borda: 0, ...valores }); };
    await trazer('parede', 'papel', 'torneira');
    void new Promise(pronto => setTimeout(pronto, 250)).then(() => trazer('cima', 'perto')).then(() => trazer('gaveta', 'gaveta-aberta')).then(() => trazer('portal', 'corredor')).then(() => trazer('pacote', 'fita', 'parede-longe'));
    function correr(c, aberta) {
        const solta = suave(0, .16, aberta), corre = suave(.1, 1, aberta), z = 1 - .02 * solta, V = janela(c, z), V1 = janela(c);
        for (const { x, largura, anda } of PAINEIS) {
            const onde = [x + anda * corre, 152, largura, 625];
            pintar('sombra', 'parede', [onde[0] - 26, 130, largura + 52, 700], V1, { forca: .62 * solta, redonda: -.05 });
            pintar('painel', 'parede', onde, V, { parte: [x / 1792, largura / 1792, 1 - .06 * solta] });
            if (solta > 0)
                pintar('cor', 'parede', anda < 0 ? [onde[0] + largura, 152, 7 * solta, 625] : [onde[0], 152, -7 * solta, 625], V, { luz: [.42, .13, .04] });
        }
    }
    return {
        pintar(p, tela) {
            const c = camera(p, tela), V = janela(c), mira = [c.miraX - c.lenteX / 2, c.miraY - c.lenteY / 2, c.lenteX, c.lenteY], olho = [c.x, c.y, c.avanco];
            const deCima = suave(.108, .121, p) * (1 - suave(.306, .319, p)), abre = gavetaAberta(p), aberta = paredeAberta(p), longe = suave(.94, .968, p);
            gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
            gl.clearColor(.1, .05, .03, 1);
            gl.clear(gl.COLOR_BUFFER_BIT);
            if (deCima < 1) {
                const naLoja = c.avanco < .97;
                if (naLoja)
                    pintar('foto', 'parede', PAREDE, V);
                if (aberta > 0)
                    pintar('corredor', 'corredor', mira, mira, { olho });
                if (naLoja) {
                    if (aberta > 0) {
                        pintar('portal', 'portal', PORTAL, V);
                        correr(c, aberta);
                    }
                    if (longe > 0)
                        pintar('foto', 'parede-longe', LONGE, V, { forca: longe });
                    perto(V, tela, abre);
                }
                objetos(c, mira, olho, p, tela);
            }
            if (deCima > 0) {
                const D = janela(c, BALCAO.peca);
                pintar('cima', 'cima', D, D, { forca: deCima });
            }
            return c;
        },
    };
    function perto(V, tela, abre) {
        const chega = 1 - suave(700, 860, V[2] * (tela.emPe ? 2.2 : 1)), colado = tela.estreita ? 0 : 1 - suave(440, 560, V[2]);
        if (V[0] > PERTO[0] + PERTO[2] || V[0] + V[2] < PERTO[0] || chega <= 0)
            return;
        if (colado < 1)
            pintar('foto', 'perto', PERTO, V, { forca: chega, borda: .06 });
        const { origem: [x, y], por, largura, altura } = N6, inteira = [x, y, largura * por, altura * por], G = [(V[0] - x) / por, (V[1] - y) / por, V[2] / por, V[3] / por];
        if (colado > 0)
            pintar('foto', 'gaveta', inteira, V, { forca: colado, borda: .09 * suave(396, 450, V[2]) });
        if (abre <= 0)
            return;
        const forca = Math.max(chega, colado), q = (1 / (1 - abre * .2212) - 1) / .284;
        pintar('gaveta', 'gaveta-aberta', [360, 200, 840, 640], G, { abre, forca });
        const e = entre(484, 434, q), topo = entre(243, 548, q);
        pintar('fechada', 'gaveta', [e, topo, entre(1026, 1130, q) - e, entre(477, 768, q) - topo], G, { forca: forca * (1 - suave(.1, .6, q)) });
    }
    function objetos(c, mira, olho, p, tela) {
        if (c.avanco < .98)
            pintar('balcao', 'parede', mira, mira, { olho });
        if (c.avanco < BALCAO.frente - .03)
            pintar('frente', 'parede', [-400, 965, 2592, 900], janela(c, BALCAO.frente));
        if (c.avanco > BALCAO.peca - .1 || (p > .5 && p < .8))
            return;
        const V = janela(c, BALCAO.peca);
        if (p < .5) {
            pintar('papel', 'papel', mira, mira, { olho });
            return pintar('foto', 'torneira', TORNEIRA, V);
        }
        const [pacote, fita] = tela.emPe ? [[690, 706, 420, 129.4], [938, 798, 176, 84.9]] : [[403.7, 656, 628.8, 193.7], [1096.7, 738.8, 263.7, 127.2]];
        const chao = [[pacote[0] - 10, pacote[1] + pacote[3] * .78, pacote[2] * .98, pacote[3] * .34], [fita[0] - 12, fita[1] + fita[3] * .58, fita[2] * .74, fita[3] * .4], [fita[0] + fita[2] * .46, fita[1] + fita[3] * .74, fita[2] * .6, fita[3] * .34]];
        for (const onde of chao)
            pintar('sombra', 'parede', onde, V, { forca: .8, redonda: 1 });
        pintar('foto', 'pacote', pacote, V);
        pintar('foto', 'fita', fita, V);
    }
}
