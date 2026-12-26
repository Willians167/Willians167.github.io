import { entre, limitar, suave } from './nucleo.js';
export const SALA = { largura: 1792, altura: 1008 };
export const VIOLINOS = [
    { onde: [1044, 354, 49, 83], meio: 1069, nome: '1/16' }, { onde: [1093, 342, 56, 96], meio: 1121, nome: '1/8' }, { onde: [1146, 332, 63, 108], meio: 1177, nome: '1/4' },
    { onde: [1202, 322, 69, 118], meio: 1236, nome: '1/2' }, { onde: [1263, 314, 74, 126], meio: 1299, nome: '3/4' }, { onde: [1325, 307, 79, 135], meio: 1363, nome: '4/4' },
];
export function enquadrar([x, y, largura], largo, alto, limite = 1.79) {
    const forma = largo / alto, w = Math.min(largura * Math.max(1, forma / limite), SALA.largura, SALA.altura * forma), h = w / forma;
    return [limitar(x - w / 2, 0, SALA.largura - w), limitar(y - h / 2, 0, SALA.altura - h), w, h];
}
function caminho(a, b, k) {
    const largura = Math.exp(entre(Math.log(a[2]), Math.log(b[2]), k)), t = Math.abs(a[2] - b[2]) < 1 ? k : (a[2] - largura) / (a[2] - b[2]);
    return [entre(a[0], b[0], t), entre(a[1], b[1], t), largura];
}
function passos(largo, alto) {
    const emPe = largo < alto, tudo = SALA.altura * largo / alto;
    const manha = emPe ? [720, 504, tudo] : [896, 504, 1700], tarde = emPe ? [900, 504, tudo] : [896, 504, 1700], noite = emPe ? [840, 504, tudo] : [836, 440, 1480];
    const lousa = emPe ? [717, 276, 182] : [717, 282, 612];
    return [[0, manha], [.06, manha], [.16, lousa], [.4, lousa], [.46, emPe ? [1080, 396, 92] : [1100, 368, 200]], [.54, emPe ? [1330, 372, 122] : [1300, 362, 262]],
        [.585, emPe ? [1212, 352, 372] : [1212, 349, 420]], [.615, emPe ? [1212, 352, 372] : [1212, 349, 420]], [.68, tarde], [.73, tarde], [.79, lousa], [.92, lousa], [1, noite]];
}
export function camera(p, largo, alto) {
    const todos = passos(largo, alto);
    let i = 0;
    while (i < todos.length - 2 && p > todos[i + 1][0])
        i++;
    const [[de, a], [ate, b]] = [todos[i], todos[i + 1]];
    return enquadrar(caminho(a, b, suave(de, ate, p)), largo, alto);
}
