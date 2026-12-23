export const PORTA = { largura: .8, altura: 2.1 }, JANELA = { largura: 1.2, altura: 1, peitoril: 1.1 }, FOLGA = .2;
export const BLOCOS = {
    '9': { nome: 'Bloco cerâmico 9 x 19 x 19', passo: .2, porM2: 25, argamassa: .01395, kg: 2.3, preco: 1.15 },
    '14': { nome: 'Bloco cerâmico 14 x 19 x 29', passo: .3, porM2: 1 / (.3 * .2), argamassa: .0182, kg: 4.6, preco: 2.9 },
};
const SOBRA = 1.1, CIMENTO_M3 = 192.5, CAL_M3 = 171.1, AREIA_M3 = 1.141, REBOCO = .0304, CHAPISCO = { volume: .0037, cimento: 422.6 };
export const CARGA = 4000;
export const reais = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export const numero = (v, casas = 2) => v.toLocaleString('pt-BR', { maximumFractionDigits: casas });
export const quantia = (q, un) => un === 'un.' || un === 'm³' ? `${numero(q)} ${un}` : `${numero(q)} × ${un}`;
export const quilos = (v) => v >= 1000 ? `${numero(v / 1000, 1)} t` : `${numero(v, 0)} kg`;
export const area = (p) => p.largura * p.altura - p.portas * PORTA.largura * PORTA.altura - p.janelas * JANELA.largura * JANELA.altura;
export function impede(p) {
    const usa = p.portas * PORTA.largura + p.janelas * JANELA.largura + (p.portas + p.janelas + 1) * FOLGA, vaos = p.portas + p.janelas;
    if (vaos && usa > p.largura + 1e-6)
        return `As aberturas pedem ${numero(usa, 1)} m de parede. Aumente a largura ou tire uma.`;
    const alto = Math.max(p.portas ? PORTA.altura : 0, p.janelas ? JANELA.peitoril + JANELA.altura : 0) + FOLGA;
    if (vaos && p.altura < alto - 1e-6)
        return `Com porta ou janela, a parede precisa de ${numero(alto, 1)} m de altura para caber a verga.`;
    return '';
}
export function calcular(p) {
    const m2 = area(p), b = BLOCOS[p.bloco], massa = m2 * (b.argamassa + REBOCO * p.lados), chapisco = m2 * CHAPISCO.volume * p.lados;
    const cimento = massa * CIMENTO_M3 + chapisco * CHAPISCO.cimento;
    return [
        { id: `bloco${p.bloco}`, nome: b.nome, qtd: Math.ceil(m2 * b.porM2 * SOBRA / 10 - 1e-9) * 10, un: 'un.', preco: b.preco, kg: b.kg, setor: 'basico' },
        { id: 'cimento', nome: 'Cimento CP II', qtd: Math.max(1, Math.ceil(cimento / 50)), un: 'saco 50 kg', preco: 42, kg: 50, setor: 'basico' },
        { id: 'cal', nome: 'Cal hidratada', qtd: Math.max(1, Math.ceil(massa * CAL_M3 / 20)), un: 'saco 20 kg', preco: 17, kg: 20, setor: 'basico' },
        { id: 'areia', nome: 'Areia média', qtd: Math.max(.5, Math.ceil((massa * AREIA_M3 + chapisco) * SOBRA * 2) / 2), un: 'm³', preco: 165, kg: 1500, setor: 'basico' },
    ];
}
export const peso = (l) => l.reduce((s, x) => s + x.kg * x.qtd, 0);
export const soma = (l) => l.reduce((s, x) => s + x.preco * x.qtd, 0);
export const viagens = (kg) => Math.max(1, Math.ceil(kg / CARGA));
export const frete = (km, kg) => (60 + Math.max(0, km - 5) * 6) * viagens(kg);
