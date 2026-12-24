import { abrirTela, faixa, iniciarCena, suave } from './nucleo.js';
import { abrirMesa } from './advocacia.mesa.js';
import { TEMPO, montarRoteiro } from './advocacia.roteiro.js';
import { iniciarAtendimento } from './advocacia.fatos.js';
import { iniciarEscritorio } from './advocacia.escritorio.js';
iniciarAtendimento();
iniciarEscritorio();
const secao = document.querySelector('#cena'), canvas = secao.querySelector('canvas'), gl = abrirTela(canvas);
if (gl) {
    const mesa = await abrirMesa(gl), palco = canvas.parentElement, [ordem, marca, pular] = ['.ordem', '.marca', '.pular'].map(s => secao.querySelector(s));
    const etiquetas = [...secao.querySelectorAll('[data-onde]')].map(e => ({ e, falta: e.classList.contains('falta'), deitado: e.dataset.onde.split(' ').map(Number), emPe: e.dataset.ondePe.split(' ').map(Number) }));
    let roteiro = montarRoteiro(canvas.clientWidth, canvas.clientHeight), livre = 0, piso = 0;
    const mostrar = (e, v, sobe = 0) => {
        e.style.visibility = v < .01 ? 'hidden' : 'visible';
        if (v >= .01) {
            e.style.opacity = v.toFixed(3);
            if (sobe)
                e.style.translate = `0 ${((1 - v) * sobe).toFixed(1)}px`;
        }
    };
    await mesa.preparar(roteiro);
    const cena = iniciarCena(secao, canvas, (p, t) => {
        const largo = canvas.clientWidth, alto = canvas.clientHeight;
        if (roteiro.emPe !== largo < alto)
            roteiro = montarRoteiro(largo, alto);
        const { cam, temMesa } = mesa.pintar(roteiro, p, t, largo, alto, livre), { emPe } = roteiro, cabeca = roteiro.cabeca(p);
        palco.classList.toggle('na-mesa', p > .12 && temMesa);
        mostrar(marca, Math.max(1 - suave(.035, .06, p), emPe ? suave(.285, .31, p) : suave(.17, .2, p)) * (emPe ? Math.max(1 - suave(.545, .565, p), suave(.875, .9, p)) : 1));
        mostrar(pular, 1 - suave(.92, .94, p));
        mostrar(ordem, emPe ? suave(.42, .46, p) * (1 - suave(.535, .56, p)) : suave(.75, .785, p) * (1 - suave(.835, .855, p)), 30);
        const saida = 1 - suave(TEMPO.fecha[0] - .025, TEMPO.fecha[0], p);
        for (const { e, falta, deitado, emPe: pe } of etiquetas) {
            const [x, y, w, h] = emPe ? pe : deitado, onde = emPe ? y : x;
            const v = !temMesa || p < TEMPO.fila[1] - .02 ? 0 : (falta ? (emPe ? suave(0, 50, piso - (y + h - cam.y) * cam.zoom - alto / 2) : suave(TEMPO.fila[1] - .015, TEMPO.fila[1] + .01, p)) : faixa(onde - 170, onde - 60, cabeca)) * saida;
            mostrar(e, v);
            if (v < .01)
                continue;
            const letra = cam.zoom < 1 && !emPe ? Math.min(1, cam.zoom * 1.28) : cam.zoom, X = (x - cam.x) * cam.zoom + largo / 2, Y = (y - cam.y) * cam.zoom + alto / 2;
            e.style.transform = `translate(${X.toFixed(2)}px,${Y.toFixed(2)}px) scale(${letra.toFixed(4)})${falta || emPe ? '' : ' translate(-50%,-100%)'}`;
            if (falta) {
                e.style.width = `${(w * cam.zoom / letra).toFixed(1)}px`;
                e.style.height = `${(h * cam.zoom / letra).toFixed(1)}px`;
            }
        }
    });
    const fim = secao.querySelector('.fim'), medir = new ResizeObserver(() => { livre = fim.offsetTop; piso = pular.offsetTop; cena.redesenhar(); });
    medir.observe(palco);
    medir.observe(fim);
    void mesa.pronta.then(() => cena.redesenhar());
    document.documentElement.classList.add('com-cena');
    document.querySelector('#repetir')?.addEventListener('click', e => { e.preventDefault(); cena.irAoInicio(); document.querySelector('#titulo')?.focus({ preventScroll: true }); });
}
