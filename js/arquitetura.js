import { iniciarEstudio } from './arquitetura.estudio.js';
import { Pintor, abrirTela, entre, faixa, iniciarCena, limitar, suave } from './nucleo.js';
import { criarDesenho, escreverHora, malha, relogio } from './arquitetura.planta.js';
import { FOLHA, FUNDO, LUZ, SOMBRA, VS } from './arquitetura.shaders.js';
const PASTA = '/arquitetura/', ARTE = [0, 0, 1536, 1024], ALTURA = 200;
const CAMERA = [
    [0, 720, 660, 2300], [.10, 720, 650, 2150], [.19, 720, 650, 2150], [.31, 800, 640, 2000], [.40, 740, 600, 1450],
    [.485, 520, 610, 900], [.53, 550, 610, 900], [.575, 990, 640, 940], [.61, 1000, 640, 960], [.66, 800, 500, 2100], [.75, 800, 510, 2000],
    [.80, 890, 330, 1050], [.835, 930, 330, 1050], [.90, 790, 500, 2200], [1, 790, 500, 2200],
];
const FOLHAS = [[0, 'Planta baixa'], [.225, 'Paredes'], [.43, 'Materiais'], [.63, 'Pavimento superior'], [.86, 'Estudo solar']];
const secao = document.querySelector('#cena'), canvas = secao.querySelector('.pintura');
const controle = secao.querySelector('#hora'), folha = secao.querySelector('#folha'), desenho = secao.querySelector('#desenho'), mostrador = secao.querySelector('#mostrador');
const gl = abrirTela(canvas);
if (gl)
    await montar(gl);
function vista(proporcao, p) {
    let i = 1;
    while (i < CAMERA.length - 1 && p > CAMERA[i][0])
        i++;
    const [a, b] = [CAMERA[i - 1], CAMERA[i]], k = suave(a[0], b[0], p), alta = proporcao < .9;
    const largura = Math.exp(entre(Math.log(a[3]), Math.log(b[3]), k)) * (alta ? .72 : Math.max(1, proporcao / 1.78)), altura = largura / proporcao;
    return [entre(a[1], b[1], k) - largura * (alta ? .5 : .61), entre(a[2], b[2], k) - altura * (alta ? .47 : .5), largura, altura];
}
async function imagem(nome) {
    const i = new Image();
    i.src = `${PASTA}${nome}.webp`;
    await i.decode();
    return i;
}
const mudar = (e, s) => { if (e.textContent !== s)
    e.textContent = s; };
async function montar(gl) {
    const pintor = new Pintor(gl, VS, { fundo: FUNDO, folha: FOLHA, sombra: SOMBRA, luz: LUZ });
    const nomes = ['casa', 'corte', 'paredes', 'topos', 'andar', 'arvore', 'luz'];
    const [imagens] = await Promise.all([Promise.all(nomes.map(imagem)), Promise.allSettled([document.fonts.load('400 12px "B612 Mono"'), document.fonts.load('700 12px "B612 Mono"')])]);
    const tx = Object.fromEntries(nomes.map((n, i) => [n, pintor.textura(imagens[i], { reduzida: true })]));
    const riscar = criarDesenho(secao.querySelector('.risco'));
    let manual = null;
    const cena = iniciarCena(secao, canvas, (p, t) => {
        gl.viewport(0, 0, canvas.width, canvas.height);
        const V = vista(canvas.width / canvas.height, p);
        if (p < .86)
            manual = null;
        const daRolagem = faixa(.90, .985, p), hora = manual ?? daRolagem, horario = escreverHora(relogio(hora));
        if (manual === null)
            controle.value = String(Math.round(daRolagem * 100));
        controle.setAttribute('aria-valuetext', horario);
        mudar(mostrador, horario);
        const n = FOLHAS.filter(([de]) => p >= de).length;
        mudar(folha, `Folha ${n}/${FOLHAS.length}`);
        mudar(desenho, FOLHAS[n - 1][1]);
        const giro = suave(.19, .31, p), sobe = suave(.30, .40, p), varre = faixa(.42, .63, p), desce = faixa(.65, .74, p), pronta = suave(.74, .765, p);
        const queda = 1 - Math.pow(1 - desce, 3), base = { t, hora, frente: varre, varre: 0, solo: 0, agua: 0, alfa: 1, nitido: .35, ...malha(giro) };
        pintor.pintar('fundo', tx.casa, V, V, base);
        if (sobe > 0 && varre < 1) {
            const R = [0, (1 - sobe) * ALTURA, 1536, 1024];
            pintor.pintar('folha', tx.paredes, R, V, { ...base, solo: 1, alfa: suave(0, .3, sobe) });
            if (sobe < 1)
                pintor.pintar('folha', tx.topos, R, V, { ...base, solo: 1, alfa: suave(0, .15, sobe) });
        }
        if (varre > 0 && pronta < 1)
            pintor.pintar('folha', tx.corte, ARTE, V, { ...base, varre: varre < 1 ? 1 : 0, agua: 1.2 });
        if (desce > 0 && pronta < 1) {
            pintor.pintar('sombra', tx.casa, ARTE, V, { ...base, forca: queda * .28 * (1 - pronta) });
            pintor.pintar('folha', tx.andar, [0, (queda - 1) * 760, 1536, 1024], V, { ...base, alfa: suave(0, .12, desce) });
            pintor.pintar('folha', tx.arvore, ARTE, V, base);
        }
        if (pronta > 0)
            pintor.pintar('folha', tx.casa, ARTE, V, { ...base, alfa: pronta, agua: 1.2 });
        if (hora > .4)
            pintor.pintar('luz', tx.luz, ARTE, V, { ...base, noite: faixa(.42, .95, hora) });
        riscar(V, { p, giro, queda, hora });
    });
    controle.addEventListener('input', () => { manual = limitar(Number(controle.value) / 100); cena.redesenhar(); });
    document.querySelector('#repetir').addEventListener('click', e => { e.preventDefault(); cena.irAoInicio(); });
}
iniciarEstudio();
