import { calcular, frete, numero, peso, reais, soma } from './construcao.calculo.js';
const VEDA = { em: 'O3', nome: 'Veda-rosca 18 mm x 10 m', preco: 6.5, tira: 1, casa: true };
const BROCA = { em: 'N2', nome: 'Broca de 8 mm', preco: 14, tira: 1, casa: true };
const TORNEIRA = { '1/2': { em: 'M2', nome: 'Torneira de 1/2', preco: 48, tira: 1 }, '3/4': { em: 'O2', nome: 'Torneira de 3/4', preco: 56, tira: 1 } };
export const SITUACOES = {
    torneira: {
        frase: 'A torneira pinga',
        dica: { titulo: 'Meça a rosca antes de sair', texto: 'Do lado de fora, 1/2 mede 21 mm e 3/4 mede 26 mm. Na dúvida, traga a peça.' },
        perguntas: [{ id: 'rosca', texto: 'Rosca', opcoes: [['1/2', '1/2'], ['3/4', '3/4'], ['?', 'Não sei']] }, { id: 'troca', texto: 'O que trocar', opcoes: [['vedante', 'Só o vedante'], ['inteira', 'A torneira inteira']] }],
        lista({ rosca, troca }) {
            const base = { titulo: 'Torneira que pinga', antes: 'Antes de abrir, feche o registro.', foto: 'torneira', alt: 'Torneira de jardim sobre papel pardo' };
            const nova = TORNEIRA[rosca === '3/4' ? '3/4' : '1/2'];
            if (troca === 'inteira')
                return { ...base, pecas: [nova, VEDA], depois: rosca === '?' ? 'A de 1/2 é a mais comum. Traga a velha: se for 3/4, trocamos no balcão.' : 'Passe o veda-rosca no sentido do aperto, para ele não soltar ao rosquear.' };
            if (rosca === '?')
                return { ...base, pecas: [{ em: 'N6', nome: 'Vedante de 1/2', preco: 1.5, tira: 1 }, { em: 'N7', nome: 'Vedante de 3/4', preco: 2, tira: 1 }, VEDA], depois: 'Leve um de cada e devolva, sem uso, o que não servir.' };
            return {
                ...base, tambem: [nova.em], pecas: [{ em: rosca === '3/4' ? 'N7' : 'N6', nome: `Vedante de ${rosca}, dois. Um fica de reserva.`, preco: rosca === '3/4' ? 4 : 3, tira: 2 }, VEDA],
                depois: `Trocou e ainda pinga? A sede gastou. Aí é torneira nova: gaveta ${nova.em}, ${reais(nova.preco)}.`,
            };
        },
    },
    pia: {
        frase: 'Vaza embaixo da pia',
        perguntas: [{ id: 'onde', texto: 'Onde está molhando?', opcoes: [['sifao', 'No sifão'], ['flexivel', 'No flexível']] }],
        lista: ({ onde }) => onde === 'flexivel'
            ? { titulo: 'Vaza embaixo da pia', antes: 'Antes de soltar, feche o registro.', pecas: [{ em: 'L6', nome: 'Flexível de 1/2, 40 cm', preco: 22.9, tira: 1 }], depois: 'O anel de borracha já veda. Na porca do flexível não vai veda-rosca.', foto: 'flexivel', alt: 'Flexível de malha de aço sobre papel pardo' }
            : { titulo: 'Vaza embaixo da pia', antes: 'Antes de soltar, ponha um balde embaixo.', pecas: [{ em: 'L2', nome: 'Sifão sanfonado universal', preco: 14.9, tira: 1 }], depois: 'Vale para pia e lavatório. Aperte a porca com a mão, sem chave.', foto: 'sifao', alt: 'Sifão sanfonado branco sobre papel pardo' },
    },
    descarga: {
        frase: 'A descarga não para',
        perguntas: [{ id: 'ladrao', texto: 'A água passa do ladrão da caixa?', opcoes: [['nao', 'Não passa'], ['sim', 'Passa']] }],
        lista: ({ ladrao }) => ladrao === 'sim'
            ? { titulo: 'A descarga não para', antes: 'Antes de comprar, tente baixar a boia.', pecas: [{ em: 'M4', nome: 'Torneira de boia para caixa', preco: 28.9, tira: 1 }], depois: 'Regule para a água parar uns 2 cm abaixo do ladrão.', foto: 'boia', alt: 'Torneira de boia com esfera azul sobre papel pardo' }
            : { titulo: 'A descarga não para', antes: 'Antes de abrir a caixa, feche o registro.', pecas: [{ em: 'M9', nome: 'Vedação do fundo da caixa', preco: 12, tira: 1 }], depois: 'Se a água passasse do ladrão, o defeito seria na torneira de boia.', foto: 'descarga', alt: 'Vedação de caixa de descarga e anel vermelho sobre papel pardo' },
    },
    prateleira: {
        frase: 'A prateleira caiu',
        perguntas: [{ id: 'parede', texto: 'A parede é de quê?', opcoes: [['tijolo', 'Tijolo furado'], ['concreto', 'Concreto'], ['gesso', 'Gesso']] }],
        lista({ parede }) {
            const base = { titulo: 'A prateleira caiu', foto: 'prateleira', alt: 'Suporte de prateleira, buchas e parafusos sobre papel pardo' }, parafuso = { em: 'P3', nome: 'Parafuso 4,5 x 60 mm, 4', preco: 3.2, tira: 4 };
            if (parede === 'gesso')
                return { ...base, pecas: [{ em: 'M7', nome: 'Bucha para gesso, 4', preco: 10, tira: 4 }, { em: 'P4', nome: 'Parafuso 4,5 x 40 mm, 4', preco: 2.8, tira: 4 }], depois: 'Peso de livro não fica só na placa. Procure o perfil de aço atrás dela.' };
            if (parede === 'concreto')
                return { ...base, pecas: [{ em: 'M8', nome: 'Bucha 8 comum, 4', preco: 2, tira: 4 }, parafuso, BROCA], depois: 'Fure com impacto e tire o pó antes de pôr a bucha.' };
            return { ...base, pecas: [{ em: 'L7', nome: 'Bucha 8 para tijolo furado, 4', preco: 4, tira: 4 }, parafuso, BROCA], depois: 'Não use o furo velho. Fure ao lado.' };
        },
    },
    parede: {
        frase: 'Vou levantar uma parede',
        perguntas: [{ id: 'medida', texto: 'Qual é a medida?', opcoes: [['6', '6 x 2,8 m'], ['mudar', 'Mudar']] }],
        lista(_, p) {
            const linhas = calcular(p), [bloco, cimento, ...resto] = linhas, vaos = p.portas + p.janelas;
            return {
                titulo: `Parede de ${numero(p.largura)} x ${numero(p.altura)} m`, foto: 'bloco', alt: 'Bloco cerâmico de seis furos e colher de pedreiro sobre papel pardo', tambem: ['bloco', 'cimento'],
                pecas: [
                    { nome: `Bloco 9 x 19 x 19, ${numero(bloco.qtd)}`, preco: bloco.qtd * bloco.preco }, { nome: `Cimento 50 kg, ${cimento.qtd} ${cimento.qtd > 1 ? 'sacos' : 'saco'}`, preco: cimento.qtd * cimento.preco },
                    { nome: 'Cal, areia e frete', preco: soma(resto) + frete(8, peso(linhas)) },
                ],
                depois: `${vaos ? `Já sem ${[p.portas > 1 ? 'as portas' : p.portas ? 'a porta' : '', p.janelas > 1 ? 'as janelas' : p.janelas ? 'a janela' : ''].filter(Boolean).join(' e ')}, com` : 'Com'} 10% de sobra. Reboco dos dois lados e entrega até 8 km.`,
            };
        },
    },
};
