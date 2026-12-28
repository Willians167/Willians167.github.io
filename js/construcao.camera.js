import { entre, limitar, suave } from './nucleo.js';
export const OLHO = [905, 470];
export const BALCAO = { y: 777, frente: .62, peca: .78 };
export const DE_CIMA = { origem: [524.1, 593], por: 1 / 2.09, largura: 1536, altura: 864 }, N6 = { origem: [1204.4, 315.7], por: 1 / 3.9, largura: 1536, altura: 864 };
export const PERTO = [1240, 190, 316, 442];
export function medirTela(largo, alto) {
    const forma = largo / alto, largura = Math.min(1792, 1008 * forma);
    return { largura, altura: largura / forma, emPe: forma < 1.2, estreita: forma < 1.6, comprida: forma > 2, baixa: alto < 500 && forma >= 1.2 };
}
export function janela(c, z = 1) {
    const d = z - c.avanco, largura = c.lenteX * d / z, altura = c.lenteY * d / z;
    return [OLHO[0] + (c.x + c.miraX * d - OLHO[0]) / z - largura / 2, OLHO[1] + (c.y + c.miraY * d - OLHO[1]) / z - altura / 2, largura, altura];
}
function mirar(t, z, x, y, largura, olho) {
    const avanco = z * (1 - largura / t.largura), mx = OLHO[0] + (x - OLHO[0]) * z, my = OLHO[1] + (y - OLHO[1]) * z, cy = olho ?? my;
    return { x: mx, y: cy, avanco, miraX: 0, miraY: (my - cy) / (z - avanco), lenteX: t.largura, lenteY: t.altura };
}
export function balcao(t, avanco = 0) {
    const x = t.emPe ? 892 : 896, y = Math.min(Math.max(504, 925 - t.altura / 2), 1008 - t.altura / 2);
    return { x: OLHO[0], y: OLHO[1], avanco, miraX: x - OLHO[0], miraY: y - OLHO[1], lenteX: t.largura, lenteY: t.altura };
}
function deCima(t, aproxima) {
    const forma = t.largura / t.altura, { origem: [ox, oy], por } = DE_CIMA;
    const largura = t.emPe ? Math.max(470, 1072 * forma) : Math.min(DE_CIMA.largura, DE_CIMA.altura * forma);
    const x = t.emPe ? entre(707, 760, limitar((largura - 495) / 500)) : limitar(870, largura / 2, DE_CIMA.largura - largura / 2), y = t.emPe ? 328 : 432;
    return mirar(t, BALCAO.peca, ox + x * por, oy + y * por, largura * por * aproxima, t.emPe ? 0 : 190);
}
function gaveta(t, aproxima) {
    const forma = t.largura / t.altura;
    if (t.estreita) {
        const [x, y, l, a] = PERTO, largura = Math.min(l, 428 * forma), alto = largura / forma;
        return mirar(t, 1, limitar(1404.9, x + largura / 2, x + l - largura / 2), limitar(484, y + alto / 2, y + a - alto / 2), largura * aproxima);
    }
    const { origem: [x, y], por, altura } = N6, a = altura * por, largura = Math.min(1536 * por, a * forma), alto = largura / forma;
    return mirar(t, 1, x + largura / 2, limitar(441, y + alto / 2, y + a - alto / 2), largura * aproxima);
}
function passos(t) {
    const inicio = balcao(t), dentro = (avanco) => ({ ...inicio, avanco, miraX: 0, miraY: 0 });
    return [[0, inicio], [.045, inicio], [.14, deCima(t, 1)], [.3, deCima(t, .95)], [.42, gaveta(t, 1)], [.565, gaveta(t, .97)], [.66, inicio], [.765, balcao(t, t.comprida ? .04 : .07)],
        [.835, dentro(t.emPe ? 1.2 : .78)], [.86, dentro(t.emPe ? 1.28 : .82)], [.945, inicio], [1, inicio]];
}
export function camera(p, t) {
    const todos = passos(t);
    let i = 0;
    while (i < todos.length - 2 && p > todos[i + 1][0])
        i++;
    const [[de, a], [ate, b]] = [todos[i], todos[i + 1]], k = suave(de, ate, p);
    const alvo = Math.max(1, Math.max(a.avanco, b.avanco) + .45), da = alvo - a.avanco, db = alvo - b.avanco, d = Math.exp(entre(Math.log(da), Math.log(db), k));
    const v = Math.abs(da - db) < .001 ? k : (da - d) / (da - db);
    return { x: entre(a.x, b.x, v), y: entre(a.y, b.y, v), avanco: alvo - d, miraX: entre(a.miraX, b.miraX, v), miraY: entre(a.miraY, b.miraY, v), lenteX: t.largura, lenteY: t.altura };
}
