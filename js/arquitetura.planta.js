import { entre, faixa, limitar, suave } from './nucleo.js';
const ALTURA = 200, METRO = 52, ORIGEM = [203, 316];
const mistura = (a, b, k) => [entre(a[0], b[0], k), entre(a[1], b[1], k)];
const topo = ([x, y]) => [ORIGEM[0] + x * METRO, ORIGEM[1] + y * METRO];
const lote = ([x, y]) => [35 + x * 41.7 + y * 40.07, 632 - x * 10.95 + y * 23.3];
const casa = ([x, y]) => { const a = (x - 3.5) / 15, b = (y - 2.5) / 7; return mistura(mistura([268, 660], [914, 536], a), mistura([541, 788], [1232, 678], a), b); };
export function malha(giro) {
    const o = mistura(topo([0, 0]), lote([0, 0]), giro), x = mistura(topo([1, 0]), lote([1, 0]), giro), y = mistura(topo([0, 1]), lote([0, 1]), giro);
    return { g0: [o[0], o[1], 0], gx: [x[0] - o[0], x[1] - o[1], 0], gy: [y[0] - o[0], y[1] - o[1], 0] };
}
const PAREDES = [
    [[3.5, 6.6, 412, 538], [3.5, 2.5, 268, 460], [13, 2.5, 660, 384]],
    [[11.3, 2.5, 582, 398], [11.3, 4.5, 648, 438], [13.9, 4.5, 800, 408]],
    [[13.9, 2.5, 692, 376], [18.5, 2.5, 914, 336], [18.5, 9.5, 1232, 478], [15.8, 9.5, 1092, 498], [15.8, 8, 1036, 470]],
    [[13.9, 2.5, 692, 376], [13.9, 5.5, 834, 436], [12, 5.5, 738, 448], [12, 7.1, 812, 482], [10.2, 7.1, 724, 494], [10.2, 6.3, 694, 478]],
];
const VIDROS = [[[3.5, 6.6, 403, 534], [3.5, 9.5, 541, 588], [7, 9.5, 680, 562]], [[8.7, 9.5, 757, 550], [15.8, 9.5, 1087, 497]]];
const caixa = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]];
const roda = (x, y, r, de = 0, ate = Math.PI * 2) => Array.from({ length: 25 }, (_, i) => { const a = entre(de, ate, i / 24); return [x + Math.cos(a) * r, y + Math.sin(a) * r]; });
const LOTE = [[[0, 0], [0, 14], [22, 14]], [[0, 0], [22, 0], [22, 14]], caixa(8.8, 10.4, 12, 2.6), caixa(9.1, 10.7, 11.4, 2), ...[0, 1, 2, 3].map(n => caixa(5.6, 9.9 + n * .98, 2.7, .74)),
    roda(1.5, 3, 1.25), roda(1.5, 3, .2), roda(1.6, 6.6, .7), roda(2.2, 8, .5), roda(3, 11.6, .8), roda(20.2, 8.6, .8), roda(20.4, 6.9, .6)];
const MOVEIS = [caixa(4.3, 5.4, 3, .95), caixa(5.1, 7, 1.4, .8), caixa(4.1, 7.4, .7, .7), caixa(11.6, 7.8, 2.2, 1), caixa(17.7, 2.8, .65, 4),
    ...Array.from({ length: 13 }, (_, i) => [[6.9 + i * .33, 2.7], [6.9 + i * .33, 3.7]]), [[6.9, 3.2], [10.8, 3.2]], [[7, 9.5], [7, 7.8]], roda(7, 9.5, 1.7, -Math.PI / 2, 0)];
