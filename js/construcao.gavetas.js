import { limitar } from './nucleo.js';
import { criar } from './construcao.pagina.js';
const COLUNAS = { C: [108, 215], D: [223, 330], E: [340, 449], K: [975, 1078], L: [1085, 1199], M: [1216, 1320], N: [1330, 1470], O: [1477, 1562], P: [1573, 1701] };
const LINHAS = [[14, 80], [88, 151], [160, 222], [231, 302], [311, 370], [379, 437], [447, 500], [507, 553], [560, 615], [624, 685], [717, 775]];
const TITULO = 112;
const PILHAS = { bloco: [892, 420, 122, 112], cimento: [628, 432, 112, 106] };
const lugar = (g) => {
    if (PILHAS[g])
        return PILHAS[g];
    const n = Number(g.slice(1)), [x, x1] = COLUNAS[g[0]], [y, y1] = LINHAS[n - 1];
    return [x, y, (g[0] === 'N' && n > 6 && n < 11 ? 1406 : x1) - x, y1 - y];
};
export const restam = (n) => n === 0 ? 'acabou' : n === 1 ? 'resta 1' : `restam ${n}`;
export const ESTOQUE = {
    N6: { peca: 'vedante de 1/2', resta: 6, minimo: 20 }, E2: { peca: 'joelho 25 mm', resta: 9, minimo: 30 }, O3: { peca: 'veda-rosca', resta: 4, minimo: 10, chega: 'na quinta' },
    N7: { peca: 'vedante de 3/4', resta: 22, minimo: 20 }, M2: { peca: 'torneira de 1/2', resta: 8, minimo: 4 }, O2: { peca: 'torneira de 3/4', resta: 5, minimo: 3 },
    L2: { peca: 'sifão sanfonado', resta: 9, minimo: 4 }, L6: { peca: 'flexível de 1/2', resta: 12, minimo: 6 }, M9: { peca: 'vedação de caixa', resta: 7, minimo: 5 }, M4: { peca: 'torneira de boia', resta: 6, minimo: 3 },
    L7: { peca: 'bucha para tijolo furado', resta: 180, minimo: 60 }, M8: { peca: 'bucha 8 comum', resta: 240, minimo: 80 }, M7: { peca: 'bucha para gesso', resta: 64, minimo: 40 },
    P3: { peca: 'parafuso 4,5 x 60', resta: 320, minimo: 100 }, P4: { peca: 'parafuso 4,5 x 40', resta: 210, minimo: 100 }, N2: { peca: 'broca de 8 mm', resta: 6, minimo: 4 },
    E3: { peca: 'joelho 25 mm x 1/2', resta: 34, minimo: 20 }, E4: { peca: 'joelho 25 mm x 3/4', resta: 26, minimo: 20 },
};
export function abrirMapa(mapa) {
    const mundo = criar('div', '', 'mundo'), foto = criar('img', '', 'escura'), deposito = criar('img', '', 'vao'), luzes = criar('div', '', 'luzes');
    foto.src = '/construcao/parede.webp';
    deposito.src = '/construcao/deposito.webp';
    for (const i of [foto, deposito]) {
        i.alt = '';
        i.loading = 'lazy';
        i.decoding = 'async';
    }
    mundo.append(foto, deposito, luzes);
    mapa.replaceChildren(mundo);
    let acesas = [];
    const enquadrar = () => {
        const { clientWidth: largo, clientHeight: alto } = mapa;
        if (!largo)
            return;
        let k = Math.max(largo / 1792, alto / 705), x = 1792 - largo / k, y = 0;
        if (acesas.length) {
            const caixas = acesas.map(a => lugar(a.gaveta)), [x0, y0] = [0, 1].map(i => Math.min(...caixas.map(c => c[i]))), [x1, y1] = [0, 1].map(i => Math.max(...caixas.map(c => c[i] + c[i + 2])));
            y = limitar(y1 - (alto - 110) / k, 0, Math.max(0, y0 - 40));
            if (largo < 760) {
                k = Math.min(.66, (largo - 48) / (x1 - x0), (alto - TITULO - 44) / (y1 - y0));
                x = limitar((x0 + x1) / 2 - largo / k / 2, 0, 1792 - largo / k);
                y = limitar((y0 + y1) / 2 - (TITULO + alto - 34) / 2 / k, -80 / k, 1008 - alto / k);
            }
        }
        mundo.style.setProperty('--k', String(k));
        mundo.style.transform = `scale(${k}) translate(${-x}px,${-y}px)`;
    };
    new ResizeObserver(enquadrar).observe(mapa);
    return (novas) => {
        acesas = novas;
        const juntas = novas.map(a => a.gaveta);
        mapa.classList.toggle('aberta', juntas.some(g => PILHAS[g]));
        luzes.replaceChildren(...novas.map(({ gaveta, nome }) => {
            const [x, y, l, a] = lugar(gaveta), luz = criar('i', '', PILHAS[gaveta] ? 'luz pilha' : 'luz'), etiqueta = criar('b');
            Object.assign(luz.style, { left: `${x}px`, top: `${y}px`, width: `${l}px`, height: `${a}px`, backgroundPosition: `${-x}px ${-y}px` });
            if (!PILHAS[gaveta])
                etiqueta.append(criar('span', gaveta));
            etiqueta.append(criar('span', nome, 'nome'));
            if (juntas.includes(gaveta[0] + (Number(gaveta.slice(1)) + 1)))
                luz.classList.add('sobe');
            luz.append(etiqueta);
            return luz;
        }));
        enquadrar();
    };
}
