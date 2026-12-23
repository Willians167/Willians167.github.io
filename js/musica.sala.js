import { Pintor, entre, limitar } from './nucleo.js';
const LARGURA = 1536, ALTURA = 864;
export const ORDEM = ['violao', 'baixo', 'teclado', 'cajon', 'voz'];
const LUZ = { violao: [205, 560], baixo: [470, 540], teclado: [1165, 500], cajon: [1335, 745], voz: [795, 400] };
const VS = `#version 300 es
in vec2 q;uniform vec4 V;out vec2 p;void main(){p=V.xy+q*V.zw;gl_Position=vec4(q.x*2.-1.,1.-q.y*2.,0,1);}`;
const FS = `#version 300 es
precision highp float;in vec2 p;out vec4 cor;uniform sampler2D T;uniform vec3 L[5],F;uniform float t,alfa,base,ganho,vio,bai;
vec2 corda(vec2 a,vec2 b,float larga,float cordas,float forca){vec2 d=b-a;float c=length(d);d/=c;vec2 n=vec2(-d.y,d.x),r=p-a;float s=dot(r,d)/c,l=dot(r,n)/larga;
if(s<0.||s>1.||abs(l)>1.)return vec2(0);return n*sin(3.1416*s)*sin(t*61.+floor((l*.5+.5)*cordas)*2.4)*forca*(1.-smoothstep(.8,1.,abs(l)));}
void main(){vec2 u=p+corda(vec2(167,451),vec2(235,624),5.5,6.,vio)+corda(vec2(459,418),vec2(471,610),4.5,4.,bai);
vec3 c=texture(T,u/vec2(${LARGURA},${ALTURA})).rgb;float k=0.;for(int i=0;i<5;i++){vec2 e=(p-L[i].xy)/F[i<2?0:1];k+=L[i].z*exp(-dot(e,e)*2.2);}
c=c*(base+k*ganho*vec3(1.12,.96,.74));c=c/(1.+max(max(c.r,max(c.g,c.b))-.92,0.));cor=vec4(c,1)*alfa;}`;
export function recorte(prop, x, y, h, fx, fy) {
    let w = h * prop;
    if (w > LARGURA) {
        w = LARGURA;
        h = w / prop;
    }
    return [limitar(x - fx * w, 0, LARGURA - w), limitar(y - fy * h, 0, ALTURA - h), w, h];
}
export function entreVistas(a, b, t) {
    const w = Math.exp(entre(Math.log(a[2]), Math.log(b[2]), t)), k = Math.abs(a[2] - b[2]) < 1 ? t : (w - a[2]) / (b[2] - a[2]);
    return [entre(a[0], b[0], k), entre(a[1], b[1], k), w, w * a[3] / a[2]];
}
export async function abrirSala(gl, comNoite = true) {
    const pintor = new Pintor(gl, VS, { sala: FS }), fim = innerWidth < 700 ? '-p' : '';
    const [dia, noite] = await Promise.all([pintor.carregar(`/musica/dia${fim}.webp`), comNoite ? pintor.carregar(`/musica/noite${fim}.webp`) : null]);
    return (V, q) => {
        const tr = q.tremor ?? {}, comum = { F: [175, 195, 0], t: q.t, vio: tr.violao ?? 0, bai: tr.baixo ?? 0 };
        const L = ORDEM.flatMap(n => [LUZ[n][0], LUZ[n][1], q.luzes[n] ?? 0]);
        gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
        const passar = (foto, alfa, base, ganho) => pintor.pintar('sala', foto, [0, 0, 1, 1], V, { ...comum, 'L[0]': L, alfa, base, ganho });
        passar(dia, 1, 1 - q.penumbra, .55 + q.penumbra * .5);
        if (noite && q.noite > .002)
            passar(noite, q.noite, 1, 1.9);
    };
}
