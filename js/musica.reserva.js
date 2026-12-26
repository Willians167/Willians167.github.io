import { CALMO, DIAS, achar, botao, criar, maiuscula } from './musica.pagina.js';
import { VIOLINOS, enquadrar } from './musica.camera.js';
const AULAS = {
    roda: { nome: 'Roda', foto: 'manha', hora: '9h', dias: ['sex', 'seg', 'qua'], olhar: [896, 541, 1708], emPe: [890, 560, 560], vaga: [790, 846, 'Tem lugar na roda'], recado: 'De 3 a 6 anos, com a família', primeira: 'Aula 1: tambor e xilofone', curta: '3 a 6 anos' },
    violino: { nome: 'Violino', foto: 'tarde', hora: '15h', dias: ['qui'], olhar: [1096, 336, 690], emPe: [1212, 372, 372], recado: '', primeira: '', curta: '' },
    violao: { nome: 'Violão', foto: 'tarde', hora: '16h', dias: ['ter', 'qui'], olhar: [884, 505, 1560], emPe: [894, 500, 560], vaga: [1063, 561, 'Esta está livre'], recado: 'Turma de três, uma vaga', primeira: 'Aula 1: Sol, Ré e Mi menor', curta: 'turma de três' },
    piano: { nome: 'Piano', foto: 'piano', hora: '15h', dias: ['sex', 'seg'], olhar: [938, 541, 1708], emPe: [1153, 540, 655], vaga: [1318, 634, 'Esta está livre'], recado: 'Uma cadeira só: a aula é sua', primeira: 'Aula 1: mão direita, cinco notas', curta: 'só você' },
};
const ATE = [41, 46, 51, 55, 59, 99];
const LOUSA_ABERTA = { olhar: [884, 400, 1240], emPe: [894, 500, 560] };
export function iniciarReserva(avisar) {
    const secao = achar('#cadeira'), sala = achar('.sala', secao), mundo = achar('.mundo', secao), linhas = achar('.linhas', secao), falada = achar('#na-lousa'), vaga = achar('#vaga'), painel = achar('#pedido');
    const fotos = [...mundo.querySelectorAll('[data-foto]')], violinos = [...mundo.querySelectorAll('.violino')], etiquetas = [...mundo.querySelectorAll('.tamanho')];
    const medida = achar('.medida', painel), braco = achar('#braco'), centimetros = achar('#centimetros'), dica = achar('#dica'), quero = achar('#quero'), dados = achar('.dados', painel), dias = achar('.dias', painel), nome = achar('#nome'), erro = achar('#erro-nome'), pronto = achar('#guardada');
    let aula = 'violao', dia = 'ter', guardada = null, aberto = false, escritas = '', cabe = 1000;
    const emPe = () => innerWidth <= 700;
    const tamanho = () => ATE.findIndex(ate => braco.valueAsNumber <= ate);
    const olhar = () => {
        const o = guardada && aula === 'violino' ? LOUSA_ABERTA : AULAS[aula], w = sala.clientWidth, h = sala.clientHeight;
        let [cx, cy, abre] = emPe() ? o.emPe : o.olhar;
        if (aula === 'violino' && !guardada && !emPe()) {
            const usado = painel.offsetLeft + painel.offsetWidth + 24;
            abre = Math.max(abre, 384 * w / (w - usado));
            cx = Math.min(cx, 1224 - usado / 2 * abre / w);
        }
        const aoLado = !emPe() && secao.classList.contains('com-painel') && (aula === 'roda' || aula === 'violao');
        const [x, meio, largura, altura] = enquadrar([aoLado ? cx + 130 : cx, cy, abre], w, h, 2.06), z = w / largura, v = AULAS[aula].vaga;
        const y = aula === 'violino' && !guardada ? meio : Math.max(Math.min(meio, 120), v ? v[1] + 14 - altura : 0);
        mundo.style.transform = `translate(${(-x * z).toFixed(2)}px,${(-y * z).toFixed(2)}px) scale(${z.toFixed(5)})`;
        if (v) {
            const meia = vaga.offsetWidth / 2 + 8, px = (v[0] - x) * z, certo = Math.min(w - meia, Math.max(meia, px));
            vaga.style.left = `${certo}px`;
            vaga.style.top = `${(v[1] - y) * z}px`;
            vaga.style.setProperty('--ponta', `${px - certo}px`);
        }
    };
    const caber = () => linhas.querySelectorAll('text').forEach(t => {
        const tam = Number(t.dataset.tamanho);
        t.setAttribute('font-size', String(tam));
        const largura = t.getComputedTextLength();
        if (largura > cabe)
            t.setAttribute('font-size', (tam * cabe / largura).toFixed(1));
    });
    const escrever = (textos) => {
        const nova = JSON.stringify([textos, emPe()]);
        if (nova === escritas)
            return;
        escritas = nova;
        const x = !emPe() ? 222 : aula === 'piano' ? 1250 : 655;
        cabe = 1670 - x;
        linhas.replaceChildren(...textos.map(([tam, y, texto, cor = ''], i) => {
            const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            s.setAttribute('viewBox', `0 0 1500 ${tam * 2}`);
            s.setAttribute('width', '1500');
            s.setAttribute('height', String(tam * 2));
            s.style.cssText = `left:${x - 74}px;top:${y - 72 - tam * 1.3}px;--vez:${i}`;
            t.setAttribute('x', '4');
            t.setAttribute('y', String(tam * 1.3));
            t.dataset.tamanho = String(tam);
            t.setAttribute('class', cor);
            t.textContent = texto;
            s.append(t);
            return s;
        }));
        caber();
        falada.textContent = textos.map(([, , t]) => t).join('. ');
    };
    const naLousa = () => {
        const a = AULAS[aula], quando = `${DIAS[dia]} às ${a.hora}`;
        if (guardada) {
            const oque = `${a.nome.toLowerCase()}${guardada.tamanho ? ` ${guardada.tamanho}` : ''}`;
            return escrever(emPe() ? [[100, 300, 'Guardada'], [82, 440, quando], [82, 580, guardada.nome, 'am'], [66, 700, 'até lá!', 'am']] : [[124, 330, 'Cadeira guardada'], [78, 500, `${guardada.nome}, ${oque}, ${quando}`], [78, 650, 'Até lá!', 'am']]);
        }
        if (aula === 'violino')
            return escrever([]);
        escrever(emPe() ? [[118, 300, a.nome], [82, 440, quando], [68, 570, a.curta], [68, 690, 'tem vaga', 'am']] : [[124, 330, `${a.nome}, ${quando}`], [74, 500, a.recado], [74, 640, a.primeira, 'am']]);
    };
    const medir = () => {
        const i = tamanho(), cm = braco.valueAsNumber, quase = i < 5 && ATE[i] - cm < 2;
        centimetros.textContent = `${cm} cm`;
        braco.style.setProperty('--ate', `${(cm - Number(braco.min)) / (Number(braco.max) - Number(braco.min)) * 100}%`);
        braco.setAttribute('aria-valuetext', `${cm} centímetros, violino ${VIOLINOS[i].nome}`);
        dica.textContent = `Do pescoço à palma. O seu é o ${VIOLINOS[i].nome}${quase ? ', mas logo vai trocar' : ''}.`;
        quero.textContent = `Guardar o ${VIOLINOS[i].nome}`;
        const escolhe = aula === 'violino' && !guardada;
        violinos.forEach((v, j) => v.classList.toggle('longe', aula === 'violino' && j !== i));
        etiquetas.forEach((e, j) => { e.classList.toggle('sim', j === i); e.classList.toggle('ver', aula === 'violino'); });
        if (escolhe)
            falada.textContent = `Violino, quinta às 15h. ${dica.textContent}`;
    };
    const pintar = () => {
        const a = AULAS[aula];
        sala.dataset.aula = aula;
        fotos.forEach(f => f.classList.toggle('sim', f.dataset.foto === a.foto));
        achar('.pauta', mundo).classList.toggle('sim', aula === 'violino' && !guardada);
        achar('.ganhou', mundo).classList.toggle('sim', aula === 'violao' && !!guardada);
        vaga.hidden = !a.vaga || !!guardada || aberto;
        if (a.vaga)
            vaga.textContent = a.vaga[2];
        painel.hidden = !!guardada || (aula !== 'violino' && !aberto);
        medida.hidden = aula !== 'violino' || aberto;
        dados.hidden = !aberto;
        pronto.hidden = !guardada;
        secao.classList.toggle('com-painel', !painel.hidden || !pronto.hidden);
        medir();
        naLousa();
        olhar();
    };
    const montarDias = () => {
        const a = AULAS[aula];
        dias.hidden = a.dias.length < 2;
        achar('.opcoes', dias).replaceChildren(...a.dias.map(d => {
            const l = criar('label'), i = criar('input');
            Object.assign(i, { type: 'radio', name: 'dia', value: d, checked: d === dia });
            i.addEventListener('change', () => { dia = d; naLousa(); });
            l.append(i, criar('span', `${maiuscula(DIAS[d])}, ${a.hora}`));
            return l;
        }));
    };
    const abrir = () => { aberto = true; montarDias(); pintar(); nome.focus({ preventScroll: true }); nome.select(); painel.scrollIntoView({ block: 'nearest', behavior: CALMO ? 'instant' : 'smooth' }); };
    const soltar = () => { guardada = null; aberto = false; avisar.soltar(); pintar(); (aula === 'violino' ? quero : vaga).focus({ preventScroll: true }); };
    secao.querySelectorAll('[name=aula]').forEach(r => r.addEventListener('change', () => {
        if (guardada)
            avisar.soltar();
        guardada = null;
        aberto = false;
        erro.textContent = '';
        aula = r.value;
        dia = AULAS[aula].dias[0];
        pintar();
    }));
    braco.addEventListener('input', medir);
    vaga.addEventListener('click', abrir);
    quero.addEventListener('click', abrir);
    nome.addEventListener('input', () => { if (nome.value.trim()) {
        erro.textContent = '';
        nome.removeAttribute('aria-invalid');
    } });
    painel.addEventListener('submit', e => {
        e.preventDefault();
        if (!aberto)
            return abrir();
        const quem = nome.value.trim().replace(/\s+/g, ' ');
        if (!quem) {
            erro.textContent = 'Escreva o nome de quem vem.';
            nome.setAttribute('aria-invalid', 'true');
            nome.focus();
            return;
        }
        guardada = { nome: maiuscula(quem), aula, dia, hora: AULAS[aula].hora, ...(aula === 'violino' ? { tamanho: VIOLINOS[tamanho()].nome } : {}) };
        achar('b', pronto).textContent = `Cadeira guardada para ${guardada.nome}`;
        avisar.guardar(guardada);
        pintar();
        pronto.focus({ preventScroll: true });
    });
    achar('.acoes', pronto).append(botao('Desfazer', 'simples', soltar));
    new ResizeObserver(() => { mundo.classList.add('parado'); olhar(); naLousa(); void mundo.offsetWidth; mundo.classList.remove('parado'); }).observe(sala);
    achar(`[name=aula][value=${aula}]`).checked = true;
    pintar();
    document.fonts.addEventListener('loadingdone', () => { caber(); olhar(); });
}
