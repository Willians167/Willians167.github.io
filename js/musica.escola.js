import { limitar } from './nucleo.js';
import { abrirSala, entreVistas, recorte } from './musica.sala.js';
import { ligarSom, tocar } from './musica.som.js';
const DIAS = ['segunda', 'terça', 'quarta', 'quinta', 'sexta'], HORAS = [14, 15, 16, 17, 18, 19];
const NOMES = { violao: 'Violão', baixo: 'Baixo', teclado: 'Teclado', cajon: 'Cajón', voz: 'Voz' };
const PROFESSORES = [
    { nome: 'Davi', ensina: ['violao', 'baixo'], dias: [0, 2, 4] }, { nome: 'Nara', ensina: ['teclado', 'voz'], dias: [1, 2, 3] }, { nome: 'Téo', ensina: ['cajon'], dias: [0, 3, 4] },
];
const SALAS = { violao: ['Sala 2', 'Sala 1', 'Estúdio'], baixo: ['Estúdio'], teclado: ['Sala 1', 'Estúdio'], cajon: ['Estúdio', 'Sala 2'], voz: ['Sala 1', 'Sala 2'] };
const professor = (i) => PROFESSORES.find(p => p.ensina.includes(i));
const TECLAS = {
    violao: [[40, 'Mi', '6ª corda'], [45, 'Lá', '5ª'], [50, 'Ré', '4ª'], [55, 'Sol', '3ª'], [59, 'Si', '2ª'], [64, 'Mi', '1ª']].map(([m, nome, extra]) => ({ nome: String(nome), midi: [Number(m)], extra: String(extra) })).concat({ nome: 'Sol maior', midi: [43, 47, 50, 55, 59, 67], extra: 'as seis juntas' }),
    baixo: [[28, 'Mi', '4ª corda'], [33, 'Lá', '3ª'], [38, 'Ré', '2ª'], [43, 'Sol', '1ª']].map(([m, nome, extra]) => ({ nome: String(nome), midi: [Number(m)], extra: String(extra) })),
    teclado: [[67, 'Sol', 'dedo 1'], [69, 'Lá', '2'], [71, 'Si', '3'], [72, 'Dó', '4'], [74, 'Ré', '5']].map(([m, nome, extra]) => ({ nome: String(nome), midi: [Number(m)], extra: String(extra) })),
    cajon: [{ nome: 'Grave', midi: [40], extra: 'palma no meio' }, { nome: 'Agudo', midi: [60], extra: 'dedos na borda' }],
    voz: [[67, 'Sol'], [69, 'Lá'], [71, 'Si'], [72, 'Dó'], [74, 'Ré']].map(([m, nome]) => ({ nome: String(nome), midi: [Number(m)], extra: 'cante' })),
};
const FRASE = [71, 71, 72, 74, 74, 72, 71, 69, 67, 67, 69, 71, 71, 69, 69];
const DICAS = {
    violao: 'Passe o dedo ou o mouse pelas cordas na foto.', baixo: 'Passe o dedo ou o mouse pelas cordas na foto.', teclado: 'Toque as notas marcadas: é a música da abertura, em cinco dedos.',
    cajon: 'Bata no meio da frente para o grave e perto do tampo para o agudo.', voz: 'Ouça cada nota marcada e cante junto.',
};
const CORDAS = { violao: [167, 451, 235, 624, 44], baixo: [459, 418, 471, 610, 34] };
function orientar(i, idade, toca, tem) {
    if (idade < 5)
        return { nao: true, texto: 'Até os 4 anos a aula é em roda, com a família, e não entra nesta agenda. Volte a partir dos 5.' };
    const f = [], casa = (o) => { f.push(tem ? 'Pode trazer o seu.' : o); };
    if (i === 'violao') {
        f.push(idade < 8 ? 'Nesta idade, o violão certo é o meio (1/2).' : idade < 12 ? 'Nesta idade, o violão certo é o três quartos (3/4).' : 'Violão de tamanho normal, com cordas de náilon para começar.');
        casa('A escola empresta um na aula.');
    }
    if (i === 'baixo') {
        if (idade < 10)
            return { nao: true, texto: 'O braço do baixo é longo demais antes dos 10 anos. Comece pelo violão: as quatro cordas graves têm as mesmas notas.' };
        f.push(idade < 14 ? 'Peça o baixo de escala curta, que cabe no braço.' : 'Baixo de quatro cordas, com amplificador na sala.');
        casa('A escola empresta um na aula.');
    }
    if (i === 'teclado') {
        f.push('Na escola são 88 teclas com peso.');
        f.push(tem ? 'O seu fica em casa, para o estudo.' : 'Para estudar em casa, 61 teclas bastam no primeiro ano.');
    }
    if (i === 'cajon') {
        f.push(idade < 9 ? 'Há um cajón infantil, para os pés alcançarem o chão.' : 'A aula é no estúdio, onde o som não vaza.');
        casa('A escola empresta um na aula.');
    }
    if (i === 'voz') {
        if (idade < 8)
            return { nao: true, texto: 'Antes dos 8 anos a voz trabalha em coro, não em aula individual. Teclado é um bom começo.' };
        f.push(idade > 11 && idade < 16 ? 'Na mudança de voz, o tom das músicas acompanha você.' : 'Traga água e uma música de que você gosta.');
    }
    f.push(`A aula dura ${idade < 8 ? 30 : 50} minutos.`, toca ? 'Mostre ao professor algo que já toca.' : 'Não precisa saber nada antes.');
    return { texto: f.join(' ') };
}
const achar = (s) => document.querySelector(s);
const marcado = (nome) => achar(`input[name=${nome}]:checked`).value;
function criar(tag, texto = '', classe = '') {
    const e = document.createElement(tag);
    e.textContent = texto;
    if (classe)
        e.className = classe;
    return e;
}
function botao(texto, classe, aoClicar) {
    const b = criar('button', texto, classe);
    b.type = 'button';
    b.addEventListener('click', aoClicar);
    return b;
}
export function iniciarEscola() {
    const a = (dia, hora, aluno, instr, sala) => ({ dia, hora, aluno, instr, sala, tipo: 'aula' });
    let aulas = [
        a(0, 14, 'Lia', 'violao', 'Sala 2'), a(0, 15, 'Caio', 'violao', 'Sala 2'), a(0, 16, 'Otto', 'cajon', 'Estúdio'), a(0, 17, 'Bento', 'baixo', 'Estúdio'), a(0, 17, 'Iara', 'cajon', 'Sala 2'), a(0, 18, 'Rosa', 'violao', 'Sala 2'),
        a(1, 14, 'Mel', 'teclado', 'Sala 1'), a(1, 15, 'Nuno', 'voz', 'Sala 1'), a(1, 16, 'Lia', 'teclado', 'Sala 1'), a(1, 18, 'Olga', 'voz', 'Sala 1'), a(1, 19, 'Tom', 'teclado', 'Sala 1'),
        a(2, 14, 'Gil', 'violao', 'Sala 2'), a(2, 15, 'Ana', 'teclado', 'Sala 1'), a(2, 17, 'Zeca', 'baixo', 'Estúdio'), a(2, 17, 'Cora', 'voz', 'Sala 1'), a(2, 19, 'Raul', 'violao', 'Sala 2'),
        a(3, 14, 'Ivo', 'cajon', 'Estúdio'), a(3, 15, 'Duda', 'teclado', 'Sala 1'), a(3, 17, 'Elis', 'voz', 'Sala 1'), a(3, 18, 'Beto', 'teclado', 'Estúdio'),
        a(4, 14, 'Nina', 'violao', 'Sala 2'), a(4, 16, 'Alba', 'violao', 'Sala 1'), a(4, 16, 'Davi P.', 'cajon', 'Estúdio'), a(4, 18, 'Juca', 'baixo', 'Estúdio'),
    ];
    let reposicoes = [{ aluno: 'Tom', instr: 'teclado', era: 'terça passada, 19h' }];
    let recital = [
        { musica: 'Greensleeves', quem: ['Lia'], min: 3 }, { musica: 'Para Elisa', quem: ['Lia'], min: 3 }, { musica: 'Samba Lelê', quem: ['Otto', 'Nuno'], min: 3 },
        { musica: 'Minueto em Sol', quem: ['Mel'], min: 2 }, { musica: 'Peixe Vivo', quem: ['Cora', 'Gil'], min: 3 }, { musica: 'Ode à Alegria', quem: ['todos'], min: 4 },
    ];
    let quem = 'violao', passo = 0, escolhida = null, encaixe = null;
    const vaga = (i, dia, hora) => {
        const p = professor(i), nessa = aulas.filter(x => x.dia === dia && x.hora === hora);
        if (!p.dias.includes(dia) || nessa.some(x => p.ensina.includes(x.instr)))
            return null;
        return SALAS[i].find(s => !nessa.some(x => x.sala === s)) ?? null;
    };
    const quando = (x) => `${DIAS[x.dia]}, ${x.hora}h`;
    const diaCurto = (d) => { const b = criar('b', d.slice(0, 3), 'dia'); b.append(criar('span', d.slice(3))); return b; };
    function pauta(onde, celula) {
        onde.replaceChildren(criar('span'), ...HORAS.map(h => criar('span', `${h}h`, 'hora')), ...DIAS.flatMap((d, dia) => [
            diaCurto(d), ...HORAS.map(h => { const c = criar('div', '', 'casa'), n = celula(dia, h); if (n)
                c.append(n); return c; }),
        ]));
    }
    const tela = achar('#perto'), calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let V = [0, 0, 1, 1], de = null, inicio = 0, golpe = -9999, rodando = false, pintar = null;
    const alvo = () => {
        const prop = tela.clientWidth / Math.max(1, tela.clientHeight), c = { violao: [207, 545, 330], baixo: [468, 535, 300], teclado: [1163, 480, 250], cajon: [1338, 745, 300], voz: [795, 400, 260] };
        const [x, y, h] = c[quem], minimo = { violao: 190, baixo: 130, teclado: 370, cajon: 240, voz: 120 }[quem];
        return recorte(prop, x, y, Math.max(h, minimo / prop), .5, .44);
    };
    function quadro(ms) {
        if (!pintar) {
            rodando = false;
            return;
        }
        const t = de ? Math.min(1, (ms - inicio) / (calmo ? 1 : 800)) : 1, fim = alvo(), vivo = Math.exp((golpe - ms) / 500);
        V = de && t < 1 ? entreVistas(de, fim, t * t * (3 - 2 * t)) : fim;
        if (t >= 1)
            de = null;
        pintar(V, { noite: 0, penumbra: .5, luzes: { [quem]: .75 + .35 * Math.min(1, vivo) }, tremor: calmo ? {} : { [quem]: vivo * 1.6 }, t: ms / 1000 });
        tela.dataset.parada = de ? '' : 'sim';
        if (de || vivo > .01)
            requestAnimationFrame(quadro);
        else
            rodando = false;
    }
    const animar = () => { if (!rodando) {
        rodando = true;
        requestAnimationFrame(quadro);
    } };
    function soar(midi, b) {
        ligarSom();
        midi.forEach((m, i) => tocar(quem, m, { atraso: i * .028, forca: midi.length > 1 ? .6 : 1, dura: .8 }));
        golpe = performance.now();
        animar();
        tela.dataset.nota = midi.join(' ');
        if (b) {
            b.classList.remove('soou');
            void b.offsetWidth;
            b.classList.add('soou');
        }
        if ((quem === 'teclado' || quem === 'voz') && midi[0] === FRASE[passo]) {
            passo++;
            if (passo === FRASE.length) {
                passo = 0;
                achar('#dica').textContent = quem === 'voz' ? 'Você cantou a primeira frase da Ode à Alegria.' : 'Você tocou a primeira frase da Ode à Alegria.';
            }
            guiar();
        }
    }
    function guiar() {
        const guia = quem === 'teclado' || quem === 'voz';
        for (const b of achar('#teclas').children)
            b.classList.toggle('proxima', guia && Number(b.dataset.midi) === FRASE[passo]);
    }
    function montarTeclas() {
        passo = 0;
        achar('#teclas').dataset.quem = quem;
        achar('#teclas').replaceChildren(...TECLAS[quem].map(k => {
            const b = botao(k.nome, '', () => soar(k.midi, b));
            b.append(criar('small', k.extra));
            b.dataset.midi = k.midi.join(' ');
            return b;
        }));
        achar('#dica').textContent = DICAS[quem];
        guiar();
    }
    const naFoto = (e) => { const r = tela.getBoundingClientRect(); return [V[0] + (e.clientX - r.left) / r.width * V[2], V[1] + (e.clientY - r.top) / r.height * V[3]]; };
    let ultima = -1;
    const cordaEm = (e) => {
        const c = CORDAS[quem];
        if (!c)
            return -1;
        const [x, y] = naFoto(e), dx = c[2] - c[0], dy = c[3] - c[1], n = Math.hypot(dx, dy), s = ((x - c[0]) * dx + (y - c[1]) * dy) / n / n, l = ((x - c[0]) * -dy + (y - c[1]) * dx) / n;
        const total = quem === 'violao' ? 6 : 4;
        return s < -.05 || s > 1.25 || Math.abs(l) > c[4] ? -1 : limitar(Math.floor((.5 - l / c[4] / 2) * total), 0, total - 1);
    };
    tela.addEventListener('pointermove', e => {
        if (e.pointerType === 'mouse' && !navigator.userActivation?.hasBeenActive)
            return;
        const k = cordaEm(e);
        if (k >= 0 && k !== ultima) {
            const passa = ultima < 0 ? [k] : Array.from({ length: Math.abs(k - ultima) }, (_, i) => ultima + Math.sign(k - ultima) * (i + 1));
            for (const i of passa)
                soar(TECLAS[quem][i].midi, achar('#teclas').children[i]);
        }
        ultima = k;
    });
    tela.addEventListener('pointerleave', () => { ultima = -1; });
    tela.addEventListener('pointerdown', e => {
        const k = cordaEm(e), [x, y] = naFoto(e);
        if (k >= 0) {
            ultima = k;
            soar(TECLAS[quem][k].midi, achar('#teclas').children[k]);
        }
        if (quem === 'cajon' && x > 1235 && x < 1440 && y > 638) {
            const i = y > 725 ? 0 : 1;
            soar(TECLAS.cajon[i].midi, achar('#teclas').children[i]);
        }
    });
    function desenharMarcacao() {
        const idade = limitar(Number(achar('#idade').value) || 0, 0, 99), o = orientar(quem, idade, marcado('toca') === 'sim', marcado('tem') === 'sim'), minha = aulas.find(x => x.nota === 'você');
        achar('#orientacao').textContent = o.texto;
        achar('#orientacao').classList.toggle('alerta', !!o.nao);
        achar('#titulo-marcar').textContent = `Aula experimental de ${NOMES[quem].toLowerCase()}`;
        achar('#com-quem').textContent = `Com ${professor(quem).nome}. As notas vazias são os horários vagos.`;
        achar('#escolher').hidden = !!minha || !!o.nao;
        achar('#marcada').hidden = !minha;
        if (minha)
            achar('#marcada p').textContent = `${NOMES[minha.instr]}, ${quando(minha)}, na ${minha.sala === 'Estúdio' ? 'sala do estúdio' : minha.sala.toLowerCase()}, com ${professor(minha.instr).nome}. Chegue dez minutos antes para afinar.`;
        const antes = document.querySelector('input[name=vaga]:checked')?.value;
        pauta(achar('#vagas'), (dia, hora) => {
            if (vaga(quem, dia, hora)) {
                const l = criar('label'), r = criar('input'), v = `${dia} ${hora}`;
                Object.assign(r, { type: 'radio', name: 'vaga', value: v, checked: v === antes });
                r.setAttribute('aria-label', `${DIAS[dia]}, ${hora}h`);
                l.append(r, criar('span', '', 'nota vazia'));
                return l;
            }
            return professor(quem).dias.includes(dia) ? criar('span', '', 'nota') : null;
        });
        const b = achar('#marcar'), v = document.querySelector('input[name=vaga]:checked')?.value.split(' ').map(Number);
        b.disabled = !v;
        b.textContent = v ? `Marcar ${DIAS[v[0]]}, ${v[1]}h` : 'Escolha um horário';
    }
    const abrir = (parte) => { achar(`input[name=parte][value=${parte}]`).checked = true; };
    function desenharGrade() {
        const sala = marcado('sala');
        achar('#aviso-encaixe').hidden = !encaixe;
        achar('.salas').hidden = !!encaixe;
        if (encaixe)
            achar('#aviso-encaixe p').textContent = `Horários vagos para ${encaixe.aluno}, ${NOMES[encaixe.instr].toLowerCase()} com ${professor(encaixe.instr).nome}, em qualquer sala.`;
        pauta(achar('#grade'), (dia, hora) => {
            if (encaixe) {
                const s = vaga(encaixe.instr, dia, hora);
                if (!s)
                    return null;
                const b = botao('', '', () => {
                    aulas.push({ dia, hora, aluno: encaixe.aluno, instr: encaixe.instr, sala: s, tipo: 'reposição' });
                    avisar(`${encaixe.aluno} repõe na ${quando({ dia, hora })}, ${s.toLowerCase()}.`);
                    reposicoes = reposicoes.filter(r => r !== encaixe);
                    encaixe = null;
                    escolhida = null;
                    achar(`input[name=sala][value="${s}"]`).checked = true;
                    atualizar();
                    abrir('reposicoes');
                    achar('#titulo-reposicoes').focus();
                });
                b.append(criar('span', '', 'nota vazia'), criar('small', s));
                b.setAttribute('aria-label', `${quando({ dia, hora })}, ${s}`);
                return b;
            }
            const x = aulas.find(y => y.dia === dia && y.hora === hora && y.sala === sala);
            if (!x)
                return null;
            const b = botao('', x.tipo === 'aula' ? '' : 'especial', () => { escolhida = x === escolhida ? null : x; atualizar(); achar(`#grade [data-em="${dia} ${hora}"]`).focus(); });
            b.dataset.em = `${dia} ${hora}`;
            b.setAttribute('aria-pressed', String(x === escolhida));
            b.setAttribute('aria-label', `${x.aluno}, ${NOMES[x.instr].toLowerCase()}, ${quando(x)}${x.falta ? ', faltou' : ''}`);
            b.append(criar('span', x.falta ? '×' : '', x.falta ? 'nota faltou' : 'nota'), criar('small', x.aluno));
            return b;
        });
        const d = achar('#detalhe'), x = escolhida;
        d.hidden = !x || !!encaixe;
        if (!x)
            return;
        const p = professor(x.instr), acoes = criar('div', '', 'acoes');
        d.replaceChildren(criar('h3', x.aluno), criar('p', `${NOMES[x.instr]} com ${p.nome}, ${quando(x)}, ${x.sala.toLowerCase()}. ${x.falta ? 'Faltou sem avisar: conta como aula dada.' : x.tipo === 'aula' ? 'Aula da semana.' : x.tipo === 'reposição' ? 'É reposição.' : `Aula experimental${x.nota === 'você' ? ', pedida nesta página' : ''}.`}`), acoes);
        if (x.falta)
            return;
        const tirar = (y) => { aulas = aulas.filter(z => z !== y); reposicoes.push({ aluno: y.aluno, instr: y.instr, era: quando(y) }); };
        const fim = (t) => { escolhida = null; avisar(t); atualizar(); abrir('reposicoes'); achar('#titulo-reposicoes').focus(); };
        if (x.tipo === 'experimental')
            acoes.append(botao('Virou aluno', 'cheio', () => { x.tipo = 'aula'; avisar(`${x.aluno} fica com o horário toda ${DIAS[x.dia]}.`); atualizar(); }), botao('Não vai seguir', 'simples', () => { aulas = aulas.filter(z => z !== x); fim('Horário liberado para outra pessoa.'); }));
        else
            acoes.append(botao('Avisou que falta', 'cheio', () => { tirar(x); fim(`O horário de ${x.aluno} voltou para a agenda, e a reposição está na lista.`); }), botao('Faltou sem avisar', 'simples', () => { x.falta = true; avisar('Aula dada. Sem aviso na véspera, não gera reposição.'); atualizar(); }));
        acoes.append(botao(`${p.nome} não vem na ${DIAS[x.dia]}`, 'simples', () => {
            const dele = aulas.filter(y => y.dia === x.dia && p.ensina.includes(y.instr) && !y.falta);
            dele.forEach(tirar);
            fim(`${dele.length === 1 ? 'Uma aula foi' : `${dele.length} aulas foram`} para reposição. Avise ${dele.map(y => y.aluno).join(', ')}.`);
        }));
    }
    function desenharListas() {
        achar('#reposicoes').replaceChildren(...reposicoes.map(r => {
            const li = criar('li'), t = criar('p'), vagas = DIAS.reduce((s, _, d) => s + HORAS.filter(h => vaga(r.instr, d, h)).length, 0);
            t.append(criar('b', r.aluno), `, ${NOMES[r.instr].toLowerCase()}. Era ${r.era}.`);
            const b = botao(vagas ? 'Encaixar' : 'Sem horário nesta semana', 'simples', () => { encaixe = r; atualizar(); abrir('aulas'); achar('#grade').scrollIntoView({ block: 'center' }); achar('#cancelar').focus({ preventScroll: true }); });
            b.disabled = !vagas;
            li.append(t, b);
            return li;
        }));
        achar('#sem-reposicao').hidden = reposicoes.length > 0;
        const seguida = (i) => i > 0 && recital[i].quem.find(q => recital[i - 1].quem.includes(q));
        achar('#recital').replaceChildren(...recital.map((n, i) => {
            const li = criar('li'), t = criar('p'), s = seguida(i), m = criar('div', '', 'mover');
            t.append(criar('b', n.musica), criar('span', `${n.quem.join(' e ')}, ${n.min} min`));
            if (s)
                t.append(criar('em', `${s} acabou de tocar. Ponha outro número antes.`));
            for (const [d, sinal, nome] of [[-1, '↑', 'Subir'], [1, '↓', 'Descer']]) {
                const b = botao(sinal, '', () => { [recital[i], recital[i + d]] = [recital[i + d], recital[i]]; desenharListas(); (achar(`#recital li:nth-child(${i + d + 1}) button:${d < 0 ? 'first' : 'last'}-child:enabled`) ?? achar(`#recital li:nth-child(${i + d + 1}) button:enabled`)).focus(); });
                b.setAttribute('aria-label', `${nome} ${n.musica}`);
                b.disabled = !recital[i + d];
                m.append(b);
            }
            li.append(t, m);
            return li;
        }));
        const total = recital.reduce((s, n) => s + n.min, 0) + recital.length - 1, ruim = recital.some((_, i) => seguida(i));
        achar('#duracao').textContent = `${total} minutos, com um minuto de troca entre os números. ${ruim ? 'Falta acertar a ordem.' : 'Ordem pronta para o cartaz.'}`;
    }
    const avisar = (t) => { achar('#aviso').textContent = t; };
    function atualizar() { desenharMarcacao(); desenharGrade(); desenharListas(); }
    for (const r of document.querySelectorAll('input[name=instrumento]'))
        r.addEventListener('change', () => {
            quem = r.value;
            de = [...V];
            inicio = performance.now();
            golpe = -9999;
            ultima = -1;
            r.closest('label')?.scrollIntoView({ block: 'nearest', inline: 'center' });
            montarTeclas();
            desenharMarcacao();
            animar();
        });
    achar('#ficha').addEventListener('change', desenharMarcacao);
    achar('#vagas').addEventListener('change', e => { const v = e.target.value; desenharMarcacao(); achar(`#vagas input[value="${v}"]`).focus(); });
    achar('#marcar').addEventListener('click', () => {
        const [dia, hora] = document.querySelector('input[name=vaga]:checked').value.split(' ').map(Number), s = vaga(quem, dia, hora);
        if (!s)
            return;
        aulas.push({ dia, hora, aluno: 'Você', instr: quem, sala: s, tipo: 'experimental', nota: 'você' });
        achar(`input[name=sala][value="${s}"]`).checked = true;
        atualizar();
        achar('#marcada h3').focus();
    });
    achar('#desmarcar').addEventListener('click', () => { aulas = aulas.filter(x => x.nota !== 'você'); if (escolhida?.nota === 'você')
        escolhida = null; atualizar(); achar('#titulo-marcar').focus(); });
    for (const r of document.querySelectorAll('input[name=sala]'))
        r.addEventListener('change', () => { escolhida = null; desenharGrade(); });
    achar('#cancelar').addEventListener('click', () => { encaixe = null; atualizar(); abrir('reposicoes'); achar('#titulo-reposicoes').focus(); });
    montarTeclas();
    atualizar();
    new IntersectionObserver((e, o) => {
        if (!e[e.length - 1].isIntersecting)
            return;
        o.disconnect();
        const gl = tela.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: true });
        if (!gl) {
            achar('#experimentar').classList.add('sem-foto');
            return;
        }
        void abrirSala(gl, false).then(f => {
            pintar = f;
            new ResizeObserver(() => { const d = Math.min(devicePixelRatio || 1, 2); tela.width = Math.round(tela.clientWidth * d); tela.height = Math.round(tela.clientHeight * d); animar(); }).observe(tela);
        });
    }, { rootMargin: '100% 0px' }).observe(tela);
}
