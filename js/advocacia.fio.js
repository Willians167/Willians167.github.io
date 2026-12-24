export const FOTO_DO_FIO = '/advocacia/fio.webp';
export const TRAMA = 52 / 1536;
export function amostrar(desenho, pontos) {
    const xs = [], ys = [], andado = [];
    const por = (x, y) => { const n = xs.length; andado.push(n ? andado[n - 1] + Math.hypot(x - xs[n - 1], y - ys[n - 1]) : 0); xs.push(x); ys.push(y); };
    let x = 0, y = 0, cx = 0, cy = 0;
    for (const [, letra, resto] of desenho.matchAll(/([MLCS])([^MLCS]*)/g)) {
        const v = resto.trim().split(/[\s,]+/).map(Number), passo = letra === 'C' ? 6 : letra === 'S' ? 4 : 2;
        for (let i = 0; i < v.length; i += passo) {
            const [fx, fy] = v.slice(i + passo - 2, i + passo);
            if (passo === 2) {
                por(fx, fy);
                cx = fx;
                cy = fy;
            }
            else {
                const [ax, ay, bx, by] = letra === 'C' ? v.slice(i, i + 4) : [2 * x - cx, 2 * y - cy, v[i], v[i + 1]];
                for (let k = 1; k <= 48; k++) {
                    const t = k / 48, u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
                    por(a * x + b * ax + c * bx + d * fx, a * y + b * ay + c * by + d * fy);
                }
                cx = bx;
                cy = by;
            }
            x = fx;
            y = fy;
        }
    }
    const saida = new Float32Array(pontos * 2), total = andado[andado.length - 1];
    for (let i = 0, k = 1; i < pontos; i++) {
        const s = total * i / (pontos - 1);
        while (k < xs.length - 1 && andado[k] < s)
            k++;
        const t = (s - andado[k - 1]) / (andado[k] - andado[k - 1] || 1);
        saida[i * 2] = xs[k - 1] + (xs[k] - xs[k - 1]) * t;
        saida[i * 2 + 1] = ys[k - 1] + (ys[k] - ys[k - 1]) * t;
    }
    return saida;
}
export function tracar(pontos, ponto) {
    const saida = new Float32Array(pontos * 2);
    for (let i = 0; i < pontos; i++)
        saida.set(ponto(i / (pontos - 1)), i * 2);
    return saida;
}
export function misturar(a, b, t, saida) {
    for (let i = 0; i < saida.length; i++)
        saida[i] = a[i] + (b[i] - a[i]) * t;
    return saida;
}
export function amaciar(c, raio) {
    const n = c.length / 2;
    for (let volta = 0; volta < 2 && raio > 0; volta++)
        for (const eixo of [0, 1]) {
            const soma = new Float64Array(n + 1);
            for (let i = 0; i < n; i++)
                soma[i + 1] = soma[i] + c[i * 2 + eixo];
            for (let i = 0; i < n; i++) {
                const r = Math.min(raio, i, n - 1 - i);
                c[i * 2 + eixo] = (soma[i + r + 1] - soma[i - r]) / (2 * r + 1);
            }
        }
}
let foto;
function reduzir(imagem, alto) {
    const c = document.createElement('canvas'), g = c.getContext('2d');
    c.height = Math.max(8, Math.round(alto));
    c.width = Math.round(imagem.width * c.height / imagem.height);
    g.imageSmoothingQuality = 'high';
    g.drawImage(imagem, 0, 0, c.width, c.height);
    return c;
}
const abrirFoto = () => foto ??= (async () => { const i = new Image(); i.src = FOTO_DO_FIO; await i.decode(); return i; })();
export class FioDaPagina {
    tela;
    grossura;
    atual;
    vez = 0;
    linha;
    nitidez = 0;
    calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
    constructor(tela, grossura) {
        this.tela = tela;
        this.grossura = grossura;
    }
    async passar(novo, animar = true) {
        const imagem = await abrirFoto(), vez = ++this.vez, antes = this.atual;
        if (!animar || this.calmo || !antes || antes.length !== novo.length) {
            this.atual = novo;
            this.desenhar(imagem, novo);
            return;
        }
        const meio = new Float32Array(novo.length), inicio = performance.now();
        const passo = (agora) => {
            if (vez !== this.vez)
                return;
            const t = Math.min(1, Math.max(0, (agora - inicio) / 520)), v = 1 - (1 - t) ** 3;
            this.atual = t < 1 ? misturar(antes, novo, v, meio).slice() : novo;
            this.desenhar(imagem, this.atual);
            if (t < 1)
                requestAnimationFrame(passo);
        };
        requestAnimationFrame(passo);
    }
    desenhar(foto, c) {
        const { tela, grossura } = this, d = Math.min(devicePixelRatio || 1, 2), w = tela.clientWidth, h = tela.clientHeight, g = tela.getContext('2d');
        if (tela.width !== Math.round(w * d) || tela.height !== Math.round(h * d)) {
            tela.width = Math.round(w * d);
            tela.height = Math.round(h * d);
        }
        if (!this.linha || this.nitidez !== d) {
            this.nitidez = d;
            this.linha = reduzir(foto, grossura * d * 1.5);
        }
        const imagem = this.linha;
        g.setTransform(d, 0, 0, d, 0, 0);
        g.clearRect(0, 0, w, h);
        g.lineJoin = g.lineCap = 'round';
        g.strokeStyle = 'rgba(30,4,10,.09)';
        for (let k = 0; k < 4; k++) {
            g.lineWidth = grossura * (.35 + k * .28);
            g.beginPath();
            for (let i = 0; i < c.length; i += 4)
                g.lineTo(c[i] + grossura * .3, c[i + 1] + grossura * .6);
            g.stroke();
        }
        const escala = imagem.height / grossura, passo = 3, n = c.length / 2;
        let andado = 0, sobra = 0;
        for (let i = 1; i < n; i++) {
            const x = c[i * 2 - 2], y = c[i * 2 - 1], dx = c[i * 2] - x, dy = c[i * 2 + 1] - y, l = Math.hypot(dx, dy);
            if (!l)
                continue;
            const cos = dx / l, sen = dy / l;
            let s = sobra;
            for (; s < l; s += passo) {
                const u = ((andado + s) * escala) % (imagem.width - (passo + 2) * escala);
                g.setTransform(cos * d, sen * d, -sen * d, cos * d, (x + cos * s) * d, (y + sen * s) * d);
                g.drawImage(imagem, u, 0, (passo + 1) * escala, imagem.height, -.4, -grossura / 2, passo + 1, grossura);
            }
            sobra = s - l;
            andado += l;
        }
    }
}
