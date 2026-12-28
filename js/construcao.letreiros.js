import { entre, suave } from './nucleo.js';
import { BALCAO, DE_CIMA, N6, balcao, janela } from './construcao.camera.js';
import { achar } from './construcao.pagina.js';
const COLUNAS = [43, 108, 223, 340, 459, 577, 699, 801, 886, 975, 1085, 1216], FINS = [215, 330, 449, 567, 691, 790, 881, 965, 1078, 1199, 1320, 1470, 1562, 1701];
const LINHAS = [88, 160, 231, 311, 379, 447, 507, 560], PES = [222, 302, 370, 437, 500, 553, 615, 685];
export function prepararLetreiros(palco) {
    const e = (s) => achar(s, palco), titulo = e('#titulo'), cota = e('#cota'), rosca = e('#rosca'), n6 = e('#n6'), milheiro = e('#milheiro'), pacote = e('#pacote'), marca = e('.marca'), pular = e('.pular');
    const [cima, baixo, haste] = ['.cima', '.baixo', '.haste'].map(s => achar(s, cota)), numero = achar('text', cota);
    let largura = 0;
    const mostrar = (x, v) => { x.style.opacity = v.toFixed(3); x.style.visibility = v < .01 ? 'hidden' : 'visible'; };
    const prender = (x, V, [ox, oy], por = 1) => { const k = largura / V[2]; x.style.transform = `translate(${((ox - V[0]) * k).toFixed(2)}px,${((oy - V[1]) * k).toFixed(2)}px) scale(${(k * por).toFixed(5)})`; };
    function placa(x, V, linhas, maximo) {
        const folga = V[2] * (V[2] < 700 ? .055 : .045), esquerda = COLUNAS.find(c => c >= V[0] + folga) ?? COLUNAS[0], cabe = Math.min(esquerda + maximo, V[0] + V[2] - folga * .55), direita = FINS.filter(f => f <= cabe).at(-1) ?? cabe;
        const i = Math.max(1, LINHAS.findIndex(l => l >= V[1] + 24));
        Object.assign(x.style, { width: `${direita - esquerda}px`, height: `${PES[i + linhas - 2] - LINHAS[i]}px` });
        x.dataset.x = String(esquerda);
        x.dataset.y = String(LINHAS[i]);
    }
    const canto = (f, x, y) => [f.origem[0] + x * f.por, f.origem[1] + y * f.por];
    const lugar = (x) => [Number(x.dataset.x), Number(x.dataset.y)];
    return {
        medir(t, largo) {
            largura = largo;
            const V = janela(balcao(t));
            palco.classList.toggle('em-pe', t.emPe);
            palco.classList.toggle('estreita', t.estreita);
            palco.classList.toggle('comprida', t.comprida);
            palco.classList.toggle('baixa', t.baixa);
            placa(titulo, V, 4, 585);
            placa(pacote, V, t.emPe || t.baixa ? 5 : 4, 585);
        },
        escrever(p, c, t) {
            const V = janela(c);
            mostrar(titulo, 1 - suave(.1, .13, p));
            prender(titulo, V, lugar(titulo));
            const medindo = suave(.142, .158, p) * (1 - suave(.29, .305, p)), D = janela(c, BALCAO.peca);
            mostrar(cota, medindo);
            if (medindo > 0) {
                prender(cota, D, DE_CIMA.origem, DE_CIMA.por);
                const mm = entre(40, 21, suave(.16, .215, p)), meia = 31.5 * mm / 21;
                for (const [linha, y] of [[cima, 485.9 - meia], [baixo, 485.9 + meia]]) {
                    linha.setAttribute('y1', String(y));
                    linha.setAttribute('y2', String(y));
                }
                haste.setAttribute('y1', String(485.9 - meia));
                haste.setAttribute('y2', String(485.9 + meia));
                numero.textContent = `${Math.round(mm)} mm`;
            }
            mostrar(rosca, suave(.215, .232, p) * (1 - suave(.29, .305, p)));
            if (t.emPe)
                rosca.style.transform = '';
            else
                prender(rosca, D, canto(DE_CIMA, 1135, 320), DE_CIMA.por);
            mostrar(n6, suave(.468, .488, p) * (1 - suave(.558, .575, p)));
            prender(n6, V, t.estreita ? canto(N6, 474, 838) : canto(N6, -7, 510), N6.por);
            mostrar(milheiro, suave(.69, .712, p) * (1 - suave(.77, .79, p)));
            prender(milheiro, janela(c, .8), [t.emPe ? 692 : 296, t.comprida ? 795 : 806]);
            mostrar(pacote, suave(.962, .982, p));
            prender(pacote, V, lugar(pacote));
            mostrar(marca, t.emPe ? 1 - suave(.115, .135, p) * (1 - suave(.31, .33, p)) : 1);
            mostrar(pular, (1 - suave(.93, .95, p)) * (t.emPe ? 1 - suave(.68, .7, p) * (1 - suave(.78, .8, p)) : 1));
        },
    };
}
