import { CARGA, numero, peso, quantia, quilos, reais } from './construcao.calculo.js';
import { achar, botao, criar, trocar } from './construcao.pagina.js';
const SETORES = { basico: 'Básicos', tintas: 'Tintas', ferramentas: 'Ferramentas', acabamento: 'Acabamento' };
const PALETE = 800;
const ESTOQUE = { bloco9: 1200, bloco14: 700, cimento: 60, cal: 40, areia: 9, porcelanato: 22 };
const i = (setor, id, nome, qtd, un, kg, tem = qtd, feito = false) => ({ setor, id, nome, qtd, un, kg, preco: 0, tem, feito });
export function iniciarDeposito() {
    const pedidos = [
        { numero: 2048, destino: 'Rua das Acácias', km: 6, viagem: 1, itens: [i('basico', 'cimento', 'Cimento CP II', 20, 'saco 50 kg', 50, 12), i('basico', 'tubo', 'Tubo de esgoto 100 mm', 8, 'barra 6 m', 6.2), i('acabamento', 'colante', 'Argamassa colante AC-III', 18, 'saco 20 kg', 20), i('tintas', 'selador', 'Selador acrílico', 2, 'lata 18 L', 24)] },
        { numero: 2046, destino: 'Travessa do Moinho', km: 11, viagem: 1, itens: [i('acabamento', 'porcelanato', 'Porcelanato 60 x 60', 42, 'caixa 1,44 m²', 32, 42, true)] },
        { numero: 2047, destino: 'Avenida Central', km: 3, viagem: 1, itens: [i('basico', 'bloco9', 'Bloco cerâmico 9 x 19 x 19', 520, 'un.', 2.3, 520, true), i('basico', 'cal', 'Cal hidratada', 15, 'saco 20 kg', 20, 15, true)] },
    ];
    const orcamentos = [{ numero: 1987, valor: 3240, dias: 0, feito: '' }, { numero: 1991, valor: 860, dias: 2, feito: '' }];
    let aberto = 2048, proximo = 2049;
    const pronto = (p) => p.itens.every(x => x.feito), avisar = (t) => { achar('#aviso-deposito').textContent = t; };
    const kgDe = (p) => peso(p.itens), carga = (v) => pedidos.filter(p => p.km && pronto(p) && p.viagem === v);
    function mostrarItem(p, x) {
        const li = criar('li'), falta = x.qtd - x.tem;
        if (falta > 0 && !x.feito) {
            const n = numero(falta), acoes = criar('div', '', 'acoes');
            li.className = 'falta';
            li.append(criar('p', `${x.nome}: pediram ${numero(x.qtd)}, há ${numero(x.tem)}.`));
            const resolver = (nota, texto, qtd = x.qtd) => () => { x.nota = nota; x.qtd = qtd; x.tem = qtd; avisar(texto); mostrar(); };
            if (x.id === 'cimento')
                acoes.append(botao(`Completar com ${n} de CP III`, 'simples', resolver(`${n} em CP III, com o aceite do cliente`, 'CP III cura mais devagar: avise o cliente antes de carregar.')));
            acoes.append(botao(`Mandar ${n} amanhã`, 'simples', resolver(`${n} vão amanhã, sem novo frete`, `Restante do pedido ${p.numero} agendado para amanhã, sem cobrar frete.`, x.tem)));
            li.append(acoes);
            return li;
        }
        const rotulo = criar('label'), marca = criar('input'), texto = criar('span', x.nome);
        marca.type = 'checkbox';
        marca.checked = x.feito;
        marca.setAttribute('aria-label', `${x.nome}, ${numero(x.qtd)} ${x.un}`);
        marca.addEventListener('change', () => {
            x.feito = marca.checked;
            avisar(pronto(p) ? p.km ? `Pedido ${p.numero} separado: entrou na carga do caminhão.` : `Pedido ${p.numero} separado: cliente avisado para retirar.` : '');
            if (pronto(p) && kgDe(p) > CARGA)
                p.viagem = 2;
            mostrar();
        });
        if (x.nota)
            texto.append(criar('small', x.nota));
        rotulo.append(marca, texto, criar('b', quantia(x.qtd, x.un)));
        li.append(rotulo);
        return li;
    }
    function mostrarSeparacao() {
        trocar(achar('#fila'), pedidos.map(p => {
            const b = botao('', '', () => { aberto = p.numero; avisar(''); mostrar(); }, `Pedido ${p.numero}, ${p.destino}${pronto(p) ? ', separado' : ''}`);
            b.setAttribute('aria-pressed', String(aberto === p.numero));
            b.append(criar('b', String(p.numero)), criar('span', p.meu ? 'Seu pedido' : p.destino), criar('small', pronto(p) ? 'Separado' : `${p.itens.filter(x => x.feito).length} de ${p.itens.length} itens`));
            return b;
        }));
        const p = pedidos.find(x => x.numero === aberto), grupos = [];
        for (const s of Object.keys(SETORES)) {
            const itens = p.itens.filter(x => x.setor === s);
            if (!itens.length)
                continue;
            const g = criar('div', '', 'grupo'), ul = criar('ul');
            ul.append(...itens.map(x => mostrarItem(p, x)));
            g.append(criar('h4', SETORES[s]), ul);
            grupos.push(g);
        }
        trocar(achar('#separar'), grupos);
    }
    function mostrarCaminhao() {
        const dentro = carga(1), depois = carga(2), kg = dentro.reduce((s, p) => s + kgDe(p), 0), passa = kg - CARGA;
        const nome = (p) => p.meu ? 'Seu pedido' : p.destino;
        trocar(achar('#carroceria'), [...dentro].reverse().map(p => {
            const d = criar('div', '', p.meu ? 'volume meu' : 'volume');
            const n = Math.max(1, Math.round(kgDe(p) / PALETE));
            d.style.setProperty('--n', String(n));
            d.style.width = `${n * 20}%`;
            d.append(criar('b', p.meu ? `${dentro.indexOf(p) + 1}ª, você` : `${dentro.indexOf(p) + 1}ª`), ...Array.from({ length: n }, () => { const i = criar('img'); i.src = '/construcao/palete.webp'; i.alt = ''; return i; }));
            return d;
        }));
        achar('#caminhao').classList.toggle('passou', passa > 0);
        achar('#balanca').textContent = passa > 0 ? `${quilos(kg)} de 4 t. Passou ${quilos(passa)}: deixe um pedido para a segunda viagem.` : `${quilos(kg)} de 4 t. ${dentro.length ? 'Pode carregar.' : 'Nada separado ainda.'}`;
        trocar(achar('#paradas'), dentro.map((p, n) => {
            const li = criar('li'), texto = criar('span', nome(p)), acoes = criar('div', '', 'mover');
            texto.append(criar('small', `${p.km} km, ${quilos(kgDe(p))}`));
            const mover = (para) => () => { const a = pedidos.indexOf(p), b = pedidos.indexOf(dentro[para]); [pedidos[a], pedidos[b]] = [pedidos[b], pedidos[a]]; mostrarCaminhao(); };
            const cima = botao('↑', '', mover(n - 1), `Entregar ${nome(p)} antes`), baixo = botao('↓', '', mover(n + 1), `Entregar ${nome(p)} depois`);
            cima.disabled = n === 0;
            baixo.disabled = n === dentro.length - 1;
            acoes.append(cima, baixo, botao('2ª viagem', 'simples', () => { p.viagem = 2; mostrarCaminhao(); }, `Deixar ${nome(p)} para a segunda viagem`));
            li.append(texto, acoes);
            return li;
        }));
        achar('#ordem').textContent = dentro.length > 1 && passa <= 0 ? `Carregue nesta ordem: ${[...dentro].reverse().map(nome).join(', ')}. O que desce por último entra primeiro.` : '';
        achar('#depois').hidden = !depois.length;
        trocar(achar('#segunda'), depois.map(p => {
            const li = criar('li'), kgP = kgDe(p), texto = criar('span', nome(p));
            texto.append(criar('small', kgP > CARGA ? `${quilos(kgP)}: precisa de ${Math.ceil(kgP / CARGA)} viagens só dele` : `${p.km} km, ${quilos(kgP)}`));
            li.append(texto);
            if (kgP <= CARGA)
                li.append(botao('Voltar para a 1ª', 'simples', () => { p.viagem = 1; mostrarCaminhao(); }, `Voltar ${nome(p)} para a primeira viagem`));
            return li;
        }));
    }
    function mostrarOrcamentos() {
        trocar(achar('#orcamentos'), orcamentos.map(o => {
            const li = criar('li'), texto = criar('span', `Orçamento ${o.numero}, ${reais(o.valor)}`), acoes = criar('div', '', 'acoes');
            texto.append(criar('small', o.feito || (o.dias ? `Vence em ${o.dias} dias` : 'Vence hoje')));
            if (!o.feito)
                acoes.append(botao('Segurar o preço', 'simples', () => { o.feito = 'Preço mantido por mais 3 dias'; mostrarOrcamentos(); }, `Segurar o preço do orçamento ${o.numero}`), botao('Refazer com a tabela nova', 'simples', () => { const antes = o.valor; o.valor = Math.round(o.valor * 1.04); o.feito = `Subiu ${reais(o.valor - antes)} e vale por 7 dias`; mostrarOrcamentos(); }, `Refazer o orçamento ${o.numero} com a tabela nova`));
            li.append(texto, acoes);
            return li;
        }));
    }
    function mostrar() { mostrarSeparacao(); mostrarCaminhao(); }
    mostrar();
    mostrarOrcamentos();
    return {
        receber(linhas, km) {
            const n = proximo++;
            for (const p of pedidos)
                if (p.meu) {
                    p.meu = false;
                    p.destino = `Pedido ${p.numero}`;
                }
            pedidos.unshift({ numero: n, destino: km ? 'Sua obra' : 'Retirada no balcão', km, viagem: 1, meu: true, itens: linhas.map(l => ({ ...l, feito: false, tem: Math.min(l.qtd, ESTOQUE[l.id] ?? l.qtd) })) });
            aberto = n;
            avisar(`Pedido ${n} chegou agora.`);
            mostrar();
            return n;
        },
    };
}
