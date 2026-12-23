const VITRINE = '/sorveteria/vitrine/', BALCAO = '/sorveteria/balcao/';
const ESTADOS = {
    cheia: { rotulo: 'Cheia', proximo: 'fim' },
    fim: { rotulo: 'Últimas bolas', proximo: 'vazia' },
    vazia: { rotulo: 'Acabou', proximo: 'cheia' },
};
const FORMATOS = {
    casquinha: { nome: 'Casquinha', max: 3, preco: (n) => [0, 12, 18, 23][n], limite: 'A casquinha aguenta três bolas' },
    meio: { nome: 'Pote 500 ml', max: 2, preco: () => 38, limite: 'No pote de 500 ml cabem dois sabores' },
    litro: { nome: 'Pote 1 litro', max: 3, preco: () => 68, limite: 'No pote de 1 litro cabem três sabores' },
};
const ETAPAS = {
    novo: { rotulo: 'Novo', acao: 'Começar a montar' },
    montando: { rotulo: 'Montando', acao: 'Chamar a senha' },
    pronto: { rotulo: 'Pronto para retirar', acao: 'Entregue' },
};
const achar = (s) => document.querySelector(s);
const marcados = (nome) => [...document.querySelectorAll(`input[name=${nome}]:checked`)].map(i => i.value);
const juntar = (l) => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} e ${l[l.length - 1]}`;
const valor = (i) => i.sabores.length ? FORMATOS[i.formato].preco(i.sabores.length) + i.coberturas.length * 3 : 0;
function criar(tag, texto = '', classe = '') {
    const e = document.createElement(tag);
    e.textContent = texto;
    if (classe)
        e.className = classe;
    return e;
}
export function iniciarLoja() {
    const loja = achar('.loja'), montado = achar('#montado'), itens = achar('#itens'), fila = achar('#fila'), retorno = achar('#retorno');
    const cubas = [...loja.querySelectorAll('.cuba')];
    const nome = (id) => cubas.find(c => c.dataset.sabor === id).dataset.nome;
    const estados = new Map(cubas.map(c => [c.dataset.sabor, c.dataset.sabor === 'pistache' ? 'fim' : 'cheia']));
    const acabou = (id) => estados.get(id) === 'vazia';
    const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let senha = 43, guardados = [], atual = { formato: 'casquinha', sabores: ['manga'], coberturas: [] };
    let pedidos = [
        { senha: 41, etapa: 'montando', itens: [{ formato: 'casquinha', sabores: ['chocolate', 'coco'], coberturas: ['calda de chocolate'] }] },
        { senha: 42, etapa: 'novo', itens: [{ formato: 'litro', sabores: ['limao', 'acai', 'manga'], coberturas: [] }] },
    ];
    const noBalcao = () => marcados('lado')[0] === 'balcao';
    const citar = (ids) => { const t = juntar(ids.map(nome)).toLowerCase(); return t.charAt(0).toUpperCase() + t.slice(1); };
    const descrever = (i) => `${citar(i.sabores)}${i.coberturas.length ? `, com ${juntar(i.coberturas)}` : ''}`;
    function servir(cuba, bola) {
        if (calmo)
            return;
        const a = cuba.getBoundingClientRect(), casa = bola.getBoundingClientRect(), longe = casa.top > innerHeight - 40 || casa.bottom < 40;
        const b = longe ? achar('.resumo').getBoundingClientRect() : casa, lado = longe ? 56 : casa.width, voo = bola.cloneNode();
        const ax = a.left + a.width / 2 - lado / 2, ay = a.top + a.height / 2 - lado / 2, bx = longe ? b.left + 20 : b.left, by = longe ? b.top : b.top;
        voo.className = 'voo';
        voo.style.width = `${lado}px`;
        document.body.append(voo);
        bola.style.opacity = '0';
        const em = (x, y, k, g) => `translate(${x}px,${y}px) scale(${k}) rotate(${g}deg)`;
        voo.animate([
            { transform: em(ax, ay, .35, -14), opacity: 0 },
            { transform: em(ax, ay - 30, .6, -8), opacity: 1, offset: .22 },
            { transform: em((ax + bx) / 2, Math.min(ay, by) - 50, .9, 5), offset: .62 },
            { transform: em(bx, by, 1, 0), opacity: 1 },
        ], { duration: 620, easing: 'cubic-bezier(.35,.05,.3,1)' }).finished.finally(() => { voo.remove(); bola.style.opacity = ''; bola.classList.add('pousa'); });
    }
    function desenharMontado() {
        const { formato, sabores } = atual, casquinha = formato === 'casquinha';
        montado.className = `montado ${casquinha ? 'casquinha' : 'pote'}`;
        montado.dataset.bolas = String(sabores.length);
        const imagem = (arquivo, classe) => Object.assign(new Image(), { src: `${arquivo}.webp`, alt: '', className: classe });
        const { length: n } = atual.coberturas, por = n === 2 ? '-ambas' : n ? (atual.coberturas[0].startsWith('calda') ? '-calda' : '-castanha') : '';
        montado.replaceChildren(imagem(VITRINE + (casquinha ? 'casquinha' : 'pote'), 'base'), ...sabores.map((s, i) => imagem(`${BALCAO}bola-${s}${casquinha && i < sabores.length - 1 ? '' : por}`, `bola b${i}`)));
        if (!casquinha)
            montado.append(criar('span', 'Fim de Tarde', 'rotulo'));
        montado.setAttribute('aria-label', sabores.length ? `${FORMATOS[formato].nome} de ${juntar(sabores.map(nome))}` : `${FORMATOS[formato].nome} sem sabor escolhido`);
    }
    function desenharComanda() {
        const lista = [...guardados, atual];
        itens.replaceChildren(...lista.map((i, k) => {
            const li = criar('li'), texto = criar('div'), aberto = k === lista.length - 1;
            texto.append(criar('b', FORMATOS[i.formato].nome), criar('span', i.sabores.length ? descrever(i) : 'Escolha um sabor na vitrine'));
            li.append(texto, criar('span', i.sabores.length ? `R$ ${valor(i)}` : '', 'preco'));
            if (!aberto || i.sabores.length) {
                const rotulo = aberto ? 'Tirar a última bola' : 'Tirar da comanda', tirar = criar('button', rotulo, 'discreto');
                tirar.type = 'button';
                tirar.addEventListener('click', () => {
                    if (aberto)
                        atual.sabores.pop();
                    else
                        guardados.splice(k, 1);
                    atualizar();
                    ([...itens.querySelectorAll('button')].find(b => b.textContent === rotulo) ?? achar('#enviar')).focus({ preventScroll: true });
                });
                texto.append(tirar);
            }
            return li;
        }));
        const total = `R$ ${lista.reduce((a, i) => a + valor(i), 0)}`;
        achar('#total').textContent = total;
        achar('#resumo').textContent = atual.sabores.length ? `${FORMATOS[atual.formato].nome}: ${citar(atual.sabores)}. ${total}` : `${FORMATOS[atual.formato].nome}: escolha um sabor`;
        achar('#senha').textContent = String(senha);
    }
    function desenharFila() {
        fila.replaceChildren(...pedidos.map(p => {
            const li = criar('li'), { rotulo, acao } = ETAPAS[p.etapa], faltam = p.etapa === 'pronto' ? [] : [...new Set(p.itens.flatMap(i => i.sabores))].filter(acabou);
            li.dataset.etapa = p.etapa;
            const cabeca = criar('p', '', 'cabeca');
            cabeca.append(criar('b', `Senha ${p.senha}`), criar('span', rotulo));
            li.append(cabeca, ...p.itens.map(i => criar('p', `${FORMATOS[i.formato].nome}: ${descrever(i)}`)));
            if (faltam.length)
                li.append(criar('p', `${citar(faltam)} ${faltam.length > 1 ? 'acabaram' : 'acabou'}. Combine a troca com o cliente.`, 'falta'));
            const botao = criar('button', acao, 'botao');
            botao.type = 'button';
            botao.addEventListener('click', () => {
                if (p.etapa === 'pronto')
                    pedidos = pedidos.filter(x => x !== p);
                else
                    p.etapa = p.etapa === 'novo' ? 'montando' : 'pronto';
                desenharFila();
                (fila.querySelector(`[data-senha="${p.senha}"]`) ?? fila.querySelector('button'))?.focus({ preventScroll: true });
            });
            botao.dataset.senha = String(p.senha);
            li.append(botao);
            return li;
        }));
        if (!pedidos.length)
            fila.append(criar('li', 'Nenhum pedido esperando. Volte para o lado do cliente e faça um.', 'vazia'));
    }
    function desenharCubas() {
        const sem = marcados('sem'), balcao = noBalcao(), castanha = achar('input[value="castanha triturada"]');
        castanha.disabled = sem.includes('castanha');
        for (const c of cubas) {
            const id = c.dataset.sabor, estado = estados.get(id), fora = estado === 'vazia', lugar = c.parentElement, aviso = lugar.querySelector('em');
            const contem = c.dataset.contem ? `Contém ${juntar(c.dataset.contem.split(' '))}` : 'Sem leite';
            lugar.dataset.estado = estado;
            aviso.textContent = ESTADOS[estado].rotulo;
            aviso.hidden = !balcao && estado === 'cheia';
            const vezes = balcao ? 0 : atual.sabores.filter(s => s === id).length;
            lugar.querySelector('.vezes')?.remove();
            if (vezes)
                aviso.parentElement.append(criar('span', String(vezes), 'vezes'));
            lugar.classList.toggle('apagada', !balcao && sem.some(x => c.dataset.contem.split(' ').includes(x)));
            c.disabled = !balcao && (fora || lugar.classList.contains('apagada'));
            c.setAttribute('aria-label', balcao ? `${nome(id)}: ${ESTADOS[estado].rotulo.toLowerCase()}. Mudar para ${ESTADOS[ESTADOS[estado].proximo].rotulo.toLowerCase()}` : `${nome(id)}. ${contem}${estado === 'cheia' ? '' : `. ${ESTADOS[estado].rotulo}`}${vezes ? `. No pedido: ${vezes}` : ''}`);
        }
    }
    function atualizar() {
        desenharMontado();
        desenharComanda();
        desenharCubas();
        desenharFila();
    }
    for (const c of cubas)
        c.addEventListener('click', () => {
            const id = c.dataset.sabor;
            if (noBalcao()) {
                estados.set(id, ESTADOS[estados.get(id)].proximo);
                if (acabou(id))
                    atual.sabores = atual.sabores.filter(s => s !== id);
                return atualizar();
            }
            const { max, limite } = FORMATOS[atual.formato];
            if (atual.sabores.length >= max) {
                retorno.textContent = `${limite}. Tire um ou monte mais um pedido.`;
                return;
            }
            retorno.textContent = '';
            atual.sabores.push(id);
            atualizar();
            servir(c, montado.querySelector(`.b${atual.sabores.length - 1}`));
        });
    loja.addEventListener('change', e => {
        const campo = e.target;
        if (campo.name === 'lado')
            loja.classList.toggle('no-balcao', noBalcao());
        if (campo.name === 'formato') {
            atual.formato = campo.value;
            atual.sabores.length = Math.min(atual.sabores.length, FORMATOS[atual.formato].max);
        }
        if (campo.name === 'sem' && campo.checked && campo.value === 'castanha')
            achar('input[value="castanha triturada"]').checked = false;
        if (campo.name === 'cobertura' || campo.name === 'sem')
            atual.coberturas = marcados('cobertura');
        retorno.textContent = '';
        const sem = marcados('sem'), proibido = (id) => cubas.find(c => c.dataset.sabor === id).dataset.contem.split(' ').some(x => sem.includes(x));
        const tirados = atual.sabores.filter(proibido);
        if (tirados.length) {
            atual.sabores = atual.sabores.filter(s => !proibido(s));
            retorno.textContent = `Tirei ${juntar([...new Set(tirados)].map(nome)).toLowerCase()} do pedido por causa do filtro.`;
        }
        atualizar();
    });
    const recomecar = () => {
        atual = { formato: atual.formato, sabores: [], coberturas: [] };
        document.querySelectorAll('input[name=cobertura]').forEach(i => { i.checked = false; });
    };
    achar('#mais').addEventListener('click', () => {
        if (!atual.sabores.length) {
            retorno.textContent = 'Escolha um sabor na vitrine primeiro.';
            return;
        }
        guardados.push(atual);
        recomecar();
        retorno.textContent = 'Guardado na comanda. Pode montar o próximo.';
        atualizar();
    });
    achar('#enviar').addEventListener('click', () => {
        const lista = [...guardados, atual].filter(i => i.sabores.length);
        if (!lista.length) {
            retorno.textContent = 'Escolha um sabor na vitrine primeiro.';
            return;
        }
        pedidos.push({ senha, itens: lista, etapa: 'novo' });
        const ver = criar('button', 'Ver como chega para quem atende', 'discreto');
        ver.type = 'button';
        ver.addEventListener('click', () => {
            const lado = achar('input[value=balcao]');
            lado.click();
            lado.focus({ preventScroll: true });
            loja.scrollIntoView({ block: 'start' });
        });
        retorno.replaceChildren(criar('b', `Senha ${senha}. `), 'Seu pedido entrou na fila. ', ver);
        senha++;
        guardados = [];
        recomecar();
        atualizar();
    });
    mostrarHorario();
    atualizar();
}
function mostrarHorario() {
    const partes = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
    const pegar = (tipo) => partes.find(p => p.type === tipo).value, hora = Number(pegar('hour')), segunda = pegar('weekday') === 'Mon';
    const estado = segunda ? 'Fechado às segundas' : hora >= 13 && hora < 22 ? 'Aberto agora, até as 22h' : hora < 13 ? 'Abre hoje às 13h' : 'Fechado agora';
    achar('#horario').textContent = `${estado}. Terça a domingo, das 13h às 22h`;
}
