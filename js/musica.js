import { abrirTela, iniciarCena, suave } from './nucleo.js';
import { abrirSala } from './musica.sala.js';
import { ligarSom, tocar } from './musica.som.js';
import { iniciarReserva } from './musica.reserva.js';
import { iniciarSemana } from './musica.semana.js';
iniciarReserva(iniciarSemana());
const VEZES = {
    deitada: [.3584, .3879, .4173, .4468, .5057, .5352, .5647, .5941, .6531, .6825, .712, .7415, .8004, .8299, .8593],
    emPe: [.2548, .2858, .3168, .3477, .4097, .4407, .4716, .5026, .662, .696, .73, .764, .832, .866, .9],
};
const ODE = [64, 64, 65, 67, 67, 65, 64, 62, 60, 60, 62, 64, 64, 62, 62];
const partitura = (emPe) => [
    ...VEZES[emPe ? 'emPe' : 'deitada'].map((v, i) => [.2 + .185 * v, 'piano', [ODE[i]]]),
    [.645, 'violao', [43, 47, 50, 55, 59, 67]], [.68, 'violao', [50, 57, 62, 66]], [.715, 'violao', [40, 47, 52, 55, 59, 64]],
    ...ODE.slice(0, 8).map((n, i) => [.935 + i * .0075, 'violino', [n + 12]]),
];
const secao = document.querySelector('#cena'), canvas = secao.querySelector('canvas'), gl = abrirTela(canvas);
if (gl) {
    const palco = canvas.parentElement, [marca, som, pular] = ['.marca', '#som', '.pular'].map(s => secao.querySelector(s)), emPe = () => canvas.clientWidth < canvas.clientHeight;
    let cena = null, ligado = false, antes = 0;
    const mostrar = (e, v) => { e.style.opacity = v.toFixed(3); e.style.visibility = v < .01 ? 'hidden' : 'visible'; };
    const soar = (p) => {
        if (ligado && p > antes && p - antes < .03)
            for (const [ponto, quem, notas] of partitura(emPe()))
                if (antes < ponto && p >= ponto)
                    notas.forEach((n, i) => tocar(quem, n, { dura: .5, forca: quem === 'violao' ? .6 : .9, atraso: i * .035 }));
        antes = p;
    };
    const sala = await abrirSala(gl, emPe, () => cena?.redesenhar());
    cena = iniciarCena(secao, canvas, p => {
        const { noite } = sala.pintar(p, canvas.clientWidth, canvas.clientHeight);
        palco.classList.toggle('de-noite', noite > .5);
        mostrar(marca, 1 - Math.max(suave(.1, .14, p) * (1 - suave(.44, .47, p)), suave(.75, .78, p) * (1 - suave(.95, .98, p))));
        mostrar(pular, 1 - suave(.95, .97, p));
        soar(p);
    });
    const trocarSom = (novo) => {
        if (novo)
            ligarSom();
        ligado = novo;
        som.setAttribute('aria-pressed', String(novo));
        som.textContent = novo ? 'Desligar o som' : 'Ouvir a aula';
    };
    som.addEventListener('click', () => trocarSom(!ligado));
    new IntersectionObserver(([e]) => { if (!e.isIntersecting && ligado)
        trocarSom(false); }, { rootMargin: '-2px' }).observe(secao);
    document.addEventListener('visibilitychange', () => { if (document.hidden && ligado)
        trocarSom(false); });
    document.documentElement.classList.add('com-cena');
    document.querySelector('#repetir')?.addEventListener('click', e => { e.preventDefault(); cena?.irAoInicio(); document.querySelector('#titulo').focus({ preventScroll: true }); });
}
