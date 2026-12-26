import { DIAS, achar, botao, criar, maiuscula } from './musica.pagina.js';
const ANTES = { '9h': '8h50', '15h': '14h50', '16h': '15h50', '19h': '18h50' };
const PIANO = [{ texto: 'Tirar as cadeiras da frente do piano' }, { texto: 'Acertar a altura do assento' }];
const TROCAS = {
    Roda: { ate: 'até a roda', tarefas: [{ texto: 'Abrir o tapete' }, { texto: 'Tambores e xilofone no meio' }, { texto: 'Encostar as cadeiras' }] },
    Adultos: { ate: 'até a turma de adultos', tarefas: [{ texto: 'Trocar os violões pequenos pelos grandes' }, { texto: 'Subir as estantes de partitura' }] },
    Piano: { ate: 'até o piano', tarefas: PIANO },
    Violão: { ate: 'até o violão', tarefas: [{ texto: 'Enrolar o tapete', feito: true }, { texto: 'Três cadeiras e apoios de pé', feito: true }, { texto: 'Afinar os violões' }] },
    Violino: { ate: 'até o violino', tarefas: [{ texto: 'Quatro estantes na altura da turma' }] },
    Recital: { ate: 'até o recital', tarefas: [{ texto: 'Cadeiras em duas fileiras' }, { texto: 'Acender o cordão de luzes' }, { texto: 'Ordem de entrada na porta' }] },
};
const DO_DIA = {
    'ter-15h': [{ texto: 'Breu e espaleiras na mesa' }, { texto: 'O 1/4 ficou pequeno para Lia', conserto: 'Lia leva o 1/2 para casa' }],
    'qui-15h': [{ texto: 'Lição de terça na estante do Nuno' }],
    'ter-16h': [{ texto: 'Violão 2 sem a corda mi', conserto: 'Corda mi trocada no violão 2' }],
};
const copiar = (t) => t.map(x => ({ ...x }));
const piano = (nota) => ({ nome: 'Piano', nota, cor: 'am', ate: TROCAS.Piano.ate, tarefas: copiar(PIANO) });
export function iniciarSemana() {
    const turmas = new Map();
    const secao = achar('#semana'), tabela = achar('table', secao), lado = achar('#troca'), vagos = [['sex', '16h'], ['ter', '19h']];
    let aberta = 'ter-16h', reposta = '', antiga = null;
    const partes = (chave) => chave.split('-');
    const casa = (chave) => achar(`[data-casa="${chave}"]`, tabela);
    const escreverCasa = (chave) => {
        const t = turmas.get(chave), td = casa(chave), [dia, hora] = partes(chave);
        if (!t) {
            td.replaceChildren();
            return;
        }
        const b = botao('', '', () => abrir(chave));
        b.append(criar('span', t.nome, 'nome'));
        if (t.nota) {
            const nota = criar('span', t.nota, `nota ${t.cor}`);
            nota.style.setProperty('--letras', String(t.nota.length));
            b.append(nota);
        }
        b.setAttribute('aria-label', `${maiuscula(DIAS[dia])}, ${hora}: ${t.nome}${t.nota ? `, ${t.nota}` : ''}`);
        b.setAttribute('aria-pressed', String(chave === aberta));
        td.replaceChildren(b);
    };
    const abrir = (chave, aviso = '') => {
        const velha = aberta;
        aberta = chave;
        if (turmas.has(velha))
            casa(velha).querySelector('button')?.setAttribute('aria-pressed', 'false');
        casa(chave).querySelector('button')?.setAttribute('aria-pressed', 'true');
        mostrarLado(aviso);
    };
    const repor = (dia, hora) => {
        const bia = turmas.get('qua-16h');
        reposta = `${dia}-${hora}`;
        turmas.set(reposta, piano('Bia repõe'));
        Object.assign(bia, { nota: `repõe ${dia}`, cor: 'am' });
        escreverCasa(reposta);
        escreverCasa('qua-16h');
        mostrarLado(`Escrito na lousa: Bia repõe ${DIAS[dia]} às ${hora}.`);
        achar('button', lado).focus({ preventScroll: true });
    };
    const desfazerReposicao = () => {
        turmas.delete(reposta);
        escreverCasa(reposta);
        reposta = '';
        Object.assign(turmas.get('qua-16h'), { nota: 'Bia faltou', cor: 'co' });
        escreverCasa('qua-16h');
        mostrarLado('Reposição apagada.');
        achar('button', lado).focus({ preventScroll: true });
    };
    const mostrarLado = (aviso = '') => {
        const t = turmas.get(aberta), [dia, hora] = partes(aberta), recado = criar('p', aviso, 'recado');
        recado.setAttribute('role', 'status');
        if (t.faltou) {
            const { quem, licao } = t.faltou, onde = criar('div', '', 'repor');
            if (reposta)
                onde.append(botao('Apagar a reposição', 'simples', desfazerReposicao));
            else
                onde.append(...vagos.map(([d, h]) => botao(`${maiuscula(DIAS[d])} às ${h}`, 'botao', () => repor(d, h))));
            lado.replaceChildren(criar('h3', reposta ? `${quem} vai repor` : `${quem} faltou`), criar('p', reposta ? `Mesma lição: ${licao}.` : `Piano, ${DIAS[dia]} às ${hora}. Repor na mesma lição: ${licao}.`), onde, recado);
            return;
        }
        const lista = criar('ul'), fim = botao('Sala pronta', 'botao', () => {
            const falta = t.tarefas.filter(x => !x.feito);
            recado.textContent = falta.length ? `Falta: ${falta.map(x => x.texto[0].toLowerCase() + x.texto.slice(1)).join('; ')}.` : 'Tudo no lugar. Pode abrir a porta.';
            recado.classList.toggle('ok', !falta.length);
        });
        for (const x of t.tarefas) {
            const li = criar('li'), b = botao('', '', () => { x.feito = !x.feito; por(); recado.textContent = ''; }), marca = criar('i'), texto = criar('span');
            marca.setAttribute('aria-hidden', 'true');
            const por = () => {
                const problema = !!x.conserto && !x.feito;
                b.className = problema ? 'problema' : x.feito ? 'feito' : '';
                b.setAttribute('aria-pressed', String(!!x.feito));
                marca.textContent = problema ? '!' : x.feito ? '✓' : '';
                texto.textContent = x.feito && x.conserto ? x.conserto : x.texto;
            };
            por();
            b.append(marca, texto);
            li.append(b);
            lista.append(li);
        }
        lado.replaceChildren(criar('h3', 'Trocar a sala'), criar('p', `${maiuscula(DIAS[dia])}, ${ANTES[hora]}. Dez minutos ${t.ate}.`), lista, fim, recado);
    };
    const outros = achar('#outros-dias');
    const trocarDias = (b) => { tabela.parentElement.classList.toggle('seg-qua', b); outros.textContent = b ? 'Ver terça, quinta e sexta' : 'Ver segunda e quarta'; };
    outros.addEventListener('click', () => trocarDias(!tabela.parentElement.classList.contains('seg-qua')));
    for (const td of tabela.querySelectorAll('[data-casa]')) {
        const nome = td.querySelector('.nome')?.textContent, nota = td.querySelector('.nota'), chave = td.dataset.casa;
        if (!nome)
            continue;
        const { ate, tarefas } = TROCAS[nome];
        turmas.set(chave, { nome, nota: nota?.textContent ?? '', cor: nota?.classList[1] ?? '', ate, tarefas: copiar([...tarefas, ...(DO_DIA[chave] ?? [])]) });
    }
    turmas.get('qua-16h').faltou = { quem: 'Bia', licao: 'Ode à Alegria, mão direita' };
    for (const chave of turmas.keys())
        escreverCasa(chave);
    mostrarLado();
    const soltar = () => {
        if (!antiga)
            return;
        const { chave, turma } = antiga;
        antiga = null;
        if (turma)
            turmas.set(chave, turma);
        else
            turmas.delete(chave);
        escreverCasa(chave);
        if (aberta === chave)
            abrir(turma ? chave : 'ter-16h');
    };
    return {
        soltar,
        guardar({ nome, aula, dia, hora, tamanho }) {
            soltar();
            const chave = `${dia}-${hora}`, turma = turmas.get(chave), base = turma ?? piano(''), [primeiro] = nome.split(' ');
            antiga = { chave, turma };
            const separar = { roda: `Lugar para ${nome} na roda`, violao: `Mais um violão, para ${nome}`, violino: `Violino ${tamanho} para ${nome}`, piano: `Primeira aula de ${nome}: sem partitura ainda` }[aula];
            turmas.set(chave, { ...base, nota: primeiro.length > 9 ? primeiro : `${primeiro} chega`, cor: 'am', tarefas: [...copiar(base.tarefas), { texto: separar }] });
            escreverCasa(chave);
            trocarDias(dia === 'seg' || dia === 'qua');
            abrir(chave);
        },
    };
}
