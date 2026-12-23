import { Pintor, entre, limitar, suave } from './nucleo.js';
const LARGURA = 1536, ALTURA = 864, FUGA = [768, 400], PERTO = .74;
const LUGAR = { balcao: [518.5, 487.5, 452, 346], carrinho: [974.5, 567, 203.5, 255], lata: [729.5, 524, 52.5, 58.5], furadeira: [860, 512, 59.5, 68.5], piso: [814.5, 559.5, 68, 27.5] };
const VS = `#version 300 es
in vec2 q;uniform vec4 R,V;out vec2 u;void main(){u=q;vec2 p=(R.xy+q*R.zw-V.xy)/V.zw;gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0,1);}`;
const CABECA = '#version 300 es\nprecision highp float;in vec2 u;out vec4 cor;uniform sampler2D T;uniform float alfa;';
const FOTO = `${CABECA}void main(){cor=texture(T,u)*alfa;}`;
const SOMBRA = `${CABECA}void main(){vec2 d=u*2.-1.;float k=1.-smoothstep(.15,1.,length(d));cor=vec4(0,0,0,k*k*alfa);}`;
const PARADAS = [
    { chega: 0, sai: .05, x: 768, h: 850, topo: 0, xPe: 744, hPe: 864 },
    { chega: .115, sai: .165, x: 330, h: 690, topo: 0, xPe: 238 }, { chega: .205, sai: .235, x: 215, h: 400, topo: 225, xPe: 190, hPe: 480, topoPe: 200 },
    { chega: .305, sai: .345, x: 640, h: 690, topo: 0, xPe: 570 }, { chega: .385, sai: .415, x: 610, h: 380, topo: 240, xPe: 590, hPe: 480, topoPe: 200 },
    { chega: .49, sai: .53, x: 890, h: 690, topo: 0, xPe: 928 }, { chega: .57, sai: .6, x: 925, h: 360, topo: 190, xPe: 925, hPe: 480, topoPe: 175 },
    { chega: .68, sai: .72, x: 1210, h: 690, topo: 0, xPe: 1275 }, { chega: .76, sai: .785, x: 1330, h: 400, topo: 170, xPe: 1330, hPe: 480, topoPe: 175 },
    { chega: .9, sai: 1, x: 768, h: 850, topo: 0, xPe: 915, hPe: 864 },
];
function vista(q, prop, empurra) {
    const pe = prop < 1;
    let h = (pe ? q.hPe : undefined) ?? q.h, w = h * prop;
    if (w > LARGURA) {
        w = LARGURA;
        h = w / prop;
    }
    return [limitar(((pe ? q.xPe : undefined) ?? q.x) - w / 2 + empurra, 0, LARGURA - w), limitar((pe ? q.topoPe : undefined) ?? q.topo, 0, ALTURA - h), w, h];
}
export function camera(p, prop, empurra = 0) {
    let i = 0;
    while (i < PARADAS.length - 1 && p > PARADAS[i].sai)
        i++;
    const b = vista(PARADAS[i], prop, empurra);
    if (i === 0 || p >= PARADAS[i].chega)
        return b;
    const a = vista(PARADAS[i - 1], prop, empurra), t = suave(PARADAS[i - 1].sai, PARADAS[i].chega, p);
    const w = Math.exp(entre(Math.log(a[2]), Math.log(b[2]), t)), k = Math.abs(a[2] - b[2]) < 1 ? t : (w - a[2]) / (b[2] - a[2]);
    return [entre(a[0], b[0], k), entre(a[1], b[1], k), w, w / prop];
}
function aFrente(R, V, cheia) {
    const s = Math.min(.6, 1 - V[2] / cheia), lado = V[0] + V[2] / 2 - FUGA[0], m = (1 - s) * PERTO / (PERTO - s), dx = lado - lado * (1 - s) / (PERTO - s);
    return [FUGA[0] + dx + m * (R[0] - FUGA[0]), FUGA[1] + m * (R[1] - FUGA[1]), R[2] * m, R[3] * m];
}
const misturar = (a, b, t) => a.map((v, i) => entre(v, b[i], t));
const centrado = (x, y, w, peca) => { const h = w * LUGAR[peca][3] / LUGAR[peca][2]; return [x - w / 2, y - h / 2, w, h]; };
const VOO = [
    { peca: 'lata', de: [597, 429, 25], solta: [608, 415, 78], ini: .375, pousa: .49 },
    { peca: 'furadeira', de: [919, 275, 34], solta: [925, 330, 92], ini: .56, pousa: .68 },
    { peca: 'piso', de: [1398, 330, 60], solta: [1330, 372, 150], ini: .748, pousa: .9 },
];
export async function abrirLoja(gl) {
    const pintor = new Pintor(gl, VS, { foto: FOTO, sombra: SOMBRA }), pecas = Object.keys(LUGAR);
    const [fundo, ...resto] = await Promise.all(['fundo', ...pecas].map(n => pintor.carregar(`/construcao/${n}.webp`)));
    const foto = Object.fromEntries(pecas.map((n, i) => [n, resto[i]]));
    return (p, prop, empurra) => {
        const V = camera(p, prop, empurra), cheia = Math.min(LARGURA, ALTURA * prop), frente = (R) => aFrente(R, V, cheia);
        gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
        const pintar = (n, R, alfa = 1) => pintor.pintar('foto', foto[n], R, V, { alfa });
        const sombra = (R, alfa) => pintor.pintar('sombra', fundo, R, V, { alfa });
        pintor.pintar('foto', fundo, [0, 0, LARGURA, ALTURA], V, { alfa: 1 });
        sombra(frente([488, 792, 512, 72]), .62);
        pintar('balcao', frente(LUGAR.balcao));
        for (const { peca, de, solta, ini, pousa } of VOO) {
            if (p <= ini)
                continue;
            const sai = suave(ini, ini + .035, p), vai = suave(ini + .045, pousa, p), casa = frente(LUGAR[peca]);
            const R = misturar(misturar(centrado(...de, peca), centrado(...solta, peca), sai), casa, vai);
            R[1] -= Math.sin(Math.PI * vai) * 46;
            if (vai > .6)
                sombra([casa[0] - casa[2] * .08, casa[1] + casa[3] * .82, casa[2] * 1.16, casa[3] * .3], suave(.6, 1, vai) * .6);
            pintar(peca, R, suave(ini, ini + .008, p));
        }
        const anda = suave(.79, .93, p), passa = Math.sin(Math.PI * anda), c = LUGAR.carrinho, g = 1 + passa * .07;
        const carro = [entre(296, c[0], anda), c[1] + passa * 14, c[2] * g, c[3] * g];
        sombra(frente([carro[0] - 14, carro[1] + carro[3] * .74, carro[2] * 1.16, carro[3] * .32]), .5);
        pintar('carrinho', frente(carro));
        return V;
    };
}
