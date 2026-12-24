import { amostrar, FioDaPagina } from './advocacia.fio.js';
import { achar, criar, dataCurta, trocar } from './advocacia.pagina.js';
const PAPEIS = [
    [/vistori/, 'Laudo', 'Peça a cópia a quem alugou ou à imobiliária.'],
    [/chave/, 'Recibo de entrega das chaves', 'Peça por escrito a quem recebeu.'],
    [/avis|notific|carta/, 'Aviso com o recebido', 'Procure a via assinada ou o comprovante do correio.'],
    [/contrat|assin|alugu/, 'Contrato', 'Peça a cópia à outra parte ou à imobiliária.'],
    [/cau[cç]|deposit|pagu|paguei|transfer|boleto|pix|compr/, 'Comprovante do pagamento', 'Fica no aplicativo ou na agência do banco.'],
    [/infiltra|quebr|mofo|vaz|mancha|estrag|bat(i|eu)|acident|defeito/, 'Foto com data', 'Procure na galeria do celular ou na conversa em que ela foi enviada.'],
    [/demit|sal[aá]rio|f[eé]rias|trabalh|hora extra/, 'Holerites e carteira de trabalho', 'Os registros aparecem na Carteira de Trabalho Digital.'],
    [/mensag|cobrei|convers|reclam|combin|pedi|falei|liguei|prome/, 'Conversa completa, com datas', 'Exporte a conversa inteira, não só o trecho.'],
];
const combinar = (texto) => { const p = PAPEIS.find(([r]) => r.test(texto.toLowerCase())); return { papel: p?.[1] ?? 'Papel com data', onde: p?.[2] ?? 'Vale recibo, mensagem, foto ou e-mail.' }; };
const EXEMPLO = [
    { dia: 10, mes: 2, ano: 2025, texto: 'Assinei o contrato', papel: 'Contrato de locação', onde: 'Peça a cópia a quem alugou ou à imobiliária.', tem: 'tenho' },
    { dia: 10, mes: 2, ano: 2025, texto: 'Depositei a caução', papel: 'Comprovante do depósito', onde: 'Fica no aplicativo ou na agência do banco.', tem: 'tenho' },
    { dia: 10, mes: 2, ano: 2025, texto: 'Vistoria de entrada', papel: 'Laudo', onde: 'Peça a cópia a quem alugou ou à imobiliária.', tem: 'falta' },
    { dia: 5, mes: 11, ano: 2025, texto: 'Apareceu a infiltração', papel: 'Foto com data', onde: 'Procure na galeria do celular ou na conversa em que ela foi enviada.', tem: 'tenho' },
    { dia: 18, mes: 11, ano: 2025, texto: 'Cobrei o conserto de novo', papel: 'Conversa completa, com datas', onde: 'Exporte a conversa inteira, não só o trecho.', tem: 'tenho' },
    { dia: 1, mes: 4, ano: 2026, texto: 'Entreguei as chaves', papel: 'Recibo de entrega das chaves', onde: 'Peça por escrito a quem recebeu.', tem: 'tenho' },
];
const LEMBRANCA = { texto: 'Avisei por escrito que ia sair', dia: 2, mes: 3, ano: 2026 };
const plural = (n, um, mais) => `${n} ${n === 1 ? um : mais}`;
export function iniciarAtendimento() {
    const form = achar('#contar'), oque = achar('#oque'), dia = achar('#dia'), mes = achar('#mes'), ano = achar('#ano');
    const lista = achar('#lista'), linha = achar('.linha'), tela = achar('#fio-fatos'), soma = achar('#soma'), recado = achar('#recado'), dica = achar('#dica'), erro = achar('#erro-fato');
    const pedir = achar('#pedir'), conversa = achar('#conversa'), pronto = achar('#pedido-pronto'), recomecar = achar('#recomecar');
    const estreito = matchMedia('(max-width:820px)'), fio = new FioDaPagina(tela, estreito.matches ? 6 : 7), hoje = new Date();
    let proximo = 1, novo = 0, exemplo = true, fatos = EXEMPLO.map(f => ({ ...f, id: proximo++ }));
    for (let a = hoje.getFullYear(); a > hoje.getFullYear() - 40; a--)
        ano.append(new Option(String(a), String(a)));
    const preencher = ({ texto, dia: d, mes: m, ano: a }) => { oque.value = texto; dia.value = d ? String(d) : ''; mes.value = String(m); ano.value = String(a); aconselhar(); };
    const aconselhar = () => { dica.textContent = oque.value.trim() ? `Costuma ajudar: ${combinar(oque.value).papel.toLowerCase()}.` : ''; };
    const passarFio = (animar = true) => {
        const itens = [...lista.querySelectorAll('.fato')], x = estreito.matches ? 30 : 40, fim = tela.clientHeight - 8;
        let y0 = estreito.matches ? 22 : -6, d = estreito.matches ? `M ${x + 13} 5 C ${x + 2} 3 ${x - 5} 12 ${x} ${y0} ` : `M ${x + 3} ${y0} `;
        itens.forEach((e, i) => {
            const y = e.offsetTop + e.querySelector('time').offsetTop - tela.offsetTop + 13, dx = i % 2 ? 1.6 : -1.6;
            d += `C ${x + dx} ${y0 + 20} ${x - dx} ${y - 30} ${x} ${y - 9} ${fatos[i].tem === 'tenho' ? `C ${x + 3} ${y + 7} ${x + 19} ${y + 11} ${x + 19} ${y} S ${x + 2} ${y - 7} ${x} ${y + 9} ` : `L ${x} ${y + 9} `}`;
            y0 = y + 9;
        });
        d += `C ${x} ${y0 + 40} ${x - 4} ${fim - 80} ${x - 5} ${fim - 54} S ${x - 14} ${fim - 18} ${x + 2} ${fim}`;
        void fio.passar(amostrar(d, 900), animar);
    };
    const linhaDoFato = (f) => {
        const li = criar('li', '', `fato${f.tem === 'tenho' ? '' : ' falta'}${f.id === novo ? ' novo' : ''}`), papel = criar('button', '', 'papel'), tirar = criar('button', 'Tirar', 'tirar');
        li.dataset.id = String(f.id);
        papel.type = tirar.type = 'button';
        papel.dataset.chave = `papel-${f.id}`;
        tirar.dataset.chave = `tirar-${f.id}`;
        papel.append(`${f.papel}: `, criar('u', f.tem), f.tem === 'tenho' ? '' : `. ${f.onde}`);
        papel.title = f.tem === 'tenho' ? 'Marcar que falta' : 'Marcar que tenho';
        papel.onclick = () => { f.tem = f.tem === 'tenho' ? 'falta' : 'tenho'; novo = 0; mostrar(); };
        tirar.setAttribute('aria-label', `Tirar do fio: ${f.texto}`);
        tirar.onclick = () => { fatos = fatos.filter(o => o !== f); novo = 0; mostrar(); recado.textContent = `${f.texto} saiu do fio.`; };
        li.append(criar('time', dataCurta(f.dia, f.mes, f.ano)), criar('p', f.texto), papel, tirar);
        return li;
    };
    function mostrar() {
        const antes = new Map([...lista.querySelectorAll('.fato')].map(e => [e.dataset.id, e.getBoundingClientRect().top]));
        fatos.sort((a, b) => a.ano - b.ano || a.mes - b.mes || (a.dia ?? 32) - (b.dia ?? 32) || a.id - b.id);
        trocar(lista, fatos.length ? fatos.map(linhaDoFato) : [criar('li', 'O fio está solto. Conte o primeiro fato, qualquer um.', 'vazio')]);
        const tenho = fatos.filter(f => f.tem === 'tenho').length, buscar = fatos.length - tenho;
        soma.replaceChildren(criar('span', `Para levar: ${plural(tenho, 'papel', 'papéis')}.`), criar('span', `Para buscar: ${buscar}.`));
        pedir.disabled = !fatos.length;
        recomecar.textContent = exemplo ? 'Limpar e contar a minha história' : 'Voltar ao exemplo';
        if (antes.size && !matchMedia('(prefers-reduced-motion: reduce)').matches)
            for (const e of lista.querySelectorAll('.fato')) {
                const y = antes.get(e.dataset.id), agora = e.getBoundingClientRect().top;
                if (y === undefined)
                    e.animate([{ opacity: 0, transform: 'translateX(28px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.7,.2,1)' });
                else if (Math.abs(y - agora) > 1)
                    e.animate([{ transform: `translateY(${y - agora}px)` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.7,.2,1)' });
            }
        passarFio();
    }
    form.addEventListener('submit', e => {
        e.preventDefault();
        const texto = oque.value.trim(), m = Number(mes.value), a = Number(ano.value), d = dia.value ? Number(dia.value) : null, ultimo = new Date(a, m, 0).getDate();
        const problema = !texto ? 'Escreva o que aconteceu.' : d && d > ultimo ? `Esse mês vai até o dia ${ultimo}.` : new Date(a, m - 1, d ?? 1) > hoje ? 'Essa data ainda não chegou. Confira o mês e o ano.' : '';
        erro.textContent = problema;
        oque.setAttribute('aria-invalid', String(!texto));
        if (problema) {
            (texto ? dia : oque).focus();
            return;
        }
        const f = { id: proximo++, dia: d, mes: m, ano: a, texto: texto[0].toUpperCase() + texto.slice(1), ...combinar(texto), tem: new FormData(form).get('tem') };
        fatos.push(f);
        novo = f.id;
        mostrar();
        const i = fatos.indexOf(f), junto = i ? `depois de “${fatos[i - 1].texto}”` : 'no começo do fio';
        recado.textContent = `Entrou ${junto}.`;
        oque.value = '';
        dia.value = '';
        aconselhar();
        if (estreito.matches)
            lista.querySelector('.novo')?.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
        else
            oque.focus({ preventScroll: true });
    });
    oque.addEventListener('input', () => { aconselhar(); erro.textContent = ''; oque.removeAttribute('aria-invalid'); });
    recomecar.addEventListener('click', () => {
        exemplo = !exemplo;
        novo = 0;
        erro.textContent = '';
        recado.textContent = '';
        fatos = exemplo ? EXEMPLO.map(f => ({ ...f, id: proximo++ })) : [];
        if (exemplo)
            preencher(LEMBRANCA);
        else {
            oque.value = '';
            dia.value = '';
            aconselhar();
        }
        fecharConversa();
        mostrar();
        oque.focus({ preventScroll: true });
    });
    const fecharConversa = () => { conversa.hidden = pronto.hidden = true; pedir.hidden = false; pedir.setAttribute('aria-expanded', 'false'); };
    pedir.addEventListener('click', () => { conversa.hidden = false; pedir.hidden = true; pedir.setAttribute('aria-expanded', 'true'); passarFio(false); conversa.querySelector('input').focus({ preventScroll: true }); conversa.scrollIntoView({ block: 'nearest' }); });
    conversa.addEventListener('submit', e => {
        e.preventDefault();
        const d = new FormData(conversa), falta = fatos.find(f => f.tem !== 'tenho');
        const pedido = { fatos: fatos.length, papeis: fatos.filter(f => f.tem === 'tenho').length, falta: falta ? falta.papel === 'Laudo' ? 'Laudo da vistoria de entrada' : falta.papel : '', outraParte: String(d.get('outra')).trim(), como: String(d.get('como')), periodo: String(d.get('periodo')) };
        document.dispatchEvent(new CustomEvent('pedido-de-conversa', { detail: pedido }));
        conversa.hidden = true;
        pronto.hidden = false;
        achar('#pedido-resumo').textContent = `${plural(pedido.fatos, 'fato', 'fatos')} em ordem e ${plural(pedido.papeis, 'papel', 'papéis')}. Conversa ${pedido.como}, ${pedido.periodo}.`;
        achar('#pedido-pronto h3').focus({ preventScroll: true });
        passarFio(false);
    });
    achar('#refazer').addEventListener('click', () => { fecharConversa(); passarFio(false); pedir.focus({ preventScroll: true }); });
    preencher(LEMBRANCA);
    mostrar();
    let largura = 0, altura = 0;
    new ResizeObserver(() => { if (largura === linha.clientWidth && altura === linha.clientHeight)
        return; const animar = largura === linha.clientWidth; largura = linha.clientWidth; altura = linha.clientHeight; passarFio(animar); }).observe(linha);
}
