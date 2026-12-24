export const achar = (s) => document.querySelector(s);
export function criar(tag, texto = '', classe = '') {
    const e = document.createElement(tag);
    e.textContent = texto;
    if (classe)
        e.className = classe;
    return e;
}
export function trocar(pai, filhos) {
    const antes = [...pai.querySelectorAll('button')], ativo = antes.indexOf(document.activeElement), nome = ativo < 0 ? '' : antes[ativo].dataset.chave;
    pai.replaceChildren(...filhos);
    if (ativo < 0)
        return;
    const depois = [...pai.querySelectorAll('button')];
    (depois.find(b => b.dataset.chave === nome) ?? depois[Math.min(ativo, depois.length - 1)])?.focus({ preventScroll: true });
}
export const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
export const dataCurta = (dia, mes, ano) => `${dia ? `${dia === 1 ? '1º' : dia} ` : ''}${MESES[mes - 1]}${ano ? ` ${ano}` : ''}`;
