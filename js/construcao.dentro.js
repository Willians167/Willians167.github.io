import { calcular, peso, quilos, reais, viagens } from './construcao.calculo.js';
import { ESTOQUE, abrirMapa, restam } from './construcao.gavetas.js';
import { achar, botao, criar, trocar } from './construcao.pagina.js';
const e = (nomes) => nomes.length < 2 ? nomes.join('') : `${nomes.slice(0, -1).join(', ')} e ${nomes.at(-1)}`;
export function iniciarDentro() {
    const acender = abrirMapa(achar('#mapa-dentro')), fila = achar('#fila'), minimo = achar('#minimo'), troca = achar('#troca');
    const parede = calcular({ largura: 6, altura: 2.8, portas: 1, janelas: 1, bloco: '9', lados: 2 });
    const confirmar = (blocos, kg = 0) => ({ passos: [{ texto: `${blocos} blocos, entrega amanhã.`, acao: 'Confirmar' }], fim: kg ? `Entrega confirmada: ${quilos(kg)}, ${viagens(kg) > 1 ? `${viagens(kg)} viagens` : 'uma viagem'}.` : 'Entrega confirmada.' });
    const senhas = [
        { numero: 41, nome: 'Torneira que pinga', vez: 0, passos: [{ texto: 'Vedante de 1/2 separado.', acao: 'Entregar', tira: [['N6', 2]] }], fim: 'Entregue.' },
        { numero: 42, nome: 'Trouxe a peça sem medida', vez: 0, alerta: true, passos: [{ texto: 'Mediu 26 mm: é 3/4, gaveta N7.', acao: 'Separar' }, { texto: 'Vedante de 3/4 separado.', acao: 'Entregar', tira: [['N7', 2]] }], fim: 'Entregue.' },
        { numero: 43, nome: 'Lista do pedreiro, 14 itens', vez: 0, passos: [{ texto: 'Tubo de 6 m sai pelo depósito.', acao: 'Avisar' }], fim: 'Depósito avisado.' },
        { numero: 44, nome: 'Parede de 6 x 2,8 m', vez: 0, ...confirmar(String(parede[0].qtd), peso(parede)) },
    ];
    let voltou = 'sem', trocado = '';
    function andar(s) {
        const tira = s.passos[s.vez++].tira, falta = tira?.find(([g, n]) => ESTOQUE[g].resta < n);
        if (falta) {
            s.feito = `Faltou na ${falta[0]}. Avisamos quando chegar.`;
            return mostrar();
        }
        for (const [g, n] of tira ?? [])
            ESTOQUE[g].resta -= n;
        if (s.vez < s.passos.length)
            return mostrar();
        s.feito = tira?.length ? `${s.fim} ${ESTOQUE[tira[0][0]].resta === 1 ? 'Ficou' : 'Ficaram'} ${e(tira.map(([g]) => `${ESTOQUE[g].resta} na ${g}`))}.` : s.fim;
        mostrar();
    }
    function mostrar() {
        trocar(fila, senhas.map(s => {
            const passo = s.passos[s.vez], linha = criar('li', '', s.feito ? 'feito' : s.alerta && !s.vez ? 'alerta' : ''), texto = criar('div');
            texto.append(criar('b', s.nome), criar('span', s.feito ?? passo.texto));
            linha.append(criar('b', String(s.numero), 'numero'), texto);
            if (!s.feito)
                linha.append(botao(passo.acao, 'simples', () => andar(s), `${passo.acao} a senha ${s.numero}`));
            return linha;
        }));
        const baixas = Object.entries(ESTOQUE).filter(([, g]) => g.resta <= g.minimo), pedir = baixas.filter(([, g]) => !g.chega);
        const partes = [criar('h3', `${baixas.length} gavetas no mínimo`), ...baixas.map(([id, g]) => {
                const p = criar('p');
                p.append(criar('b', `${id} ${g.peca}:`), ` ${restam(g.resta)}, ${g.chega ? `chega ${g.chega}` : `o mínimo é ${g.minimo}`}.`);
                return p;
            })];
        if (pedir.length)
            partes.push(botao(`Mandar repor ${pedir.length}`, 'botao escuro', () => { for (const [, g] of pedir)
                g.chega = 'na quinta'; mostrar(); achar('h3', minimo).focus({ preventScroll: true }); }));
        partes[0].tabIndex = -1;
        trocar(minimo, partes);
        acender(baixas.map(([id, g]) => ({ gaveta: id, nome: restam(g.resta) })));
        trocar(troca, devolver());
    }
    function devolver() {
        const titulo = criar('h3', 'Voltou para trocar'), peca = criar('p'), comCola = voltou === 'cola';
        titulo.tabIndex = -1;
        peca.append(criar('b', 'Joelho 25 mm x 1/2.'), ` Precisava de 3/4. ${comCola ? 'Já tem cola no encaixe.' : 'Está sem cola e com nota.'}`);
        if (trocado)
            return [titulo, peca, criar('p', trocado, 'ok'), botao('Ver outra vez', 'simples', () => { trocado = ''; mostrar(); achar('h3', troca).focus({ preventScroll: true }); })];
        const grupo = criar('fieldset', '', 'par'), caixa = criar('div');
        grupo.append(criar('legend', 'Como a peça voltou', 'oculto'), caixa);
        for (const [valor, texto] of [['sem', 'Sem uso'], ['cola', 'Com cola']]) {
            const rotulo = criar('label'), entrada = criar('input');
            Object.assign(entrada, { type: 'radio', name: 'voltou', value: valor, checked: voltou === valor });
            entrada.setAttribute('aria-label', texto);
            entrada.addEventListener('change', () => { voltou = valor; mostrar(); });
            rotulo.append(entrada, criar('span', texto));
            caixa.append(rotulo);
        }
        const agir = botao(comCola ? 'Vender um de 3/4' : 'Trocar e devolver à E3', 'botao escuro', () => {
            ESTOQUE.E4.resta--;
            if (!comCola)
                ESTOQUE.E3.resta++;
            trocado = comCola ? `O novo saiu da E4 por ${reais(3.9)}. O colado foi para o descarte.` : `Trocado. A E3 ficou com ${ESTOQUE.E3.resta} e a E4 com ${ESTOQUE.E4.resta}.`;
            mostrar();
            achar('h3', troca).focus({ preventScroll: true });
        });
        return [titulo, peca, grupo, agir, criar('p', 'Com cola ou rosca marcada, não volta para a gaveta.')];
    }
    mostrar();
    return (p) => {
        const numero = Math.max(...senhas.map(s => s.numero)) + 1, onde = [...new Set(p.pecas.map(([g]) => g))];
        const antiga = senhas.length > 5 ? senhas.findIndex(s => s.feito) : -1;
        if (antiga >= 0)
            senhas.splice(antiga, 1);
        senhas.push({ numero, nome: p.titulo, vez: 0, ...(p.obra ? confirmar(p.obra) : { passos: [{ texto: `${onde.length > 1 ? 'Gavetas' : 'Gaveta'} ${e(onde)}.`, acao: 'Separar' }, { texto: 'Separado no balcão.', acao: 'Entregar', tira: p.pecas }], fim: 'Entregue.' }) });
        mostrar();
        return numero;
    };
}
