import { abrirTela, faixa, iniciarCena, suave } from './nucleo.js';
import { iniciarEscola } from './musica.escola.js';
import { BATIDAS, ENTRADA, TEMPOS, desenharPartitura } from './musica.partitura.js';
import { ORDEM, abrirSala, entreVistas, recorte } from './musica.sala.js';
import { ligarSom, tocar } from './musica.som.js';
const secao = document.querySelector('#cena'), canvas = secao.querySelector('canvas'), botao = document.querySelector('#som');
const COMECO = .07, FIM = .93;
const tempoDe = (p) => p < COMECO ? (p / COMECO - 1) * 2 : p > FIM ? TEMPOS + faixa(FIM, 1, p) * 2 : faixa(COMECO, FIM, p) * TEMPOS;
const TODA = [768, 470, 864, .5, .5], EM_PE = [795, 470, 864, .5, .5];
const PARADAS = [
    [-9, -.8, TODA, EM_PE], [3, 13, [215, 525, 440, .32, .42], [205, 520, 500, .5, .5]], [18, 29, [468, 520, 420, .36, .42], [466, 520, 480, .5, .5]],
    [33.5, 38.5, [1165, 480, 440, .6, .42], [1160, 500, 800, .5, .5]], [41.5, 46, [1338, 745, 470, .68, .5], [1330, 730, 560, .5, .62]], [49.5, 54, [795, 430, 470, .66, .45], [795, 440, 560, .5, .5]], [61, 99, TODA, EM_PE],
];
function camera(tempo, prop) {
    const ver = (i) => recorte(prop, ...PARADAS[i][prop > 1 ? 2 : 3]);
    let i = 0;
    while (i < PARADAS.length - 1 && tempo > PARADAS[i][1])
        i++;
    return i === 0 || tempo >= PARADAS[i][0] ? ver(i) : entreVistas(ver(i - 1), ver(i), suave(PARADAS[i - 1][1], PARADAS[i][0], tempo));
}
iniciarEscola();
const mostrarPartitura = desenharPartitura(document.querySelector('#partitura'));
mostrarPartitura(tempoDe(0));
const golpe = {};
let comSom = false, antes = -9;
botao.addEventListener('click', () => {
    comSom = !comSom;
    if (comSom) {
        ligarSom();
        tocar('violao', 59, { forca: .8 });
    }
    botao.setAttribute('aria-pressed', String(comSom));
    botao.textContent = comSom ? 'Desligar o som' : 'Ligar o som';
});
function reger(p) {
    const tempo = tempoDe(p), anda = tempo - antes;
    mostrarPartitura(tempo);
    if (anda > 0 && anda < 3)
        for (const b of BATIDAS)
            if (b.em > antes && b.em <= tempo || (b.em === 0 && antes < 0 && tempo >= 0)) {
                golpe[b.quem] = performance.now();
                canvas.dataset.nota = String(b.midi);
                if (comSom)
                    tocar(b.quem, b.midi, { forca: b.forca, dura: b.dura * .5 });
            }
    antes = tempo;
}
const gl = abrirTela(canvas);
if (gl) {
    const pintar = await abrirSala(gl), calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cena = iniciarCena(secao, canvas, (p, t) => {
        const tempo = tempoDe(p), agora = performance.now();
        const vivo = (n) => calmo || golpe[n] === undefined ? 0 : Math.exp((golpe[n] - agora) / 420);
        const luzes = Object.fromEntries(ORDEM.map(n => [n, suave(ENTRADA[n] - 1.5, ENTRADA[n] + 1, tempo) * (.62 + .3 * vivo(n)) * (n === 'voz' ? .5 : 1)]));
        pintar(camera(tempo, canvas.width / canvas.height), { noite: suave(26, 58, tempo), penumbra: suave(-1.5, 3, tempo) * .6, luzes, tremor: { violao: vivo('violao') * 1.5, baixo: vivo('baixo') * 1.7 }, t });
    }, reger);
    document.querySelector('#repetir')?.addEventListener('click', e => { e.preventDefault(); cena.irAoInicio(); document.querySelector('#titulo')?.focus({ preventScroll: true }); });
}
