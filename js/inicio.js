import './cidade.js';
const faixas = [...document.querySelectorAll('.faixa')];
const abrir = (qual) => { for (const f of faixas)
    f.classList.toggle('aberta', f === qual); };
for (const f of faixas) {
    f.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse')
        abrir(f); });
    f.addEventListener('focus', () => abrir(f));
}
