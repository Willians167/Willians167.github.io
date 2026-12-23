import { TOQUE, abrirTela, entre, iniciarCena, suave } from './nucleo.js';
import { abrirLoja } from './construcao.camera.js';
import { iniciarAtendimento } from './construcao.loja.js';
const secao = document.querySelector('#cena'), canvas = secao.querySelector('canvas');
iniciarAtendimento();
const gl = abrirTela(canvas);
if (gl) {
    const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const letras = [...secao.querySelectorAll('.letreiro')].map(e => ({ e, x: Number(e.dataset.x), xPe: Number(e.dataset.xPe), h: Number(e.dataset.h), de: Number(e.dataset.entra), ate: Number(e.dataset.sai) }));
    const barra = secao.querySelector('.topo');
    let alvo = 0, olhar = 0;
    if (!calmo && matchMedia('(hover: hover)').matches)
        secao.addEventListener('pointermove', e => { alvo = (e.clientX / innerWidth - .5) * 26; });
    const pintar = await abrirLoja(gl);
    const cena = iniciarCena(secao, canvas, p => {
        olhar = entre(olhar, alvo, .06);
        const largo = canvas.clientWidth, alto = canvas.clientHeight, V = pintar(p, largo / alto, olhar), k = alto / V[3];
        const desce = TOQUE || largo < alto ? Math.max(0, barra.offsetHeight + 12 - alto * 70 / 864) : 0;
        for (const { e, x, xPe, h, de, ate } of letras) {
            const v = suave(de, de + .025, p) * (1 - suave(ate - .02, ate, p));
            e.style.visibility = v < .01 ? 'hidden' : 'visible';
            if (v < .01)
                continue;
            e.style.opacity = String(v);
            e.style.transform = `translate(${(((largo < alto ? xPe : x) - V[0]) * k).toFixed(2)}px,${((70 - V[1]) * k + desce).toFixed(2)}px) scale(${(k / (alto / h)).toFixed(4)})`;
        }
    });
    document.documentElement.classList.add('com-cena');
    document.querySelector('#repetir')?.addEventListener('click', e => { e.preventDefault(); cena.irAoInicio(); document.querySelector('#titulo')?.focus({ preventScroll: true }); });
}
