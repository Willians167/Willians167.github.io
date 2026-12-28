import { limitar } from './nucleo.js';
import { impede, reais } from './construcao.calculo.js';
import { ESTOQUE, abrirMapa } from './construcao.gavetas.js';
import { achar, botao, criar, trocar } from './construcao.pagina.js';
import { SITUACOES } from './construcao.situacoes.js';
export function iniciarBalcao(separar) {
    const acender = abrirMapa(achar('#mapa')), frases = achar('.frases'), outra = achar('#outra'), perguntas = achar('#perguntas'), comanda = achar('#comanda'), peca = achar('#peca');
    const parede = { largura: 6, altura: 2.8, portas: 1, janelas: 1, bloco: '9', lados: 2 }, respostas = {}, tenho = new Set();
    let caso = 'torneira', senha = 0;
    const abrirFrases = (sim) => { frases.classList.toggle('aberta', sim); outra.setAttribute('aria-expanded', String(sim)); outra.textContent = sim ? 'Fechar' : 'Trocar'; };
    outra.addEventListener('click', () => abrirFrases(!frases.classList.contains('aberta')));
    const situacao = () => SITUACOES[caso];
    const atual = () => respostas[caso] ??= Object.fromEntries(situacao().perguntas.map(q => [q.id, q.opcoes[0][0]]));
    function par(q, legenda) {
        const grupo = criar('fieldset', '', 'par');
        grupo.append(criar('legend', q.texto, legenda));
        const caixa = criar('div');
        for (const [valor, texto] of q.opcoes) {
            const rotulo = criar('label'), entrada = criar('input');
            Object.assign(entrada, { type: 'radio', name: q.id, value: valor, checked: atual()[q.id] === valor });
            entrada.addEventListener('change', () => {
                atual()[q.id] = valor;
                if (q.id === 'medida') {
                    if (valor === '6')
                        Object.assign(parede, { largura: 6, altura: 2.8, portas: 1, janelas: 1 });
                    achar('#medidas').hidden = valor === '6';
                }
                refazer();
            });
            rotulo.append(entrada, criar('span', texto));
            caixa.append(rotulo);
        }
        grupo.append(caixa);
        return grupo;
    }
    function medidas() {
        const caixa = criar('div', '', 'medidas');
        caixa.id = 'medidas';
        caixa.hidden = atual().medida === '6';
        for (const [id, nome, menor, maior] of [['largura', 'Largura', 1, 12], ['altura', 'Altura', 1, 4]]) {
            const rotulo = criar('label', nome), entrada = criar('input');
            Object.assign(entrada, { type: 'number', id, min: String(menor), max: String(maior), step: '0.1', inputMode: 'decimal', value: String(parede[id]) });
            entrada.addEventListener('input', () => { if (Number.isFinite(entrada.valueAsNumber) && entrada.valueAsNumber >= menor && entrada.valueAsNumber <= maior) {
                parede[id] = entrada.valueAsNumber;
                refazer();
            } });
            entrada.addEventListener('blur', () => { if (Number.isFinite(entrada.valueAsNumber))
                parede[id] = Math.round(limitar(entrada.valueAsNumber, menor, maior) * 10) / 10; entrada.value = String(parede[id]); refazer(); });
            const linha = criar('span');
            linha.append(entrada, ' m');
            rotulo.append(linha);
            caixa.append(rotulo);
        }
        for (const [id, nome, um] of [['portas', 'Portas', 'uma porta'], ['janelas', 'Janelas', 'uma janela']]) {
            const linha = criar('div'), conta = criar('b', String(parede[id])), grupo = criar('span', '', 'contador');
            conta.setAttribute('role', 'status');
            const soma = (n) => () => { parede[id] = limitar(parede[id] + n, 0, 4); conta.textContent = String(parede[id]); refazer(); };
            grupo.append(botao('−', '', soma(-1), `Tirar ${um}`), conta, botao('+', '', soma(1), `Pôr ${um}`));
            linha.append(criar('span', nome), grupo);
            caixa.append(linha);
        }
        const erro = criar('p', '', 'erro');
        erro.id = 'erro-medida';
        erro.setAttribute('role', 'alert');
        caixa.append(erro);
        return caixa;
    }
    function perguntar() {
        const { dica, perguntas: todas } = situacao(), partes = [];
        if (dica)
            partes.push(criar('h3', dica.titulo), criar('p', dica.texto));
        todas.forEach((q, i) => partes.push(par(q, dica ? i ? 'nome' : 'oculto' : 'grande')));
        if (caso === 'parede')
            partes.push(medidas());
        perguntas.replaceChildren(...partes);
    }
    function linha(p) {
        const fora = tenho.has(p.nome), item = criar('li', '', fora ? 'fora' : ''), nome = criar('span', p.nome, 'nome');
        if (p.em)
            item.append(criar('b', p.em, 'codigo'));
        if (p.casa && !senha)
            nome.append(' ', botao(fora ? 'Pôr de volta' : 'Já tenho', 'simples', () => { if (!tenho.delete(p.nome))
                tenho.add(p.nome); mostrar(); }, fora ? `Pôr de volta: ${p.nome}` : `Já tenho: ${p.nome}`));
        item.append(nome, criar('span', reais(p.preco), 'preco'));
        return item;
    }
    function mostrar() {
        const lista = situacao().lista(atual(), parede), erro = caso === 'parede' ? impede(parede) : '', levar = lista.pecas.filter(p => !tenho.has(p.nome)), gavetas = lista.pecas.filter(p => p.em).map(p => p.em);
        acender([...gavetas.map(g => ({ gaveta: g, nome: ESTOQUE[g].peca })), ...(lista.tambem ?? []).map(g => ({ gaveta: g, nome: g === 'bloco' ? 'Blocos' : g === 'cimento' ? 'Cimento' : 'torneira nova' }))]);
        const foto = `/construcao/foto-${lista.foto}.webp`;
        if (peca.getAttribute('src') !== foto) {
            peca.src = foto;
            peca.alt = lista.alt;
        }
        if (caso === 'parede')
            achar('#erro-medida').textContent = erro;
        const total = criar('p', '', 'total'), linhas = criar('ul'), partes = [criar('h3', lista.titulo)];
        if (lista.antes)
            partes.push(criar('p', lista.antes));
        linhas.append(...lista.pecas.map(linha));
        const valor = criar('output', reais(levar.reduce((s, p) => s + p.preco, 0)));
        total.append(criar('b', 'Total'), valor);
        partes.push(linhas, total, criar('p', lista.depois, 'depois'));
        if (senha) {
            const pronto = criar('div', '', 'pronto'), ver = criar('a', 'Ver a loja separando', 'botao');
            pronto.setAttribute('role', 'status');
            ver.href = '#dentro';
            pronto.append(criar('p', `Sua senha é a ${senha}.`, 'senha'), criar('p', 'É uma demonstração: nada foi enviado.'), ver);
            partes.push(pronto);
        }
        else {
            const b = botao('Separar no balcão', 'botao', () => {
                const p = { titulo: lista.titulo, pecas: levar.filter(x => x.em).map(x => [x.em, x.tira ?? 1]) };
                if (caso === 'parede')
                    p.obra = lista.pecas[0].nome.replace(/.*, /, '');
                senha = separar(p);
                mostrar();
                achar('.pronto a', comanda).focus({ preventScroll: true });
            });
            b.disabled = !!erro;
            partes.push(b);
        }
        trocar(comanda, partes);
    }
    const refazer = () => { senha = 0; mostrar(); };
    frases.addEventListener('change', e => {
        caso = e.target.value;
        abrirFrases(false);
        perguntar();
        refazer();
    });
    const marcada = frases.querySelector('input:checked');
    if (marcada)
        caso = marcada.value;
    perguntar();
    mostrar();
}
