import './cidade.js';
import { TOQUE, faixa, iniciarCena } from './nucleo.js';
import { vista } from './sorveteria.vista.js';
const PASTA = '/sorveteria/', FOLHAS = Array.from({ length: 19 }, (_, i) => i * 2);
const secao = document.querySelector('#exemplos'), canvas = secao.querySelector('canvas'), g = canvas.getContext('2d');
const abrir = async (nome) => { const i = new Image(); i.src = `${PASTA}${nome}.webp`; await i.decode(); return i; };
function mergulhar(folha) {
    const c = document.createElement('canvas'), k = c.getContext('2d'), escala = folha.height / 889.7;
    c.width = folha.width;
    c.height = folha.height;
    k.drawImage(folha, 0, 0);
    const agua = k.createLinearGradient(0, (911 - 73.4) * escala, 0, (925 - 73.4) * escala);
    agua.addColorStop(0, '#0000');
    agua.addColorStop(1, '#000');
    k.globalCompositeOperation = 'destination-out';
    k.fillStyle = agua;
    k.fillRect(0, 0, c.width, c.height);
    return c;
}
new IntersectionObserver((e, observador) => {
    if (!e.some(x => x.isIntersecting))
        return;
    observador.disconnect();
    void montar();
}, { rootMargin: '50%' }).observe(secao);
async function montar() {
    const fundo = await abrir('fundo'), folhas = [];
    const cena = iniciarCena(secao, canvas, p => {
        const [x, y, w] = vista(canvas.width / canvas.height, 1), k = canvas.width / w;
        g.setTransform(k, 0, 0, k, -x * k, -y * k);
        g.drawImage(fundo, 0, 0, 1536, 1024);
        if (y < 0) {
            g.save();
            g.scale(1, -1);
            g.drawImage(fundo, 0, 0, 1536, 1024);
            g.restore();
        }
        let i = Math.round(faixa(.1, .95, p) * (FOLHAS.length - 1));
        while (i >= 0 && !folhas[i])
            i--;
        if (i >= 0)
            g.drawImage(folhas[i], 919, 73.4, 392.1, 889.7);
    });
    await Promise.all(FOLHAS.map(async (n, i) => {
        folhas[i] = mergulhar(await abrir(`${TOQUE ? 'derrete-p' : 'derrete'}/${String(n).padStart(2, '0')}`));
        canvas.dataset.folhas = String(folhas.filter(Boolean).length);
        cena.redesenhar();
    }));
}
