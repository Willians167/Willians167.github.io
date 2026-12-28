import { abrirTela, iniciarCena } from './nucleo.js';
import { medirTela } from './construcao.camera.js';
import { abrirLoja } from './construcao.loja.js';
import { prepararLetreiros } from './construcao.letreiros.js';
import { achar } from './construcao.pagina.js';
import { iniciarBalcao } from './construcao.balcao.js';
import { iniciarDentro } from './construcao.dentro.js';
iniciarBalcao(iniciarDentro());
const secao = achar('#cena'), canvas = achar('#cena canvas'), gl = abrirTela(canvas);
if (gl) {
    const letreiros = prepararLetreiros(canvas.parentElement);
    let cena = null, tela = medirTela(16, 9), medida = '';
    const loja = await abrirLoja(gl, () => cena?.redesenhar());
    cena = iniciarCena(secao, canvas, p => {
        const largo = canvas.clientWidth, alto = canvas.clientHeight;
        if (medida !== (medida = `${largo}x${alto}`)) {
            tela = medirTela(largo, alto);
            letreiros.medir(tela, largo);
        }
        letreiros.escrever(p, loja.pintar(p, tela), tela);
    });
    document.documentElement.classList.add('com-cena');
    achar('#repetir').addEventListener('click', e => { e.preventDefault(); cena?.irAoInicio(); achar('#titulo').focus({ preventScroll: true }); });
}
