import { FioDaPagina, amostrar } from './advocacia.fio.js';
import { achar, criar, dataCurta, trocar } from './advocacia.pagina.js';
import { contarPrazo, utc } from './advocacia.prazo.js';
const CLIENTES = ['Edifício Acácias', 'Imobiliária Porto Novo', 'Padaria Três Marias'];
const PASTAS = [
    { id: 'caucao', nome: 'Caução não devolvida', area: 'Locação', conflito: 'nada', falta: 'Laudo da vistoria de entrada', passo: 'Marcar a conversa', feito: 'Conversa na segunda, 10h' },
    { id: 'condominio', nome: 'Cobrança de condomínio', area: 'Condomínio', conflito: 'cliente', falta: 'Não abrir os papéis', passo: 'Avisar que não pode atender', feito: 'Avisado hoje' },
    { id: 'inventario', nome: 'Inventário com sítio', area: 'Sucessões', conflito: 'nada', falta: 'Matrícula do imóvel e CCIR', passo: 'Pedir a lista de herdeiros', feito: 'Lista pedida hoje' },
    { id: 'rescisao', nome: 'Rescisão sem pagamento', area: 'Trabalho', conflito: 'nome', pendente: 'Falta o CNPJ da empresa', falta: 'Extrato do FGTS', passo: 'Pedir o CNPJ', feito: 'CNPJ pedido hoje' },
];
const SEMANA = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const simples = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const ehCliente = (nome) => { const n = simples(nome); return n.length > 3 && CLIENTES.some(c => simples(c).includes(n) || n.includes(simples(c))); };
const curta = (d) => dataCurta(d.getUTCDate(), d.getUTCMonth() + 1), comDia = (d) => `${SEMANA[d.getUTCDay()]}, ${curta(d)}`;
export function iniciarEscritorio() {
    const pastas = [...PASTAS.map(p => ({ ...p }))], corpo = achar('#pastas'), recado = achar('#recado-escritorio');
    const botao = (texto, chave, aoClicar) => { const b = criar('button', texto, 'acao'); b.type = 'button'; b.dataset.chave = chave; b.onclick = aoClicar; return b; };
    const celula = (rotulo, conteudo) => { const td = criar('td'); td.setAttribute('role', 'cell'); if (rotulo)
        td.dataset.n = rotulo; td.append(conteudo); return td; };
    const linhaDaPasta = (p) => {
        const tr = criar('tr', '', p.conflito === 'cliente' ? 'para' : ''), nome = criar('th', p.nome);
        tr.setAttribute('role', 'row');
        nome.setAttribute('role', 'rowheader');
        nome.scope = 'row';
        const conflito = p.conflito === 'nada' ? 'Nada encontrado' : p.conflito === 'cliente' ? criar('strong', 'A outra parte já é cliente') : p.conflito === 'nome' ? p.pendente : botao(`Conferir “${p.outra}”`, `conferir-${p.id}`, () => {
            const cliente = ehCliente(p.outra);
            Object.assign(p, cliente ? { conflito: 'cliente', falta: 'Não abrir os papéis', passo: 'Avisar que não pode atender', feito: 'Avisado hoje' } : { conflito: 'nada', passo: 'Marcar a conversa', feito: 'Conversa marcada' });
            mostrar(cliente ? `${p.outra} já é cliente. O escritório não pode atender os dois lados.` : `Nenhum cliente com o nome ${p.outra}. Pode atender.`);
        });
        const passo = p.pronto ? criar('span', p.feito, 'feito') : p.conflito === 'conferir' ? 'Conferir o conflito primeiro' : botao(p.passo, `passo-${p.id}`, () => { p.pronto = true; mostrar(`${p.nome}: ${p.feito.toLowerCase()}.`); });
        tr.append(nome, celula('', p.area), celula('Conflito', conflito), celula(p.conflito === 'cliente' ? '' : 'Falta', p.falta), celula('', passo));
        return tr;
    };
    function mostrar(aviso = '') { trocar(corpo, pastas.map(linhaDaPasta)); recado.textContent = aviso; }
    document.addEventListener('pedido-de-conversa', e => {
        const { outraParte, falta, como, periodo } = e.detail, antiga = pastas.findIndex(p => p.id === 'sua');
        if (antiga >= 0)
            pastas.splice(antiga, 1);
        pastas.unshift({ id: 'sua', nome: 'O pedido que você fez', area: 'Definir na conversa', conflito: outraParte ? 'conferir' : 'nome', outra: outraParte, pendente: 'Falta o nome da outra parte', falta: falta || 'Nada', passo: 'Pedir o nome', feito: 'Nome pedido hoje' });
        mostrar(`Chegou um pedido: conversa ${como}, ${periodo}.`);
    });
    mostrar();
    iniciarPrazo();
}
function iniciarPrazo() {
    const regua = achar('#regua'), tela = achar('#fio-prazo'), marcas = achar('#marcas'), saida = achar('#saida'), form = achar('#prazo'), titulo = achar('#titulo-prazo'), resumo = achar('#resumo-prazo');
    const estreito = matchMedia('(max-width:960px)'), fio = new FioDaPagina(tela, estreito.matches ? 6 : 7);
    let prazo, deitado = true;
    const passosEmPe = ({ saida, publicacao, dias, vence }) => {
        const p = [[curta(saida), 'Sai no Diário'], [curta(publicacao), 'Conta como publicado']], contam = dias.filter(d => d.conta), para = dias.findIndex(d => d.tipo === 'recesso');
        const antes = para < 0 ? 0 : Math.max(0, ...dias.slice(0, para).map(d => d.conta));
        if (!(para >= 0 && !antes))
            p.push([curta(contam[0].data), 'Dia 1']);
        if (para >= 0) {
            if (antes > 1)
                p.push([curta(contam[antes - 1].data), `Dia ${antes}`]);
            p.push(['20 dez a 20 jan', 'Prazo parado', true]);
            if (antes + 1 < contam.length)
                p.push([curta(contam[antes].data), `Dia ${antes + 1}`]);
        }
        p.push([curta(vence), `Dia ${contam.length}: vence`]);
        return p;
    };
    const desenhar = (animar = true) => {
        if (!prazo)
            return;
        const virou = deitado === estreito.matches, W = regua.clientWidth;
        deitado = !estreito.matches;
        if (!deitado) {
            regua.style.height = '';
            const lista = criar('ol');
            for (const [quando, oque, parado] of passosEmPe(prazo)) {
                const li = criar('li', '', parado ? 'parado' : '');
                li.append(criar('span', quando), criar('b', oque));
                lista.append(li);
            }
            marcas.replaceChildren(lista);
            const topo = regua.getBoundingClientRect().top, H = regua.clientHeight, para = lista.querySelector('.parado')?.getBoundingClientRect();
            const y = para ? para.top - topo : 0;
            void fio.passar(amostrar(para ? `M 14 0 L 14 ${y - 4} C 14 ${y + 20} 32 ${y + 18} 32 ${y + 40} S 14 ${y + 64} 14 ${y + 88} L 14 ${H - 26}` : `M 14 0 L 15 ${H / 2} L 14 ${H - 26}`, 700), animar && !virou);
            return;
        }
        const { dias, saida: d0, primeiro, vence } = prazo, soltos = dias.filter(d => d.tipo !== 'recesso'), temRecesso = soltos.length < dias.length, lr = temRecesso ? Math.min(300, W * .22) : 0, w = Math.min(66, (W - lr) / soltos.length);
        const meio = new Map(), pecas = [];
        let x = 0, xr = -1;
        const por = (classe, onde, larga = 0, texto = '') => { const e = criar('div', texto, classe); e.style.left = `${onde.toFixed(1)}px`; if (larga)
            e.style.width = `${larga.toFixed(1)}px`; pecas.push(e); return e; };
        for (const { data, tipo, conta } of dias) {
            if (tipo === 'recesso') {
                if (xr < 0) {
                    xr = x;
                    por('recesso', x, lr, lr < 210 ? 'parado' : '20 dez a 20 jan: parado');
                    x += lr;
                }
                continue;
            }
            const e = por(`dia ${tipo}${+data === +vence ? ' vence' : ''}`, x, w, String(data.getUTCDate()));
            if (conta)
                e.append(criar('u', String(conta)));
            meio.set(+data, x + w / 2);
            x += w;
        }
        const notas = [], nota = (data, forte, fim = false) => { const e = por(`nota${fim ? ' encostada' : ''}`, meio.get(+data)); e.append(criar('b', forte), comDia(data)); notas.push(e); };
        const a = meio.get(+primeiro), z = meio.get(+vence), volta = temRecesso ? dias.find(d => d.conta && d.data > dias.find(o => o.tipo === 'recesso').data) : undefined;
        nota(d0, 'Sai no Diário');
        if (+primeiro !== +vence)
            nota(primeiro, 'Dia 1');
        if (volta && +volta.data !== +vence && +volta.data !== +primeiro)
            nota(volta.data, `Volta no dia ${volta.conta}`);
        nota(vence, 'Vence', z > W - 130);
        marcas.replaceChildren(...pecas);
        const lugares = notas.map(e => e.getBoundingClientRect()), linhas = [];
        lugares.forEach((r, i) => { let l = 0; while (linhas.some((o, k) => o === l && r.left < lugares[k].right + 14 && lugares[k].left < r.right + 14))
            l++; linhas.push(l); notas[i].style.top = `${196 + l * 52}px`; });
        regua.style.height = `${250 + Math.max(...linhas) * 52}px`;
        const y = 110, ini = Math.max(a, xr - w / 2);
        const caminho = xr >= 0 && a < xr ? `M ${a} ${y + 14} L ${a} ${y} L ${ini} ${y - 1} C ${xr + 40} ${y - 2} ${xr + 40} 26 ${xr + lr / 2} 26 S ${xr + lr - 40} ${y - 2} ${meio.get(+volta.data)} ${y} L ${z} ${y} L ${z} ${y + 14}` : `M ${a} ${y + 14} L ${a} ${y} L ${z} ${y} L ${z} ${y + 14}`;
        void fio.passar(amostrar(caminho, 900), animar && !virou);
    };
    const calcular = (animar = true) => {
        const [a, m, d] = saida.value.split('-').map(Number), quantos = Number(new FormData(form).get('dias')), r = a ? contarPrazo(utc(a, m, d), quantos) : 'Escolha a data em que saiu no Diário.';
        const erro = typeof r === 'string';
        resumo.classList.toggle('erro', erro);
        regua.classList.toggle('velha', erro);
        if (erro) {
            resumo.textContent = r;
            return;
        }
        prazo = r;
        titulo.textContent = `Prazo de ${quantos} dias úteis, contado no fio`;
        resumo.textContent = `Saiu na ${comDia(r.saida)}. O dia 1 é ${comDia(r.primeiro)}. Vence na ${comDia(r.vence)}.`;
        desenhar(animar);
    };
    form.addEventListener('input', () => calcular());
    form.addEventListener('submit', e => e.preventDefault());
    calcular(false);
    let largura = regua.clientWidth;
    new ResizeObserver(() => { if (largura === regua.clientWidth)
        return; largura = regua.clientWidth; desenhar(false); }).observe(regua);
    void document.fonts.ready.then(() => desenhar(false));
}
