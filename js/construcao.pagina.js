export const achar = (s, onde = document) => onde.querySelector(s);
export function criar(tag, texto = '', classe = '') {
    const e = document.createElement(tag);
    e.textContent = texto;
    if (classe)
        e.className = classe;
    return e;
}
export function botao(texto, classe, aoClicar, rotulo = '') {
    const b = criar('button', texto, classe);
    b.type = 'button';
    if (rotulo)
        b.setAttribute('aria-label', rotulo);
    b.addEventListener('click', aoClicar);
    return b;
}
export function trocar(pai, filhos) {
    const ativo = document.activeElement instanceof HTMLElement && pai.contains(document.activeElement) ? document.activeElement : null;
    const nome = (e) => e.getAttribute('aria-label') ?? e.textContent;
    const antes = ativo && nome(ativo), linha = ativo ? [...pai.children].findIndex(f => f.contains(ativo)) : -1;
    pai.replaceChildren(...filhos);
    if (!ativo)
        return;
    const livres = (e) => [...e.querySelectorAll('button:enabled,input:enabled')];
    const perto = pai.children[Math.min(linha, pai.children.length - 1)];
    (livres(pai).find(e => nome(e) === antes) ?? (perto && livres(perto).at(-1)))?.focus({ preventScroll: true });
}