const COMODOS = [['Sala', '34 m²', [8.5, 6]], ['Cozinha', '21 m²', [15.8, 4.6]], ['Jantar', '13 m²', [14.7, 7.6]], ["Espelho d'água", '', [14.8, 11.7]]];
export const relogio = (hora) => hora < .5 ? entre(9, 17.5, hora * 2) : entre(17.5, 21, hora * 2 - 1);
export const escreverHora = (h) => { const m = Math.round(h * 12) * 5; return `${Math.floor(m / 60)}h${String(m % 60).padStart(2, '0')}`; };
export function criarDesenho(tela) {
    const g = tela.getContext('2d'), LINHA = '#b3dbf2', BRASA = '#e8743c', TINTA = '#1b181c', FUNDO = '#0b192a';
    let d = 1, V = [0, 0, 1, 1], ponta = null;
    const px = ([x, y]) => [(x - V[0]) / V[2] * tela.width, (y - V[1]) / V[3] * tela.height];
    const linha = (pts, q, traco = []) => {
        if (q <= 0)
            return;
        let resta = pts.slice(1).reduce((a, [x, y], i) => a + Math.hypot(x - pts[i][0], y - pts[i][1]), 0) * q;
        g.setLineDash(traco.map(v => v * d));
        g.beginPath();
        g.moveTo(...pts[0]);
        for (let i = 1; i < pts.length; i++) {
            const a = pts[i - 1], b = pts[i], c = Math.hypot(b[0] - a[0], b[1] - a[1]), k = c ? Math.min(1, resta / c) : 1, f = mistura(a, b, k);
            g.lineTo(...f);
            resta -= c;
            if (k < 1) {
                ponta = f;
                break;
            }
        }
        g.stroke();
        g.setLineDash([]);
    };
    const letra = (tam, peso = 400) => { g.font = `${peso} ${tam * d}px "B612 Mono", ui-monospace, monospace`; };
    const texto = (s, [x, y], cor, fundo, angulo = 0) => {
        g.save();
        g.translate(x, y);
        g.rotate(angulo);
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        if (fundo) {
            const w = g.measureText(s).width + 12 * d, h = 20 * d;
            g.fillStyle = fundo;
            g.fillRect(-w / 2, -h / 2, w, h);
        }
        g.fillStyle = cor;
        g.fillText(s, 0, d);
        g.restore();
    };
    const parte = (i, n, q) => { const de = i / n * .7; return suave(de, de + .3, q); };
    const cota = (a, b, metros, q) => {
        if (q <= 0)
            return;
        const c = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / c, uy = (b[1] - a[1]) / c, f = mistura(a, b, q);
        linha([a, f], 1);
        for (const [x, y] of [a, f])
            linha([[x - (ux - uy) * 6 * d, y - (uy + ux) * 6 * d], [x + (ux - uy) * 6 * d, y + (uy + ux) * 6 * d]], 1);
        let ang = Math.atan2(uy, ux);
        if (ang > 1.5 || ang < -1.6)
            ang += Math.PI;
        if (c * q > 44 * d)
            texto((metros * q).toFixed(2).replace('.', ','), mistura(a, f, .5), LINHA, FUNDO, ang);
    };
    const planta = ({ p, giro }) => {
        const some = 1 - suave(.35, .42, p);
        if (some <= 0)
            return;
        const L = (q) => px(mistura(topo(q), lote(q), giro)), C = (q) => px(mistura(topo(q), casa(q), giro)), par = ([x, y, ax, ay]) => px(mistura(topo([x, y]), [ax, ay + ALTURA], giro));
        const m = tela.width / V[2], longe = Math.max(1, 28 * d / (m * METRO)), estreita = longe > 1, noChao = 1 - suave(.30, .335, p), notas = 1 - suave(.27, .32, p);
        g.strokeStyle = LINHA;
        g.lineWidth = 1.2 * d;
        g.globalAlpha = some;
        const terreno = faixa(-.03, .08, p);
        LOTE.forEach((l, i) => { g.globalAlpha = i === 1 || i > 7 ? some * notas : some; linha(l.map(L), i > 1 ? parte(i, LOTE.length, terreno) : suave(0, .5, terreno)); });
        if (noChao > 0) {
            const q = faixa(.045, .13, p), mv = faixa(.10, .165, p);
            g.globalAlpha = noChao * .75;
            MOVEIS.forEach((l, i) => linha(l.map(C), parte(i, MOVEIS.length, mv)));
            g.globalAlpha = noChao;
            g.lineJoin = 'miter';
            for (const [cor, largura] of [[LINHA, 16 * m + 2.4 * d], ['#a8512f', 16 * m]]) {
                g.strokeStyle = cor;
                g.lineWidth = largura;
                PAREDES.forEach((l, i) => linha(l.map(par), parte(i, PAREDES.length, q)));
            }
            g.strokeStyle = LINHA;
            for (const [cor, largura] of [[LINHA, 7 * m], [FUNDO, 7 * m - 2.4 * d]]) {
                g.strokeStyle = cor;
                g.lineWidth = Math.max(1, largura);
                VIDROS.forEach((l, i) => linha(l.map(par), suave(.6 + i * .1, .9 + i * .1, q)));
            }
        }
        if (notas <= 0) {
            g.globalAlpha = 1;
            return;
        }
        g.globalAlpha = notas;
        g.strokeStyle = LINHA;
        g.lineWidth = d;
        letra(12);
        const e = faixa(.035, .10, p);
        const eixo = (a, b, nome, q) => {
            if (q <= 0)
                return;
            g.globalAlpha = notas * .55;
            linha([a, b], q, [14, 4, 2, 4]);
            g.globalAlpha = notas * suave(.8, 1, q);
            g.beginPath();
            g.arc(b[0], b[1], 13 * d, 0, 7);
            g.fillStyle = FUNDO;
            g.fill();
            g.stroke();
            texto(nome, b, LINHA);
        };
        [['A', 3.5], ['B', 11.3], ['C', 13.9], ['D', 18.5]].forEach(([n, x], i) => eixo(L([x, -.4]), L([x, 15.1]), n, parte(i, 7, e)));
        [['1', 2.5], ['2', 5.5], ['3', 9.5]].forEach(([n, y], i) => eixo(L([-.4, y]), L([23.1, y]), n, parte(i + 4, 7, e)));
        g.globalAlpha = notas;
        const c = faixa(.09, .165, p);
        [[0, 3.5], [3.5, 18.5], [18.5, 22]].forEach(([a, b], i) => cota(L([a, -.9 * longe]), L([b, -.9 * longe]), b - a, parte(i, 8, c)));
        cota(L([0, -1.9 * longe]), L([22, -1.9 * longe]), 22, parte(3, 8, c));
        [[0, 2.5], [2.5, 9.5], [9.5, 14]].forEach(([a, b], i) => cota(L([-.9 * longe, a]), L([-.9 * longe, b]), b - a, parte(4 + i, 8, c)));
        cota(L([-1.9 * longe, 0]), L([-1.9 * longe, 14]), 14, parte(7, 8, c));
        COMODOS.forEach(([nome, area, o], i) => {
            const a = parte(i, COMODOS.length, faixa(.13, .175, p)), [x, y] = i === 3 ? L(o) : C(o);
            g.globalAlpha = notas * a;
            letra(estreita ? 11 : 13, 700);
            texto(nome, [x, y - (area && !estreita ? 8 * d : 0)], '#eaf6fd');
            letra(11);
            if (area && !estreita)
                texto(area, [x, y + 9 * d], LINHA);
        });
        if (ponta && p < .17) {
            const [x, y] = ponta, ax = V[0] + x / tela.width * V[2], ay = V[1] + y / tela.height * V[3];
            g.globalAlpha = .28;
            g.strokeStyle = BRASA;
            linha([[0, y], [tela.width, y]], 1);
            linha([[x, 0], [x, tela.height]], 1);
            g.globalAlpha = 1;
            g.strokeRect(x - 5 * d, y - 5 * d, 10 * d, 10 * d);
            letra(11);
            const n = (v) => v.toFixed(2).replace('.', ',');
            texto(`x ${n((ax - ORIGEM[0]) / METRO)}  y ${n((ay - ORIGEM[1]) / METRO)}`, [x + (x > tela.width - 170 * d ? -82 : 82) * d, y + 20 * d], FUNDO, BRASA);
        }
        g.globalAlpha = 1;
    };
    const etiqueta = (s, alvo, lugar, a) => {
        if (a <= 0)
            return;
        const de = px(alvo), ate = px(lugar);
        g.globalAlpha = a;
        g.strokeStyle = g.fillStyle = FUNDO;
        g.lineWidth = 1.5 * d;
        linha([de, ate], a);
        g.beginPath();
        g.arc(de[0], de[1], 4 * d, 0, 7);
        g.fillStyle = BRASA;
        g.fill();
        g.stroke();
        letra(12);
        texto(` ${s} `, ate, '#eaf6fd', FUNDO);
        g.globalAlpha = 1;
    };
    const montagem = ({ p, queda }) => {
        const a = suave(.645, .665, p) * (1 - suave(.755, .775, p));
        if (a > 0) {
            const sobra = (1 - queda) * 760;
            g.strokeStyle = TINTA;
            g.lineWidth = d;
            if (sobra > 6)
                for (const [x, y] of [[258, 480], [541, 552], [1244, 470]]) {
                    g.globalAlpha = a * .7;
                    linha([px([x, y - sobra]), px([x, y])], 1, [7, 5]);
                }
            letra(12);
            [['±0,00', 668, 0], ['+3,10', 462, .3], ['+6,20', 232, .75]].forEach(([n, y, quando]) => {
                const v = a * suave(quando, quando + .2, queda), [x, yy] = px([1440, y]);
                g.globalAlpha = v;
                linha([[x - 70 * d * v, yy], [x + 30 * d, yy]], 1);
                g.beginPath();
                g.moveTo(x, yy);
                g.lineTo(x - 7 * d, yy - 11 * d);
                g.lineTo(x + 7 * d, yy - 11 * d);
                g.closePath();
                g.fillStyle = BRASA;
                g.fill();
                texto(n, [x, yy - 22 * d], TINTA, '#fef5e5');
            });
            g.globalAlpha = 1;
        }
        const b = 1 - suave(.835, .85, p);
        etiqueta("Espelho d'água", [1090, 752], [1130, 850], suave(.56, .575, p) * (1 - suave(.60, .615, p)));
        etiqueta('Concreto aparente', [820, 262], [760, 120], suave(.785, .80, p) * b);
        etiqueta('Brise de madeira', [1190, 350], [1130, 540], suave(.795, .81, p) * b);
    };
    const sol = ({ p, hora }) => {
        const a = suave(.87, .91, p);
        if (a <= 0)
            return;
        const escuro = suave(.6, .85, hora), cor = escuro > .5 ? LINHA : TINTA, raio = Math.min(800, V[2] * .46), onde = (h) => { const o = (h - 6) / 12 * Math.PI; return px([775 + Math.cos(o) * raio, 600 - Math.sin(o) * 625 + Math.cos(o) * -60]); };
        g.globalAlpha = a * .6;
        g.strokeStyle = cor;
        g.lineWidth = d;
        linha(Array.from({ length: 61 }, (_, i) => onde(6 + i / 5)), a, [5, 5]);
        letra(11);
        for (let h = 6; h <= 18; h += 3) {
            const [x, y] = onde(h);
            g.globalAlpha = a;
            g.beginPath();
            g.arc(x, y, 2.5 * d, 0, 7);
            g.fillStyle = cor;
            g.fill();
            texto(`${h}h`, [x, y + 16 * d], cor);
        }
        const agora = relogio(hora), v = a * limitar(1 - (agora - 18) / .6);
        if (v > 0) {
            const [x, y] = onde(Math.min(agora, 18.4));
            g.globalAlpha = v;
            g.fillStyle = BRASA;
            g.beginPath();
            g.arc(x, y, 13 * d, 0, 7);
            g.fill();
            g.strokeStyle = BRASA;
            g.beginPath();
            g.arc(x, y, 20 * d, 0, 7);
            g.stroke();
        }
        g.globalAlpha = 1;
    };
    return (vista, momento) => {
        d = Math.min(devicePixelRatio || 1, 2);
        const w = Math.round(tela.clientWidth * d), h = Math.round(tela.clientHeight * d);
        if (tela.width !== w || tela.height !== h) {
            tela.width = w;
            tela.height = h;
        }
        V = vista;
        ponta = null;
        g.clearRect(0, 0, w, h);
        planta(momento);
        montagem(momento);
        sol(momento);
    };
}
