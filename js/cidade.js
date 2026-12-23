import { Pintor, abrirTela, iniciarCena, suave } from './nucleo.js';
import { CIDADE, COPA, LUZES, VS } from './cidade.shaders.js';
const secao = document.querySelector('#abertura'), canvas = secao.querySelector('canvas');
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
async function montar(gl) {
    const pintor = new Pintor(gl, VS, { cidade: CIDADE, copa: COPA, luzes: LUZES });
    const [cidade, perto, copa, luzes, luzesPerto] = await Promise.all(['cidade', 'perto', 'copa', 'luzes', 'luzes-perto'].map(n => pintor.carregar(`/inicio/${n}.webp`)));
    iniciarCena(secao, canvas, (p, t) => {
        gl.viewport(0, 0, canvas.width, canvas.height);
        const proporcao = canvas.width / canvas.height, V = vista(proporcao);
        const anda = suave(0, 1, p) * .75 + p * .25, noite = suave(.16, .52, p), comum = { t, anda, noite };
        for (const [plano, arte, luz] of [[0, cidade, luzes], [1, perto, luzesPerto]]) {
            pintor.pintar('cidade', arte, V, V, { ...comum, plano });
            if (noite > 0)
                pintor.pintar('luzes', luz, V, V, { ...comum, plano });
        }
        const z = 1 + anda * 2.6, sobe = proporcao < .9 ? [200, V[1] - 60] : [0, 0];
        const R = [778 - 778 * z + sobe[0], 590 - 590 * z + sobe[1], 1536 * z, 1024 * z];
        if (anda < .7)
            pintor.pintar('copa', copa, R, V, comum);
    });
}
