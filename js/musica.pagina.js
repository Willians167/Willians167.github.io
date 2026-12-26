export const achar = (s, onde = document) => onde.querySelector(s);
export function criar(tag, texto = '', classe = '') {
    const e = document.createElement(tag);
    e.textContent = texto;
    if (classe)
        e.className = classe;
    return e;
}
export function botao(texto, classe, aoTocar) {
    const b = criar('button', texto, classe);
    b.type = 'button';
    b.addEventListener('click', aoTocar);
    return b;
}
export const CALMO = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const DIAS = { seg: 'segunda', ter: 'terça', qua: 'quarta', qui: 'quinta', sex: 'sexta' };
export const maiuscula = (s) => s[0].toUpperCase() + s.slice(1);
