import { Pintor, entre, suave } from './nucleo.js';
const LARGURA = 1536, ALTURA = 864, CENTRO = [768, 425], FOCAL = 484;
export const VS_LOJA = `#version 300 es
in vec2 q;out vec2 uv;void main(){uv=q*2.-1.;gl_Position=vec4(uv.x,-uv.y,0,1);}`;
export const LOJA = `#version 300 es
precision highp float;in vec2 uv;out vec4 cor;uniform sampler2D T;uniform vec3 vista;uniform float prop,t,alfa;
void main(){vec3 r=vec3(uv.x*vista.z*prop,uv.y*vista.z,1.);float c=cos(vista.y),s=sin(vista.y);r=vec3(r.x,r.y*c+r.z*s,r.z*c-r.y*s);
c=cos(vista.x);s=sin(vista.x);r=vec3(r.x*c+r.z*s,r.y,r.z*c-r.x*s);vec2 p=vec2(${CENTRO})+${FOCAL}.*r.xy/r.z;
// as samambaias balançam de leve, mais nas pontas
float f=smoothstep(130.,245.,p.y)*smoothstep(255.,235.,p.y)*smoothstep(655.,675.,p.x)*smoothstep(925.,900.,p.x);p.x+=sin(t*1.1+p.x*.05)*1.5*f;
cor=vec4(texture(T,p/vec2(${LARGURA},${ALTURA})).rgb,1)*alfa;}`;
export function mirar(x, y, abre) {
    const lado = Math.atan((x - CENTRO[0]) / FOCAL);
    return { lado, baixo: Math.atan((y - CENTRO[1]) / FOCAL * Math.cos(lado)), abre };
}
function naFoto(v, prop, x, y) {
    const a = x * v.abre * prop, b = y * v.abre, cb = Math.cos(v.baixo), sb = Math.sin(v.baixo), cl = Math.cos(v.lado), sl = Math.sin(v.lado);
    const Y = b * cb + sb, z = cb - b * sb, X = a * cl + z * sl, Z = Math.max(.02, z * cl - a * sl);
    return [CENTRO[0] + FOCAL * X / Z, CENTRO[1] + FOCAL * Y / Z];
}
function naTela(v, prop, x, y) {
    const X = (x - CENTRO[0]) / FOCAL, Y = (y - CENTRO[1]) / FOCAL, cb = Math.cos(v.baixo), sb = Math.sin(v.baixo), cl = Math.cos(v.lado), sl = Math.sin(v.lado);
    const a = X * cl - sl, z = X * sl + cl, b = Y * cb - z * sb, Z = Math.max(.02, Y * sb + z * cb);
    return [a / Z / (v.abre * prop), b / Z / v.abre];
}
export function encaixar(vista, prop) {
    const v = { ...vista };
    for (let i = 0; i < 160; i++) {
        let esq = false, dir = false, cima = false, chao = false;
        for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [-1, 0], [1, 0], [0, -1], [0, 1]]) {
            const [a, b] = naFoto(v, prop, x, y);
            if (a < 1)
                esq = true;
            if (a > LARGURA - 1)
                dir = true;
            if (b < 1)
                cima = true;
            if (b > ALTURA - 1)
                chao = true;
        }
        if (!esq && !dir && !cima && !chao)
            break;
        if ((esq && dir) || (cima && chao) || i > 110)
            v.abre *= .985;
        if (esq !== dir)
            v.lado += esq ? .008 : -.008;
        if (cima !== chao)
            v.baixo += cima ? .008 : -.008;
    }
    return v;
}
export function misturar(a, b, t) {
    return { lado: entre(a.lado, b.lado, t), baixo: entre(a.baixo, b.baixo, t), abre: Math.exp(entre(Math.log(a.abre), Math.log(b.abre), t)) };
}
export function percorrer(paradas, p, prop) {
    let i = 0;
    while (i < paradas.length - 1 && p > paradas[i].sai)
        i++;
    const b = paradas[i], a = paradas[Math.max(0, i - 1)];
    if (i === 0 || p >= b.chega)
        return encaixar(b.vista, prop);
    const t = suave(a.sai, b.chega, p), v = misturar(encaixar(a.vista, prop), encaixar(b.vista, prop), t);
    v.abre *= 1 + .5 * Math.sin(Math.PI * t) * Math.min(1, Math.abs(a.vista.lado - b.vista.lado));
    return encaixar(v, prop);
}
export function caixa(v, prop, [x, y, w, h]) {
    const p = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(([a, b]) => naTela(v, prop, a, b)), X = p.map(c => c[0] / 2 + .5), Y = p.map(c => c[1] / 2 + .5);
    return { x: Math.min(...X), y: Math.min(...Y), x2: Math.max(...X), y2: Math.max(...Y) };
}
export function enquadrar(areas, prop) {
    const x = Math.min(...areas.map(a => a[0])), y = Math.min(...areas.map(a => a[1])), x2 = Math.max(...areas.map(a => a[0] + a[2])), y2 = Math.max(...areas.map(a => a[1] + a[3]));
    let v = encaixar(mirar((x + x2) / 2, (y + y2) / 2, .2), prop);
    for (let abre = .2; abre < .9; abre += .02) {
        v = encaixar(mirar((x + x2) / 2, (y + y2) / 2 + 12, abre), prop);
        if (areas.every(a => { const c = caixa(v, prop, a); return c.x > .02 && c.x2 < .98 && c.y > .05 && c.y2 < .84; }))
            break;
    }
    return v;
}
export async function abrirLoja(gl, aoMover) {
    const canvas = gl.canvas, pintor = new Pintor(gl, VS_LOJA, { loja: LOJA }), foto = await pintor.carregar(enderecoLoja());
    const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let de = mirar(768, 432, .8), para = de, inicio = 0, dura = 0, pedido = () => para;
    const prop = () => canvas.clientWidth / Math.max(1, canvas.clientHeight);
    const quadro = (ms) => {
        const t = dura ? Math.min(1, (ms - inicio) / dura) : 1, v = misturar(de, para, t * t * (3 - 2 * t));
        v.abre *= 1 + .35 * Math.sin(Math.PI * t) * Math.min(1, Math.abs(de.lado - para.lado));
        const agora = encaixar(v, prop());
        gl.viewport(0, 0, canvas.width, canvas.height);
        pintor.pintar('loja', foto, [0, 0, 1, 1], [0, 0, 1, 1], { vista: [agora.lado, agora.baixo, agora.abre], prop: prop(), t: 0, alfa: 1 });
        aoMover(agora, prop());
        if (t < 1)
            requestAnimationFrame(quadro);
        else {
            de = para;
            dura = 0;
            canvas.dataset.parada = 'sim';
        }
    };
    const medir = () => {
        const d = Math.min(devicePixelRatio || 1, 2);
        canvas.width = Math.round(canvas.clientWidth * d);
        canvas.height = Math.round(canvas.clientHeight * d);
        de = para = pedido();
        dura = 0;
        requestAnimationFrame(quadro);
    };
    new ResizeObserver(medir).observe(canvas);
    return {
        ir(vista) {
            pedido = () => vista(prop());
            const agora = performance.now(), t = dura ? Math.min(1, (agora - inicio) / dura) : 1;
            de = misturar(de, para, t * t * (3 - 2 * t));
            para = pedido();
            inicio = agora;
            dura = calmo ? 0 : 900;
            canvas.dataset.parada = '';
            requestAnimationFrame(quadro);
        },
    };
}
export const enderecoLoja = () => innerWidth < 700 ? '/petshop/loja-p.webp' : '/petshop/loja.webp';
