const USOS = { solteiro: 'Quarto de solteiro', bebe: 'Quarto do bebê', escritorio: 'Escritório', patio: 'Pátio com jardim', hospedes: 'Quarto de hóspedes', criancas: 'Quarto das crianças' };
const OPCOES = { q2: ['solteiro', 'bebe', 'escritorio', 'patio'], q3: ['hospedes', 'criancas', 'escritorio', 'patio'] };
const AREA = { q2: 10.4, q3: 13.2 };
const FIXOS = [['Sala, jantar e cozinha', 46], ['Quarto do casal', 14.5], ['Banheiro', 6.2], ['Lavabo', 2.1]];
const PAREDES = 1.12, LARGURA_CASA = 7.6, RODADAS = 2;
const SOL = {
    leste: { giro: -90, texto: 'Quartos com sol da manhã. A sala fica para o oeste e pede brise contra o sol da tarde.' },
    norte: { giro: 0, texto: 'Quartos com bastante sol no inverno. A sala fica para o sul e recebe pouco sol direto.' },
    sul: { giro: 180, texto: 'Quartos frescos, mas com pouco sol: atenção à umidade. A sala fica para o norte e aquece no inverno.' },
    oeste: { giro: 90, texto: 'Quartos com sol da tarde: precisam de brise e ventilação cruzada. A sala recebe o sol da manhã.' },
};
const achar = (s) => document.querySelector(s);
const metros = (n, casas = 2) => n.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });
const escolhido = (nome) => achar(`input[name=${nome}]:checked`).value;
function criar(tag, texto = '', classe = '') {
    const e = document.createElement(tag);
    e.textContent = texto;
    if (classe)
        e.className = classe;
    return e;
}
function sugerir(familia, trabalha) {
    const bebe = familia.includes('bebe'), filhos = familia.includes('filhos');
    const q2 = bebe ? 'bebe' : trabalha ? 'escritorio' : filhos ? 'patio' : 'solteiro';
    const q3 = filhos ? 'criancas' : bebe && trabalha ? 'escritorio' : 'patio';
    return { q2, q3, falta: bebe && filhos && trabalha };
}
export function iniciarEstudio() {
    const estudio = achar('.estudio'), aviso = achar('#aviso'), enviar = achar('#enviar'), etapas = [...estudio.querySelectorAll('.etapas > li')];
    const trabalha = achar('#trabalha'), rrt = achar('#rrt');
    let programa = { q2: 'solteiro', q3: 'patio' }, entregue = null, revisoes = [], etapa = 0, protocolado = false, pedido = '';
    const visto = () => escolhido('visao') === 'estudio' && entregue ? entregue : programa;
    const util = () => FIXOS.reduce((s, [, a]) => s + a, 0) + ['q2', 'q3'].reduce((s, v) => s + (visto()[v] === 'patio' ? 0 : AREA[v]), 0);
    const construida = () => Math.round(util() * PAREDES);
    const terreno = () => escolhido('terreno').split('x').map(Number);
    const linha = (nome, area) => { const tr = criar('tr'), th = criar('th', nome); th.scope = 'row'; tr.append(th, criar('td', area)); return tr; };
    function desenharQuadro() {
        const total = construida(), [frente, fundo] = terreno(), lote = frente * fundo;
        achar('#areas').replaceChildren(...FIXOS.map(([n, a]) => linha(n, metros(a))), ...['q2', 'q3'].map(v => linha(USOS[visto()[v]], visto()[v] === 'patio' ? `${metros(AREA[v])} descoberto` : metros(AREA[v]))));
        achar('#util').textContent = metros(util());
        achar('#construida').textContent = metros(total, 0);
        achar('#ocupacao').textContent = `${metros(total / lote * 100, 0)}% de ${metros(lote, 0)} m²`;
        achar('#total').textContent = `${metros(total, 0)} m²`;
        const lado = (frente - LARGURA_CASA) / 2, falta = LARGURA_CASA + 3 - frente;
        achar('#recuo').textContent = falta > 0
            ? `Com ${frente} m de frente faltam ${metros(falta)} m para abrir janelas dos dois lados. A lei pede 1,50 m até o vizinho (Código Civil, art. 1.301). A casa terá de ficar mais estreita.`
            : `Sobram ${metros(lado)} m de cada lado. Dá para abrir janelas nas duas fachadas.`;
    }
    function desenharMaquete() {
        for (const v of ['q2', 'q3']) {
            const uso = visto()[v], botao = achar(`.comodo[data-vaga=${v}]`);
            for (const i of estudio.querySelectorAll(`img[data-vaga=${v}]`))
                i.classList.toggle('posto', i.dataset.uso === uso);
            achar(`#uso-${v}`).value = uso;
            achar(`#nome-${v}`).textContent = USOS[uso];
            botao.setAttribute('aria-label', `${USOS[uso]}. Trocar o uso deste cômodo`);
        }
        const sol = SOL[escolhido('sol')];
        achar('#norte').style.rotate = `${sol.giro}deg`;
        achar('#insolacao').textContent = sol.texto;
    }
    function desenharRevisoes() {
        const lista = achar('#revisoes'), usadas = revisoes.filter(r => r.estado === 'feita').length;
        achar('#rodadas').textContent = `${usadas} de ${RODADAS} incluídas no contrato`;
        lista.replaceChildren(...revisoes.map((r, i) => {
            const li = criar('li');
            li.append(criar('p', r.texto));
            if (r.estado !== 'nova')
                li.append(criar('p', r.estado === 'feita' ? 'Feita dentro do contrato' : 'Aditivo pedido ao cliente', 'situacao'));
            else {
                const b = criar('button', usadas < RODADAS ? 'Fazer a revisão' : 'Pedir aditivo', 'acao');
                b.type = 'button';
                b.addEventListener('click', () => { r.estado = usadas < RODADAS ? 'feita' : 'aditivo'; atualizar(); achar('#titulo-revisoes').focus(); });
                li.append(b);
            }
            li.dataset.n = String(i + 1);
            return li;
        }));
        achar('#sem-revisao').hidden = revisoes.length > 0;
    }
    function desenharEtapas() {
        const abertas = revisoes.some(r => r.estado === 'nova');
        etapas.forEach((li, i) => {
            li.dataset.estado = !entregue ? 'espera' : i < etapa ? 'pronta' : i === etapa ? 'atual' : 'espera';
            li.querySelector('.situacao').textContent = !entregue ? '' : i < etapa ? 'Aprovada' : i > etapa ? 'Ainda não começou' : i === 3 && protocolado ? 'Em análise na prefeitura' : abertas ? 'Revisão pendente' : 'Em andamento';
            if (i === etapa && entregue)
                li.setAttribute('aria-current', 'step');
            else
                li.removeAttribute('aria-current');
        });
        const avancar = achar('#avancar'), trava = achar('#trava');
        achar('#rrt-linha').hidden = etapa !== 3 || protocolado;
        avancar.hidden = !entregue || etapa > 4;
        avancar.textContent = etapa === 3 ? (protocolado ? 'Prefeitura aprovou' : 'Protocolar na prefeitura') : etapa === 4 ? 'Entregar o executivo' : 'Cliente aprovou a etapa';
        trava.textContent = !entregue ? 'O programa ainda não chegou. Volte para a visão do cliente e envie.'
            : etapa > 4 ? 'Projeto entregue. A obra já pode ser orçada.'
                : abertas ? 'Resolva a revisão pendente antes de avançar.'
                    : etapa === 3 && !protocolado && !rrt.checked ? 'Sem RRT registrado no CAU, o projeto não pode ser protocolado.' : '';
        avancar.disabled = abertas || (etapa === 3 && !protocolado && !rrt.checked);
    }
    function atualizar() {
        desenharMaquete();
        achar('#moradores').textContent = entregue ? pedido : 'Nenhum programa recebido. O quadro mostra a casa de partida.';
        desenharQuadro();
        desenharRevisoes();
        desenharEtapas();
        const doEstudio = escolhido('visao') === 'estudio';
        estudio.classList.toggle('no-estudio', doEstudio);
        const novas = revisoes.filter(r => r.estado === 'nova').length + (entregue && !etapa && !revisoes.length ? 1 : 0);
        achar('#novas').textContent = novas && !doEstudio ? String(novas) : '';
        enviar.textContent = !entregue ? 'Enviar ao estúdio' : 'Pedir esta mudança';
        enviar.disabled = !!entregue && (etapa > 4 || (programa.q2 === entregue.q2 && programa.q3 === entregue.q3));
    }
    const trocar = (v, uso) => {
        programa = { ...programa, [v]: uso };
        aviso.textContent = entregue ? (etapa >= 2 ? 'Mudar agora refaz desenhos já aprovados. Envie o pedido para o estúdio avaliar.' : 'Mudança ainda não enviada ao estúdio.') : '';
        atualizar();
    };
    for (const b of estudio.querySelectorAll('.comodo'))
        b.addEventListener('click', () => {
            const v = b.dataset.vaga, l = OPCOES[v];
            achar('input[name=parte][value=comodos]').checked = true;
            trocar(v, l[(l.indexOf(programa[v]) + 1) % l.length]);
        });
    for (const v of ['q2', 'q3'])
        achar(`#uso-${v}`).addEventListener('change', e => trocar(v, e.target.value));
    estudio.addEventListener('change', e => {
        const campo = e.target;
        if (campo.name === 'familia' || campo === trabalha) {
            const { falta, ...novo } = sugerir(escolhido('familia'), trabalha.checked);
            programa = novo;
            aviso.textContent = falta ? 'Não sobrou cômodo para o escritório. Troque um deles, ou o estúdio estuda uma ampliação.' : entregue ? 'Mudança ainda não enviada ao estúdio.' : '';
        }
        atualizar();
    });
    enviar.addEventListener('click', () => {
        if (!entregue)
            aviso.textContent = 'Programa enviado. Veja como ele chega em "Estúdio".';
        else {
            const antes = entregue, mudou = ['q2', 'q3'].filter(v => programa[v] !== antes[v]);
            const area = mudou.reduce((s, v) => s + (antes[v] === 'patio' ? AREA[v] : programa[v] === 'patio' ? -AREA[v] : 0), 0);
            const saldo = area ? `${area > 0 ? 'Mais' : 'Menos'} ${metros(Math.abs(area))} m² de área útil.` : 'A área não muda.';
            revisoes = [...revisoes, { estado: 'nova', texto: `${mudou.map(v => `${USOS[antes[v]]} vira ${USOS[programa[v]].toLowerCase()}`).join('. ')}. ${saldo}${etapa >= 2 ? ' Refaz desenhos já aprovados.' : ''}` }];
            aviso.textContent = 'Pedido de mudança enviado ao estúdio.';
        }
        entregue = { ...programa };
        const familia = achar('input[name=familia]:checked').nextElementSibling.textContent;
        const semEscritorio = trabalha.checked && programa.q2 !== 'escritorio' && programa.q3 !== 'escritorio';
        pedido = `${familia}.${trabalha.checked ? ` Alguém trabalha em casa${semEscritorio ? ', mas o programa não tem escritório. Conversar com o cliente' : ''}.` : ''}`;
        atualizar();
    });
    achar('#avancar').addEventListener('click', () => {
        if (etapa === 3 && !protocolado)
            protocolado = true;
        else
            etapa++;
        atualizar();
        if (etapa > 4)
            achar('#trava').focus();
    });
    const faixa = achar('.maquete');
    faixa.scrollLeft = faixa.scrollWidth * .68 - faixa.clientWidth / 2;
    atualizar();
}
