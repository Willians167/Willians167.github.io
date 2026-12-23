const passagem = document.querySelector('.passagem');
if (passagem && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const quadro = passagem.querySelector('.quadro'), partes = [...passagem.querySelectorAll('h2,p,dl div,a')];
    let fim = [0, 0, 0];
    const medir = () => {
        const nomes = ['--a', '--b', '--c'];
        nomes.forEach(n => passagem.style.removeProperty(n));
        const css = getComputedStyle(passagem);
        fim = nomes.map(n => parseFloat(css.getPropertyValue(n)));
        ultimo = -1;
    };
    const trecho = (de, ate, p) => { const t = Math.min(1, Math.max(0, (p - de) / (ate - de))); return t * t * (3 - 2 * t); };
    let ultimo = -1, pedido = 0;
    const pintar = () => {
        pedido = 0;
        const entrada = quadro.offsetHeight * .35, p = Math.min(1, Math.max(0, (entrada - passagem.getBoundingClientRect().top) / (entrada + passagem.offsetHeight - quadro.offsetHeight)));
        if (p === ultimo)
            return;
        ultimo = p;
        const anda = (i, de, ate) => `${(106 + (fim[i] - 106) * trecho(de, ate, p)).toFixed(2)}%`;
        passagem.style.setProperty('--a', anda(0, .06, .5));
        passagem.style.setProperty('--b', anda(1, .36, .66));
        passagem.style.setProperty('--c', anda(2, .46, .76));
        passagem.style.setProperty('--ve', trecho(.24, .42, p).toFixed(3));
        partes.forEach((e, i) => e.classList.toggle('veio', p > .32 + i * .045));
    };
    const pedir = () => { pedido ||= requestAnimationFrame(pintar); };
    passagem.classList.add('anima');
    passagem.addEventListener('focusin', () => { if (ultimo < .8)
        scrollTo({ top: scrollY + passagem.getBoundingClientRect().bottom - quadro.offsetHeight, behavior: 'instant' }); });
    addEventListener('scroll', pedir, { passive: true });
    addEventListener('resize', () => { medir(); pedir(); });
    medir();
    pintar();
}
export {};
