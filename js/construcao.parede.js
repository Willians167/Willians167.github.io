import { limitar } from './nucleo.js';
import { BLOCOS, JANELA, PORTA } from './construcao.calculo.js';
export const LIMITES = { largura: [1, 12], altura: [1, 4] };
const FOTOS = ['reboco', 'bloco9', 'bloco14', 'porta', 'janela', 'piso-loja'];
function vaos(p) {
    const lista = [...Array.from({ length: p.portas }, () => ({ ...PORTA, base: 0, porta: true })), ...Array.from({ length: p.janelas }, () => ({ ...JANELA, base: JANELA.peitoril, porta: false }))];
    const livre = (p.largura - lista.reduce((s, v) => s + v.largura, 0)) / (lista.length + 1);
    let x = 0;
    return lista.map(v => { x += livre; const r = { ...v, x }; x += v.largura; return r; });
}
export function iniciarParede(canvas, parede, aoMudar) {
    const g = canvas.getContext('2d'), foto = {};
    const puxadores = Object.fromEntries(['largura', 'altura'].map(q => [q, document.querySelector(`.puxador[data-qual=${q}]`)]));
    let escala = 1, puxando = null, lado = 0, piso = 0;
    const medidas = () => { if (!puxando)
        lado = canvas.clientWidth < 560 ? 22 : 56; piso = canvas.clientWidth < 560 ? 76 : 84; };
    function sombreado(cor, desfoque, desce, pintar) {
        g.save();
        g.shadowColor = cor;
        g.shadowBlur = desfoque * escalaTela();
        g.shadowOffsetY = desce * escalaTela();
        pintar();
        g.restore();
    }
    const escalaTela = () => canvas.width / canvas.clientWidth;
    function desenhar(cabe) {
        const W = canvas.clientWidth, H = canvas.clientHeight;
        if (!W || !H || !foto.reboco)
            return;
        medidas();
        const d = Math.min(devicePixelRatio || 1, 2);
        if (canvas.width !== Math.round(W * d) || canvas.height !== Math.round(H * d)) {
            canvas.width = Math.round(W * d);
            canvas.height = Math.round(H * d);
        }
        g.setTransform(d, 0, 0, d, 0, 0);
        g.imageSmoothingQuality = 'high';
        if (!puxando)
            escala = Math.min((W - lado * 2) / Math.max(parede.largura, 2.4), (H - piso - 44) / Math.max(parede.altura, 2.4));
        const l = parede.largura * escala, a = parede.altura * escala, x0 = puxando ? lado : Math.max(lado, (W - l) / 2), chao = H - piso, topo = chao - a;
        canvas.dataset.esquerda = String(x0);
        g.fillStyle = '#101f40';
        g.fillRect(0, 0, W, H);
        g.drawImage(foto['piso-loja'], 0, chao, W, piso);
        const fiadas = (alfa) => {
            const t = foto[`bloco${parede.bloco}`], w = BLOCOS[parede.bloco].passo * 4 * escala, h = .4 * escala;
            g.save();
            g.globalAlpha = alfa;
            g.beginPath();
            g.rect(x0, topo, l, a);
            g.clip();
            for (let y = chao - h; y > topo - h; y -= h)
                for (let x = x0; x < x0 + l; x += w)
                    g.drawImage(t, x, y, w + .5, h + .5);
            g.restore();
        };
        sombreado('#0009', 26, 10, () => { g.fillStyle = '#d9d6d0'; g.fillRect(x0, topo, l, a); });
        if (parede.lados) {
            const f = foto.reboco, k = Math.max(l / f.width, a / f.height);
            g.drawImage(f, 0, 0, l / k, a / k, x0, topo, l, a);
            if (puxando)
                fiadas(.42);
        }
        else
            fiadas(1);
        const luz = g.createLinearGradient(0, topo, 0, chao);
        luz.addColorStop(0, '#fff3');
        luz.addColorStop(.35, '#fff0');
        luz.addColorStop(1, '#0002');
        g.fillStyle = luz;
        g.fillRect(x0, topo, l, a);
        if (parede.lados) {
            const r = .08 * escala;
            g.fillStyle = '#6f4a30';
            g.fillRect(x0, chao - r, l, r);
            g.fillStyle = '#ffffff30';
            g.fillRect(x0, chao - r, l, 1);
        }
        if (cabe)
            for (const v of vaos(parede)) {
                const folga = v.porta ? .06 : .02, x = x0 + (v.x - folga) * escala, w = (v.largura + folga * 2) * escala, h = (v.altura + folga) * escala, y = chao - v.base * escala - h;
                sombreado('#0007', 10, 4, () => g.drawImage(foto[v.porta ? 'porta' : 'janela'], x, y, w, h));
            }
        const sombra = g.createLinearGradient(0, chao, 0, chao + 20);
        sombra.addColorStop(0, '#0006');
        sombra.addColorStop(1, '#0000');
        g.fillStyle = sombra;
        g.fillRect(x0, chao, l, 20);
        puxadores.largura.style.translate = `${x0 + l}px ${topo + a / 2}px`;
        puxadores.altura.style.translate = `${x0 + l / 2}px ${topo}px`;
    }
    const medir = (e) => {
        const c = canvas.getBoundingClientRect(), v = puxando === 'largura' ? (e.clientX - c.left - Number(canvas.dataset.esquerda)) / escala : (c.bottom - piso - e.clientY) / escala;
        const [min, max] = LIMITES[puxando], novo = Math.round(limitar(v, min, max) * 10) / 10;
        if (novo !== parede[puxando]) {
            parede[puxando] = novo;
            aoMudar();
        }
    };
    for (const [q, e] of Object.entries(puxadores)) {
        e.addEventListener('pointerdown', ev => {
            ev.preventDefault();
            puxando = q;
            e.setPointerCapture(ev.pointerId);
            lado = Number(canvas.dataset.esquerda);
            aoMudar();
        });
        e.addEventListener('pointermove', ev => { if (puxando === q)
            medir(ev); });
        for (const fim of ['pointerup', 'pointercancel'])
            e.addEventListener(fim, () => { puxando = null; aoMudar(); });
    }
    void Promise.all(FOTOS.map(async (n) => { const i = new Image(); i.src = `/construcao/${n}.webp`; await i.decode(); foto[n] = i; })).then(aoMudar);
    new ResizeObserver(() => { if (!puxando)
        aoMudar(); }).observe(canvas);
    return desenhar;
}
