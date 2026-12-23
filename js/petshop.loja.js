import { abrirLoja, caixa, enquadrar, mirar } from './petshop.camera.js';
const BANHO = ['Marcado', 'No banho', 'Secando', 'Pronto', 'Tutor avisado'], ACAO_BANHO = ['Chegou, levar ao banho', 'Passar para a secagem', 'Terminar', 'Avisar que pode buscar'];
const HORAS = ['9h', '10h30', '14h', '15h30'], FRETE = 9, FRETE_GRATIS = 150, POUCO = 3;
const reais = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const numero = (v, casas = 1) => v.toLocaleString('pt-BR', { maximumFractionDigits: casas });
const ehGato = (p) => p.bicho === 'gato';
export function porDia(p) {
    const base = (ehGato(p) ? 22 : 31) * p.peso ** .75;
    return Math.round(base * { filhote: 1.3, adulto: 1, castrado: .87, idoso: .85 }[p.fase] / 5) * 5;
}
const dias = (p, kg) => Math.floor(kg * 1000 / porDia(p));
function racao(para, filhote, opcoes) {
    return (p, o) => {
        const cabe = opcoes.map((x, i) => dias(p, x.kg) <= 60 ? i : -1).filter(i => i >= 0), melhor = cabe.length ? cabe[cabe.length - 1] : 0;
        if (p.bicho !== para)
            return { melhor, impede: true, texto: para === 'gato' ? 'É só para gatos. Tem gordura e proteína demais para um cão.' : 'É só para cães. Falta taurina, que o gato precisa receber na comida.' };
        if (filhote !== (p.fase === 'filhote'))
            return { melhor, atencao: true, texto: filhote ? 'É feita para quem ainda cresce. Para a fase do seu pet, engorda.' : 'Filhote precisa de mais energia e cálcio. Veja a ração para filhote.' };
        const d = dias(p, o.kg);
        return { melhor, atencao: d > 60, texto: `Seu pet come cerca de ${porDia(p)} g por dia. Este saco dura ${d} dias.${d > 60 ? ' Aberto, ele perde o frescor antes disso. Leve um menor.' : ''}` };
    };
}
const caoRacao = [{ nome: '1 kg', preco: 32, kg: 1 }, { nome: '3 kg', preco: 84, kg: 3 }, { nome: '10 kg', preco: 229, kg: 10 }, { nome: '15 kg', preco: 319, kg: 15 }];
const filhoteRacao = [{ nome: '1 kg', preco: 36, kg: 1 }, { nome: '3 kg', preco: 94, kg: 3 }, { nome: '10 kg', preco: 259, kg: 10 }];
const gatoRacao = [{ nome: '1 kg', preco: 42, kg: 1 }, { nome: '3 kg', preco: 112, kg: 3 }, { nome: '7,5 kg', preco: 249, kg: 7.5 }];
const granel = [.5, 1, 2, 5].map(kg => ({ nome: kg < 1 ? '500 g' : `${kg} kg`, preco: 26 * kg, kg }));
const porte = (kg) => kg <= 10 ? 0 : kg <= 25 ? 1 : 2;
const PRODUTOS = {
    cao: { nome: 'Ração para cão adulto', setor: 'racao', area: [1286, 302, 98, 88], opcoes: caoRacao, estoque: 14, fala: racao('cao', false, caoRacao) },
    filhote: { nome: 'Ração para cão filhote', setor: 'racao', area: [734, 312, 152, 52], opcoes: filhoteRacao, estoque: 2, fala: racao('cao', true, filhoteRacao) },
    gato: { nome: 'Ração para gato', setor: 'racao', area: [734, 378, 152, 50], opcoes: gatoRacao, estoque: 9, fala: racao('gato', false, gatoRacao) },
    granel: { nome: 'Ração de cão a granel', setor: 'racao', area: [1292, 426, 92, 70], opcoes: granel, estoque: 18, fala: (p, o) => ehGato(p) ? { melhor: 1, impede: true, texto: 'O granel de hoje é só para cães.' } : { melhor: Math.max(0, granel.filter(x => dias(p, x.kg) <= 30).length - 1), texto: `Dura ${dias(p, o.kg)} dias para o seu pet. Pesamos na hora, e o preço final segue a balança.` } },
    sache: { nome: 'Sachê de frango', setor: 'racao', area: [1062, 588, 132, 82], opcoes: [{ nome: '1 un.', preco: 5.5 }, { nome: '6 un.', preco: 30 }, { nome: '12 un.', preco: 57 }], estoque: 36, vence: 12, fala: p => ({ melhor: 1, texto: ehGato(p) ? 'Ajuda o gato que bebe pouca água. Aberto, dura um dia na geladeira.' : 'Misture na ração e reduza um pouco o seco. Aberto, dura um dia na geladeira.' }) },
    guia: { nome: 'Guia de náilon, 1,5 m', setor: 'passeio', area: [36, 352, 210, 98], opcoes: [{ nome: '15 mm', preco: 39 }, { nome: '20 mm', preco: 45 }, { nome: '25 mm', preco: 52 }], estoque: 11, fala: (p, o) => { const m = porte(p.peso), i = [39, 45, 52].indexOf(o.preco); return { melhor: m, atencao: i < m, texto: i < m ? `Fina demais para ${numero(p.peso)} kg: machuca a mão no puxão.` : i > m ? 'Aguenta, mas o mosquetão fica pesado para o seu pet.' : `Largura certa para ${numero(p.peso)} kg.` }; } },
    coleira: { nome: 'Coleira de couro', setor: 'passeio', area: [488, 384, 122, 72], opcoes: [{ nome: 'P, 25 a 35 cm', preco: 69 }, { nome: 'M, 35 a 50 cm', preco: 79 }, { nome: 'G, 50 a 65 cm', preco: 89 }], estoque: 6, fala: (p, o) => {
            const m = p.pescoco + 2, i = [69, 79, 89].indexOf(o.preco), melhor = m <= 35 ? 0 : m <= 50 ? 1 : 2, fora = m < 25 || m > 65;
            return { melhor, impede: fora, atencao: i !== melhor, texto: fora ? 'Não temos esse tamanho em couro.' : i < melhor ? 'Vai apertar. Deixe espaço para dois dedos.' : i > melhor ? 'Vai sobrar, e a cabeça escapa.' : `Pescoço de ${numero(p.pescoco)} cm mais dois dedos de folga: serve.${ehGato(p) ? ' Para gato, prefira fecho que solta sozinho.' : ''}` };
        } },
    bola: { nome: 'Bola de borracha', setor: 'brinquedo', area: [2, 488, 122, 50], opcoes: [{ nome: '5 cm', preco: 14 }, { nome: '6,5 cm', preco: 19 }, { nome: '8 cm', preco: 26 }], estoque: 21, fala: (p, o) => { const m = porte(p.peso), i = [14, 19, 26].indexOf(o.preco); return { melhor: m, impede: i < m, texto: i < m ? 'Pequena demais: pode ser engolida e engasgar.' : i > m ? 'Segura, mas difícil de abocanhar.' : 'Não passa pela garganta e cabe na boca.' }; } },
    pelucia: { nome: 'Pelúcia com apito', setor: 'brinquedo', area: [140, 262, 212, 72], opcoes: [{ nome: 'Uma', preco: 34 }], estoque: 13, fala: () => ({ melhor: 0, texto: 'Se rasgar, recolha: o apito é pequeno e pode ser engolido.' }) },
    corda: { nome: 'Nó de corda', setor: 'brinquedo', area: [570, 452, 88, 30], opcoes: [{ nome: 'Um', preco: 22 }], estoque: 0, fala: () => ({ melhor: 0, texto: 'Bom para puxar junto. Troque quando começar a desfiar.' }) },
    neutro: { nome: 'Xampu neutro, 500 ml', setor: 'higiene', area: [122, 556, 72, 88], opcoes: [{ nome: 'Um', preco: 36 }], estoque: 8, fala: () => ({ melhor: 0, texto: 'Serve para cães e gatos. Enxágue até a água sair limpa.' }) },
    suave: { nome: 'Xampu para filhote, 300 ml', setor: 'higiene', area: [196, 566, 114, 80], opcoes: [{ nome: 'Um', preco: 39 }], estoque: 7, fala: p => ({ melhor: 0, texto: p.fase === 'filhote' ? 'Não arde nos olhos. Banho só depois de liberado pelo veterinário.' : 'Também serve para pele sensível de adulto.' }) },
    pulga: { nome: 'Xampu antipulgas, 300 ml', setor: 'higiene', area: [320, 536, 64, 80], opcoes: [{ nome: 'Um', preco: 48 }], estoque: 5, fala: p => ehGato(p) ? { melhor: 0, impede: true, texto: 'Só para cães. A permetrina desta fórmula é tóxica para gatos.' } : { melhor: 0, atencao: p.fase === 'filhote', texto: p.fase === 'filhote' ? 'Confira a idade mínima com o veterinário.' : 'Deixe agir 5 minutos. Se há gato em casa, separe os dois até secar.' } },
    banho: { nome: 'Banho e tosa', setor: 'banho', area: [604, 476, 262, 206], opcoes: [{ nome: 'Só banho', preco: 0 }, { nome: 'Com higiênica', preco: 20 }, { nome: 'Com tosa', preco: 55 }], estoque: 99, fala: p => ({ melhor: 0, texto: ehGato(p) ? 'Gato vai para a sala silenciosa e seca na toalha.' : `Leva cerca de ${['1 hora', '1 h 15', '1 h 45'][porte(p.peso)]}. Conferimos a pele e avisamos quando terminar.` }) },
};
const rotulo = (id, o) => PRODUTOS[id].opcoes.length > 1 ? `${PRODUTOS[id].nome}, ${o.nome}` : PRODUTOS[id].nome;
const achar = (s) => document.querySelector(s);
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
export function iniciarLoja() {
    const loja = achar('#loja'), alvos = achar('#alvos'), aviso = achar('#aviso');
    const linha = (id, o, qtd = 1) => ({ id, opcao: PRODUTOS[id].opcoes[o], qtd, preco: PRODUTOS[id].opcoes[o].preco, feito: '' });
    let pet = { bicho: 'cao', peso: 12, fase: 'adulto', pescoco: 36 }, setor = 'racao', aberto = 'cao', opcao = 2, hora = '', foco = '', cesta = [], proximo = 119;
    let pedidos = [{ numero: 118, entrega: false, etapa: 'separar', meu: false, linhas: [linha('granel', 2), linha('coleira', 1), linha('corda', 0)] }];
    let banhos = [{ nome: 'Paçoca', hora: '9h', servico: 'Só banho', nota: 'Gato: sala silenciosa, sem soprador', etapa: 2, meu: false }, { nome: 'Breu', hora: '10h30', servico: 'Com tosa', nota: 'Medo do secador: começar longe', etapa: 0, meu: false }];
    let camera = null;
    const naEquipe = () => achar('input[name=lado]:checked').value === 'equipe';
    const produto = () => PRODUTOS[aberto];
    const precoDe = (id, o) => (PRODUTOS[id].setor === 'banho' ? [60, 80, 110][porte(pet.peso)] + (ehGato(pet) ? 30 : 0) + o.preco : o.preco) * (PRODUTOS[id].desconto ? .7 : 1);
    const subtotal = (l) => l.reduce((s, i) => s + (i.feito === 'falta' ? 0 : i.preco * i.qtd), 0);
    const frete = (l, entrega) => entrega && subtotal(l) < FRETE_GRATIS ? FRETE : 0;
    const alertas = (id) => { const p = PRODUTOS[id]; return p.setor === 'banho' ? '' : p.estoque === 0 ? 'Acabou' : p.vence && !p.desconto ? `Vence em ${p.vence} dias` : p.estoque <= POUCO ? `Restam ${p.estoque}` : ''; };
    const visiveis = () => Object.keys(PRODUTOS).filter(id => naEquipe() ? foco ? id === foco : !!alertas(id) : PRODUTOS[id].setor === setor);
    const enquadre = (prop) => {
        if (naEquipe() && !foco && (prop > 1 || !visiveis().length))
            return mirar(768, 432, .86);
        return enquadrar(visiveis().map(id => PRODUTOS[id].area), prop);
    };
    const mover = () => camera?.ir(enquadre);
    function etiquetar() {
        alvos.replaceChildren(...visiveis().map(id => {
            const p = PRODUTOS[id], b = criar('button'), e = criar('span', '', 'preco');
            b.type = 'button';
            b.dataset.id = id;
            if (naEquipe()) {
                e.append(criar('b', p.nome), criar('small', alertas(id) || `${p.estoque} na prateleira`));
                e.classList.toggle('alerta', !!alertas(id));
            }
            else {
                const de = p.setor === 'banho' ? 'a partir de ' : p.opcoes.length > 1 ? 'desde ' : '';
                e.append(criar('b', p.nome), criar('small', p.estoque ? `${de}${reais(precoDe(id, p.opcoes[0]))}` : 'Acabou'));
                b.setAttribute('aria-pressed', String(id === aberto));
            }
            b.append(e);
            return b;
        }));
        if (ultima)
            posicionar(...ultima);
    }
    let ultima = null;
    function posicionar(v, prop) {
        ultima = [v, prop];
        alvos.classList.add('pronta');
        const L = alvos.clientWidth, A = alvos.clientHeight, postas = [];
        for (const b of alvos.children) {
            const c = caixa(v, prop, PRODUTOS[b.dataset.id].area), x = Math.max(0, c.x * L), y = Math.max(0, c.y * A), w = Math.max(44, Math.min(L, c.x2 * L) - x), h = Math.max(44, Math.min(A, c.y2 * A) - y);
            Object.assign(b.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px`, visibility: c.x2 < 0 || c.x > 1 ? 'hidden' : '' });
            const e = b.firstElementChild, le = e.offsetWidth, ae = e.offsetHeight, ex = Math.min(L - le - 8, Math.max(8, x + w / 2 - le / 2));
            const cobre = (ey) => postas.some(q => ex < q.right + 4 && ex + le + 4 > q.left && ey < q.bottom + 4 && ey + ae + 4 > q.top);
            const base = y + h - 6, lugares = [base, y - ae + 6, ...postas.flatMap(q => [q.bottom + 6, q.top - ae - 6])].map(v => Math.min(A - ae - 64, Math.max(56, v))).sort((a, b) => Math.abs(a - base) - Math.abs(b - base));
            const ey = lugares.find(v => !cobre(v)) ?? lugares[0];
            postas.push(new DOMRect(ex, ey, le, ae));
            e.style.translate = `${ex - x}px ${ey - y}px`;
        }
    }
    function desenharProduto() {
        const p = produto(), c = p.fala(pet, p.opcoes[opcao]), banho = p.setor === 'banho';
        achar('#produto').textContent = p.nome;
        achar('#opcoes').replaceChildren(...p.opcoes.map((o, i) => {
            const l = criar('label'), r = criar('input'), s = criar('span', o.nome);
            Object.assign(r, { type: 'radio', name: 'opcao', value: String(i), checked: i === opcao });
            if (i === c.melhor && !banho && !p.fala(pet, o).impede)
                s.append(criar('small', 'indicado'));
            l.append(r, s);
            return l;
        }));
        achar('#opcoes').hidden = p.opcoes.length < 2;
        const t = achar('#conselho');
        t.textContent = c.texto;
        t.classList.toggle('alerta', !!(c.impede || c.atencao));
        achar('#valor').textContent = reais(precoDe(aberto, p.opcoes[opcao]));
        achar('#motivo').textContent = p.desconto ? `30% a menos: vence em ${p.vence} dias` : '';
        achar('#marcar').hidden = !banho;
        const livres = HORAS.filter(h => !banhos.some(b => b.hora === h && b.etapa < 3)), seletor = achar('#hora');
        if (!livres.includes(hora))
            hora = livres[0] ?? '';
        seletor.replaceChildren(...livres.map(h => new Option(h, h, false, h === hora)));
        const b = achar('#por'), meuBanho = banho && banhos.some(x => x.meu);
        b.disabled = !!c.impede || !p.estoque || meuBanho || (banho && !hora);
        b.textContent = meuBanho ? 'Banho já marcado' : !p.estoque ? 'Volta na terça' : c.impede ? 'Não serve para o seu pet' : banho ? 'Marcar o banho' : 'Pôr na cesta';
    }
    function desenharCesta() {
        const meus = pedidos.filter(p => p.meu), entrega = achar('input[name=entrega]:checked').value === 'casa', meuBanho = banhos.find(b => b.meu);
        achar('#cesta').hidden = !cesta.length;
        achar('#cesta-vazia').hidden = !!cesta.length || !!meus.length || !!meuBanho;
        achar('#itens').replaceChildren(...cesta.map((l, i) => {
            const li = criar('li'), q = criar('div', '', 'qtd'), nome = rotulo(l.id, l.opcao);
            const mudar = (d) => { l.qtd += d; if (!l.qtd)
                cesta.splice(i, 1); desenharCesta(); (achar(`#itens li:nth-child(${i + 1}) .qtd button:${d > 0 ? 'last-child' : 'first-child'}`) ?? achar('#por')).focus(); };
            const menos = botao('−', '', () => mudar(-1)), mais = botao('+', '', () => mudar(1));
            menos.setAttribute('aria-label', `Tirar um: ${nome}`);
            mais.setAttribute('aria-label', `Pôr mais um: ${nome}`);
            mais.disabled = l.qtd >= PRODUTOS[l.id].estoque;
            q.append(menos, criar('span', String(l.qtd)), mais);
            li.append(criar('p', nome), q, criar('b', reais(l.preco * l.qtd)));
            return li;
        }));
        const f = frete(cesta, entrega), falta = FRETE_GRATIS - subtotal(cesta);
        achar('#frete').textContent = !entrega ? 'Separamos em cerca de 30 minutos.' : f ? `Entrega ${reais(f)}. Faltam ${reais(falta)} para sair de graça.` : 'Entrega grátis.';
        achar('#total').textContent = reais(subtotal(cesta) + f);
        const caixaMeu = achar('#meu');
        caixaMeu.hidden = !meus.length && !meuBanho;
        const linhas = [];
        for (const meu of meus) {
            const faltou = meu.linhas.filter(l => l.feito === 'falta').map(l => PRODUTOS[l.id].nome.toLowerCase());
            linhas.push(`Pedido ${meu.numero}: ${meu.etapa === 'separar' ? 'separando' : meu.etapa === 'pronto' ? 'conferido' : meu.entrega ? 'saiu para entrega' : 'pode retirar'}. Total ${reais(subtotal(meu.linhas) + frete(meu.linhas, meu.entrega))}.`);
            if (faltou.length)
                linhas.push(`Sem estoque de ${faltou.join(' e ')}. Tiramos do total.`);
        }
        if (meuBanho)
            linhas.push(`Banho às ${meuBanho.hora}: ${meuBanho.etapa === 4 ? 'pode buscar' : BANHO[meuBanho.etapa].toLowerCase()}.`);
        achar('#andamento').replaceChildren(...linhas.map(l => criar('p', l)));
    }
    function abrir(id, mudou = false) {
        aberto = id;
        setor = PRODUTOS[id].setor;
        opcao = produto().fala(pet, produto().opcoes[0]).melhor;
        achar(`input[name=setor][value=${setor}]`).checked = true;
        atualizar();
        if (mudou)
            mover();
    }
    function desenharEquipe() {
        achar('#pedidos').replaceChildren(...pedidos.filter(p => p.etapa !== 'avisado').map(p => {
            const s = criar('section'), ul = criar('ul'), abertos = p.linhas.some(l => !l.feito), temAlgo = p.linhas.some(l => l.feito === 'ok');
            s.append(criar('h4', `Pedido ${p.numero}, ${p.entrega ? 'para entregar' : 'para retirar'}`));
            for (const l of p.linhas) {
                const li = criar('li'), q = PRODUTOS[l.id], fim = (feito) => {
                    l.feito = feito;
                    if (feito === 'ok')
                        q.estoque = Math.max(0, q.estoque - (l.id === 'granel' ? Math.ceil((l.opcao.kg ?? 1) * l.qtd) : l.qtd));
                    else
                        q.estoque = 0;
                    foco = '';
                    atualizar();
                    mover();
                    achar('#titulo-pedidos').focus();
                };
                li.dataset.feito = l.feito;
                li.append(criar('p', `${l.qtd > 1 ? `${l.qtd} × ` : ''}${rotulo(l.id, l.opcao)}`));
                if (l.feito)
                    li.append(criar('small', l.feito === 'ok' ? 'Na sacola' : 'Faltou, saiu do total'));
                else {
                    const a = criar('div', '', 'acoes');
                    a.append(botao('Onde está', 'simples', () => { foco = l.id; atualizar(); mover(); }));
                    if (l.id === 'granel') {
                        const r = criar('label', 'Balança, em gramas '), i = criar('input'), pedidoG = l.opcao.kg * l.qtd * 1000;
                        Object.assign(i, { type: 'number', min: '50', max: '20000', step: '5', value: String(pedidoG + 35), inputMode: 'numeric' });
                        r.append(i);
                        a.append(r, botao('Pesei', 'cheio', () => {
                            const g = Number(i.value);
                            if (!(g > 0) || Math.abs(g - pedidoG) > pedidoG * .1) {
                                aviso.textContent = `Fora do pedido: aceite até 10% a mais ou a menos de ${numero(pedidoG)} g.`;
                                i.focus();
                                return;
                            }
                            l.preco = 26 * g / 1000 / l.qtd * (q.desconto ? .7 : 1);
                            aviso.textContent = `${numero(g)} g, ${reais(l.preco * l.qtd)}. Preço corrigido. Escreva no pacote a validade e a data de hoje.`;
                            fim('ok');
                        }));
                    }
                    else if (q.estoque >= l.qtd)
                        a.append(botao('Pus na sacola', 'cheio', () => fim('ok')));
                    a.append(botao('Não tem', 'simples', () => fim('falta')));
                    li.append(a);
                }
                ul.append(li);
            }
            const b = botao(p.etapa === 'separar' ? 'Conferir e fechar a sacola' : p.entrega ? 'Avisar que saiu para entrega' : 'Avisar que pode retirar', 'cheio', () => {
                p.etapa = p.etapa === 'separar' ? 'pronto' : 'avisado';
                aviso.textContent = p.etapa === 'avisado' ? `Cliente do pedido ${p.numero} avisado.` : '';
                atualizar();
                achar('#titulo-pedidos').focus();
            });
            b.disabled = abertos || !temAlgo;
            s.append(ul, b);
            return s;
        }));
        achar('#sem-pedido').hidden = pedidos.some(p => p.etapa !== 'avisado');
        const cuidar = Object.keys(PRODUTOS).filter(alertas);
        achar('#prateleira').replaceChildren(...cuidar.map(id => {
            const p = PRODUTOS[id], li = criar('li'), t = criar('p'), a = criar('div', '', 'acoes'), vence = !!p.vence && !p.desconto && p.estoque > POUCO;
            t.append(criar('b', `${p.nome}. `), `${alertas(id)}${vence ? `, ${p.estoque} na prateleira` : ''}.`);
            a.append(botao('Onde está', 'simples', () => { foco = id; atualizar(); mover(); }), vence
                ? botao('Baixar 30%', 'cheio', () => { p.desconto = true; foco = ''; aviso.textContent = 'Preço novo na etiqueta da loja. Deixe estes na frente.'; atualizar(); mover(); achar('#titulo-prateleira').focus(); })
                : botao('Repus 12', 'cheio', () => { p.estoque += 12; foco = ''; aviso.textContent = 'Reposto. O que vence antes fica na frente.'; atualizar(); mover(); achar('#titulo-prateleira').focus(); }));
            li.append(t, a);
            return li;
        }));
        achar('#em-ordem').hidden = cuidar.length > 0;
        achar('#banhos').replaceChildren(...banhos.map(b => {
            const li = criar('li'), t = criar('p');
            t.append(criar('b', `${b.hora}, ${b.nome}. `), `${b.servico}. ${b.nota}${b.nota ? '. ' : ''}`, criar('em', BANHO[b.etapa]));
            li.append(t);
            if (b.etapa < 4)
                li.append(botao(ACAO_BANHO[b.etapa], 'simples', () => { b.etapa++; atualizar(); achar('#titulo-banhos').focus(); }));
            return li;
        }));
        achar('#ver-tudo').hidden = !foco;
    }
    function atualizar() {
        const equipe = naEquipe();
        achar('#cliente').hidden = equipe;
        achar('#equipe').hidden = !equipe;
        achar('.setores').hidden = equipe;
        achar('#pescoco-linha').hidden = setor !== 'passeio';
        if (equipe)
            desenharEquipe();
        else {
            desenharProduto();
            desenharCesta();
        }
        const novos = pedidos.filter(p => p.meu && p.etapa === 'separar').length + banhos.filter(b => b.meu && !b.etapa).length;
        achar('#novos').textContent = novos && !equipe ? String(novos) : '';
        etiquetar();
    }
    alvos.addEventListener('click', e => {
        const id = e.target.closest('button')?.dataset.id;
        if (!id)
            return;
        if (naEquipe()) {
            foco = foco ? '' : id;
            atualizar();
            mover();
            return;
        }
        abrir(id);
        achar(`#alvos [data-id=${id}]`).focus({ preventScroll: true });
        const painel = achar('#produto').getBoundingClientRect();
        if (painel.top > innerHeight - 160)
            achar('#cliente').scrollIntoView({ block: 'start' });
    });
    for (const i of loja.querySelectorAll('input[name=setor]'))
        i.addEventListener('change', () => abrir(Object.keys(PRODUTOS).find(id => PRODUTOS[id].setor === i.value && PRODUTOS[id].estoque > 0 && !PRODUTOS[id].fala(pet, PRODUTOS[id].opcoes[PRODUTOS[id].fala(pet, PRODUTOS[id].opcoes[0]).melhor]).impede) ?? 'cao', true));
    for (const i of loja.querySelectorAll('input[name=lado]'))
        i.addEventListener('change', () => { foco = ''; aviso.textContent = ''; atualizar(); mover(); });
    achar('#opcoes').addEventListener('change', e => { opcao = Number(e.target.value); desenharProduto(); achar(`#opcoes input[value="${opcao}"]`).focus(); });
    achar('#pet').addEventListener('change', e => {
        const c = e.target, antes = pet.bicho;
        pet = { ...pet, bicho: achar('#bicho').value, fase: achar('#fase').value };
        if (pet.bicho !== antes) {
            pet.peso = ehGato(pet) ? 4 : 12;
            pet.pescoco = ehGato(pet) ? 24 : 36;
        }
        else {
            if (c.id === 'peso')
                pet.peso = Math.min(80, Math.max(1, Number(c.value) || pet.peso));
            if (c.id === 'pescoco')
                pet.pescoco = Math.min(80, Math.max(15, Number(c.value) || pet.pescoco));
        }
        achar('#peso').value = String(pet.peso);
        achar('#pescoco').value = String(pet.pescoco);
        if (setor === 'racao' && pet.bicho !== antes)
            aberto = ehGato(pet) ? 'gato' : 'cao';
        opcao = produto().fala(pet, produto().opcoes[0]).melhor;
        atualizar();
    });
    achar('#hora').addEventListener('change', e => { hora = e.target.value; });
    achar('#por').addEventListener('click', () => {
        const p = produto(), o = p.opcoes[opcao];
        if (p.setor === 'banho') {
            banhos = [...banhos, { nome: 'Seu pet', hora, servico: o.nome, nota: `${ehGato(pet) ? 'Gato, sala silenciosa' : 'Cão'}, ${numero(pet.peso)} kg`, etapa: 0, meu: true }].sort((a, b) => parseFloat(a.hora.replace('h', '.')) - parseFloat(b.hora.replace('h', '.')));
            aviso.textContent = 'Banho marcado. Chegue 5 minutos antes.';
        }
        else {
            const igual = cesta.find(l => l.id === aberto && l.opcao === o), preco = precoDe(aberto, o), naCesta = cesta.filter(l => l.id === aberto).reduce((s, l) => s + l.qtd, 0);
            if (naCesta >= p.estoque) {
                aviso.textContent = `Só temos ${p.estoque} na prateleira.`;
                return;
            }
            if (igual)
                igual.qtd++;
            else
                cesta.push({ id: aberto, opcao: o, qtd: 1, preco, feito: '' });
            aviso.textContent = `${p.nome} na cesta.`;
        }
        atualizar();
    });
    for (const i of loja.querySelectorAll('input[name=entrega]'))
        i.addEventListener('change', desenharCesta);
    achar('#fechar').addEventListener('click', () => {
        pedidos = [...pedidos, { numero: proximo++, linhas: cesta, entrega: achar('input[name=entrega]:checked').value === 'casa', etapa: 'separar', meu: true }];
        cesta = [];
        aviso.textContent = 'Pedido enviado para a equipe separar.';
        atualizar();
        achar('#titulo-meu').focus();
    });
    achar('#ver-equipe').addEventListener('click', () => { const r = achar('input[name=lado][value=equipe]'); r.checked = true; atualizar(); mover(); loja.scrollIntoView(); r.focus({ preventScroll: true }); });
    achar('#ver-tudo').addEventListener('click', () => { foco = ''; atualizar(); mover(); });
    atualizar();
    const tela = achar('#vitrine');
    new IntersectionObserver((e, o) => {
        if (!e[e.length - 1].isIntersecting)
            return;
        o.disconnect();
        const gl = tela.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: true });
        if (!gl) {
            loja.classList.add('sem-foto');
            return;
        }
        abrirLoja(gl, posicionar).then(c => { camera = c; mover(); });
    }, { rootMargin: '100% 0px' }).observe(tela);
}
