import { limitar } from './nucleo.js';
import { area, calcular, frete, impede, numero, peso, quantia, quilos, reais, soma, viagens } from './construcao.calculo.js';
import { LIMITES, iniciarParede } from './construcao.parede.js';
import { achar, botao, criar, trocar } from './construcao.pagina.js';
import { iniciarDeposito } from './construcao.deposito.js';
const item = (setor, id, nome, un, preco, kg, nota, sugere) => ({ setor, id, nome, un, preco, kg, nota, sugere });
const PRODUTOS = [
    item('basico', 'tubo', 'Tubo de esgoto 100 mm', 'barra 6 m', 94, 6.2, 'Barra de 6 m não vai em carro de passeio. Cortamos ao meio sem custo.'),
    item('basico', 'conduite', 'Eletroduto corrugado 25 mm', 'rolo 50 m', 79, 3.5, 'Amarelo, para embutir em parede. O laranja, reforçado, é para laje.'),
    item('basico', 'cabo', 'Cabo flexível 2,5 mm²', 'rolo 100 m', 238, 3.2, 'Bitola mínima para tomada. Para iluminação, 1,5 mm² já atende.'),
    item('basico', 'verga', 'Verga pronta 1,8 m', 'peça', 52, 45, 'Uma sobre cada vão, passando dos dois lados. Janela pede outra embaixo.', p => p.portas + p.janelas * 2),
    item('tintas', 'selador', 'Selador acrílico', 'lata 18 L', 189, 24, 'Reboco novo: espere 28 dias de cura antes de selar.', p => p.lados ? 1 : 0),
    item('tintas', 'acrilica', 'Tinta acrílica fosca', 'lata 18 L', 379, 26, 'Compre as latas do mesmo lote, para a cor não variar.', p => p.lados ? 1 : 0),
    item('tintas', 'massa', 'Massa acrílica', 'balde 25 kg', 142, 25, 'Serve em área molhada. A massa corrida comum, só em parede seca.'),
    item('tintas', 'rolo', 'Rolo de lã 23 cm', 'peça', 34, .3, 'Pelo baixo para parede lisa; alto para textura.'),
    item('ferramentas', 'furadeira', 'Parafusadeira 12 V', 'peça', 329, 1.4, 'Boa para móvel e drywall. Para furar bloco, leve uma de impacto.'),
    item('ferramentas', 'martelo', 'Martelo de unha 27 mm', 'peça', 49, .7, 'Cabo de madeira. Se afrouxar, trocamos a cunha no balcão.'),
    item('ferramentas', 'alicate', 'Alicate universal 8"', 'peça', 58, .4, 'Cabo isolado para 1.000 V. Ainda assim, desligue o disjuntor.'),
    item('ferramentas', 'chaves', 'Chaves combinadas, 6 a 22 mm', 'jogo', 189, 2.6, 'Vendemos avulsa também: a que some é sempre a de 10.'),
    item('acabamento', 'porcelanato', 'Porcelanato 60 x 60', 'caixa 1,44 m²', 118, 32, 'Confira lote e tonalidade na caixa. Leve uma a mais para reposição.', p => Math.ceil(area(p) * 1.1 / 1.44)),
    item('acabamento', 'pedra', 'Ardósia verde 30 x 30', 'caixa 1 m²', 72, 24, 'Pedra natural: a cor muda de peça para peça. Misture as caixas.', p => Math.ceil(area(p) * 1.1)),
    item('acabamento', 'colante', 'Argamassa colante AC-III', 'saco 20 kg', 39, 20, 'A indicada para porcelanato. A AC-I não segura peça tão pouco porosa.'),
    item('acabamento', 'rejunte', 'Rejunte flexível', 'pacote 1 kg', 12, 1, 'Junta mínima vem escrita na caixa do piso. Não encoste as peças.'),
];
export function iniciarAtendimento() {
    const parede = { largura: 6, altura: 2.8, portas: 1, janelas: 1, bloco: '9', lados: 2 };
    const extras = new Map();
    let setor = 'basico', entrega = true, km = 8, fechado = 0;
    const campos = { largura: achar('#largura'), altura: achar('#altura') };
    const deposito = iniciarDeposito();
    const desenhar = iniciarParede(achar('#desenho'), parede, atualizar);
    const semParede = () => achar('#sem-parede').checked;
    const linhas = () => [...(semParede() || impede(parede) ? [] : calcular(parede)), ...PRODUTOS.filter(p => extras.get(p.id)).map(({ nota: _n, sugere: _s, ...p }) => ({ ...p, qtd: extras.get(p.id) }))];
    function por(id, qtd) {
        if (qtd > 0)
            extras.set(id, Math.min(qtd, 999));
        else
            extras.delete(id);
        atualizar();
    }
    function contador(nome, qtd, mudar) {
        const c = criar('span', '', 'contador');
        c.append(botao('−', '', () => mudar(qtd - 1), `Tirar um: ${nome}`), criar('b', String(qtd)), botao('+', '', () => mudar(qtd + 1), `Pôr mais um: ${nome}`));
        return c;
    }
    function mostrarProdutos() {
        trocar(achar('#produtos'), PRODUTOS.filter(p => p.setor === setor).map(p => {
            const li = criar('li'), qtd = extras.get(p.id) ?? 0, bom = semParede() || impede(parede) ? 0 : p.sugere?.(parede) ?? 0, compra = criar('div', '', 'compra'), preco = criar('p');
            preco.append(criar('b', reais(p.preco)), criar('small', p.un));
            compra.append(preco, qtd ? contador(p.nome, qtd, q => por(p.id, q)) : botao(bom > 1 ? `Levar ${bom}` : 'Levar', 'linha-botao', () => por(p.id, Math.max(1, bom)), `Levar ${bom > 1 ? `${bom} ` : ''}${p.nome}`));
            li.append(criar('h3', p.nome), criar('p', p.nota), compra);
            if (bom > 1 && !qtd)
                li.append(criar('small', `${bom} é a conta para a sua parede.`, 'conta'));
            return li;
        }));
    }
    function mostrarPedido(lista, motivo) {
        trocar(achar('#lista'), lista.map(l => {
            const li = criar('li'), nome = criar('span', l.nome, 'nome'), direita = criar('span', reais(l.preco * l.qtd), 'preco');
            if (extras.has(l.id))
                li.append(nome, contador(l.nome, l.qtd, q => por(l.id, q)), direita);
            else
                li.append(nome, criar('b', quantia(l.qtd, l.un)), direita);
            return li;
        }));
        const kg = peso(lista), custo = entrega ? frete(km, kg) : 0, vezes = viagens(kg), vence = new Date();
        vence.setDate(vence.getDate() + 7);
        achar('#vazio').hidden = lista.length > 0;
        achar('#fecho').hidden = !lista.length;
        achar('#peso').textContent = quilos(kg);
        achar('#frete').textContent = entrega ? reais(custo) : 'Grátis';
        achar('#total').textContent = achar('#atalho-total').textContent = reais(soma(lista) + custo);
        achar('#atalho-itens').textContent = lista.length === 1 ? '1 item' : `${lista.length} itens`;
        achar('#km-linha').hidden = !entrega;
        achar('#transporte').textContent = entrega ? vezes > 1 ? `Passa de 4 t: são ${vezes} viagens do caminhão.` : 'Cabe em uma viagem do caminhão de 4 t.' : kg > 600 ? `São ${quilos(kg)}. Picape comum leva cerca de 600 kg: venha em ${Math.ceil(kg / 600)} vezes ou peça entrega.` : 'Separamos em até duas horas. Traga o número do pedido.';
        achar('#validade').textContent = `Preço garantido até ${vence.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })}.`;
        achar('#fechar').disabled = !!motivo;
    }
    function atualizar() {
        const motivo = semParede() ? '' : impede(parede), m2 = area(parede), aviso = achar('#aviso-parede');
        for (const q of ['largura', 'altura'])
            if (document.activeElement !== campos[q])
                campos[q].value = String(parede[q]);
        achar('#portas').textContent = String(parede.portas);
        achar('#janelas').textContent = String(parede.janelas);
        aviso.textContent = motivo || `${numero(m2, 1)} m² de parede${parede.portas + parede.janelas ? ', já sem os vãos' : ''}. A conta inclui 10% de sobra para quebra e recorte.`;
        aviso.classList.toggle('alerta', !!motivo);
        desenhar(!motivo);
        mostrarProdutos();
        mostrarPedido(linhas(), motivo);
    }
    for (const q of ['largura', 'altura']) {
        const ler = () => { const v = campos[q].valueAsNumber; if (Number.isFinite(v)) {
            parede[q] = Math.round(limitar(v, ...LIMITES[q]) * 100) / 100;
            atualizar();
        } };
        campos[q].addEventListener('input', () => { const v = campos[q].valueAsNumber; if (v >= LIMITES[q][0] && v <= LIMITES[q][1])
            ler(); });
        campos[q].addEventListener('blur', () => { ler(); campos[q].value = String(parede[q]); });
    }
    document.querySelectorAll('[data-vao]').forEach(b => b.addEventListener('click', () => {
        const q = b.dataset.vao;
        parede[q] = limitar(parede[q] + Number(b.dataset.soma), 0, 4);
        atualizar();
    }));
    const ouvir = (nome, usar) => document.querySelectorAll(`input[name=${nome}]`).forEach(i => i.addEventListener('change', () => { usar(i.value); atualizar(); }));
    ouvir('bloco', v => { parede.bloco = v; });
    ouvir('lados', v => { parede.lados = Number(v); });
    ouvir('setor', v => { setor = v; });
    ouvir('receber', v => { entrega = v === 'obra'; });
    achar('#sem-parede').addEventListener('change', atualizar);
    const distancia = achar('#km');
    distancia.addEventListener('input', () => { if (distancia.valueAsNumber >= 1 && distancia.valueAsNumber <= 60) {
        km = distancia.valueAsNumber;
        atualizar();
    } });
    distancia.addEventListener('blur', () => { km = limitar(Math.round(distancia.valueAsNumber || km), 1, 60); distancia.value = String(km); atualizar(); });
    achar('#fechar').addEventListener('click', () => {
        fechado = deposito.receber(linhas(), entrega ? km : 0);
        achar('#recibo p').textContent = entrega ? `Pedido ${fechado}. O depósito já começou a separar.` : `Pedido ${fechado}. Retire no balcão com este número.`;
        achar('#montar').hidden = true;
        achar('#recibo').hidden = false;
        achar('#recibo h3').focus({ preventScroll: true });
    });
    achar('#outro').addEventListener('click', () => { extras.clear(); achar('#recibo').hidden = true; achar('#montar').hidden = false; atualizar(); achar('#titulo-pedido').focus({ preventScroll: true }); });
    atualizar();
}
