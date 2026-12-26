import { Pintor, entre, faixa, suave } from './nucleo.js';
import { SALA, VIOLINOS, camera } from './musica.camera.js';
const VERTICE = `#version 300 es
in vec2 q;uniform vec4 R,V;out vec2 uv,w;
void main(){uv=q;w=R.xy+q*R.zw;vec2 c=(w-V.xy)/V.zw;gl_Position=vec4(c.x*2.-1.,1.-c.y*2.,0.,1.);}`;
const INICIO = `#version 300 es
precision highp float;in vec2 uv,w;uniform sampler2D foto;out vec4 cor;`;
const SHADERS = {
    foto: `${INICIO}uniform float forca;uniform vec3 luz;void main(){vec4 c=texture(foto,uv);cor=vec4(c.rgb*luz,c.a)*forca;}`,
    brilho: `${INICIO}uniform float forca;void main(){cor=vec4(texture(foto,uv).rgb*forca,0.);}`,
    parede: `${INICIO}uniform float frase,tamanhos,ate;void main(){cor=texture(foto,uv)*(w.y<420.?frase:tamanhos*(1.-smoothstep(ate-14.,ate+14.,w.x)));}`,
    giz: `${INICIO}uniform float ate,apaga,resto,largura,borra;uniform vec3 luz;
void main(){
  if(uv.y>.965)discard;
  vec2 lugar=vec2(uv.x,uv.y*.5),s=(w-vec2(436.,130.))/.34+vec2(74.,72.);
  float vez=textureLod(foto,lugar+vec2(0.,.5),0.).r*1.02;
  vec4 c=texture(foto,lugar)*smoothstep(vez,vez+.015,ate*1.015);
  if(apaga>0.){
    // a mão vai e volta com o apagador: a beirada é um ziguezague que anda para a direita
    float k=(s.y-100.)/98.,i=floor(k),f=k-i,impar=mod(i,2.);
    float x=130.+apaga*1700.+(1.-f)*(1.-f)*(impar*40.-20.)+2.*f*(1.-f)*(impar*180.-90.)+f*f*(20.-impar*40.);
    c*=apaga<1.?smoothstep(x-6.,x+10.,s.x):0.;
    vec4 p=vec4(0.);float soma=0.;
    for(int n=-3;n<=3;n++){float g=exp(-float(n*n)*.22);p+=g*textureLod(foto,vec2(uv.x+float(n)*18./largura,min(lugar.y,.47)),borra);soma+=g;}
    c+=p/soma*resto*.3*(1.-c.a);
  }
  cor=vec4(c.rgb*luz,c.a);
}`,
};
const LOUSA = [436, 130, 563, 291.7], EM_PE = [614.84, 130, 200.6, 291.7], INTEIRA = [0, 0, SALA.largura, SALA.altura], PAREDE = [1040, 236, 360, 216];
const LOUSAS = ['ola', 'ode', 'acordes', 'recital'];
export async function abrirSala(gl, emPeAgora, aoChegar) {
    const pintor = new Pintor(gl, VERTICE, SHADERS), fotos = {}, pedidas = new Set();
    const trazer = async (...nomes) => {
        await Promise.all(nomes.filter(n => !pedidas.has(n)).map(async (n) => {
            pedidas.add(n);
            fotos[n] = await pintor.carregar(`/musica/${n}.webp`);
            aoChegar();
        }));
    };
    const giz = (nome, emPe) => `giz-${nome}${emPe ? '-p' : ''}`;
    const pintar = (shader, nome, onde, V, valores = {}) => { const foto = fotos[nome]; if (foto)
        pintor.pintar(shader, foto, onde, V, valores); };
    await trazer('manha', 'lousa', 'violino', giz('ola', emPeAgora()));
    void trazer(giz('ode', emPeAgora()), 'parede').then(() => trazer('tarde', giz('acordes', emPeAgora()))).then(() => trazer('noite', 'lampadas', giz('recital', emPeAgora())));
    return {
        pintar(p, largo, alto) {
            const emPe = largo < alto, V = camera(p, largo, alto), tarde = suave(.42, .5, p), noite = suave(.8, .9, p), branco = [1, 1, 1];
            if (!pedidas.has(giz('ola', emPe)))
                void trazer(...LOUSAS.map(n => giz(n, emPe)));
            gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
            if (tarde < 1 || !fotos.tarde)
                pintar('foto', 'manha', INTEIRA, V, { forca: 1, luz: branco });
            if (tarde > 0 && (noite < 1 || !fotos.noite))
                pintar('foto', 'tarde', INTEIRA, V, { forca: tarde, luz: branco });
            if (noite > 0)
                pintar('foto', 'noite', INTEIRA, V, { forca: noite, luz: branco });
            gl.blendFunc(gl.DST_COLOR, gl.ZERO);
            for (const { onde } of VIOLINOS)
                if (onde[0] < V[0] + V[2] && onde[0] + onde[2] > V[0])
                    pintar('foto', 'violino', onde, V, { forca: 1, luz: branco });
            gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
            const luz = [entre(1, .86, noite), entre(entre(1, .96, tarde), .72, noite), entre(entre(1, .9, tarde), .55, noite)];
            pintar('foto', 'lousa', LOUSA, V, { forca: 1, luz });
            const escrever = (nome, ate, apaga, resto) => { if (ate > 0 && (apaga < 1 || resto > 0))
                pintar('giz', giz(nome, emPe), emPe ? EM_PE : LOUSA, V, { ate, apaga, resto, luz, largura: emPe ? 590 : 1656, borra: emPe ? 5 : 4 }); };
            const trocou = p > .45, passa = suave(.15, .2, p), fim = suave(.785, .825, p);
            escrever('ola', 1, passa, trocou ? .3 : passa);
            escrever('ode', faixa(.2, .385, p), trocou ? 1 : 0, trocou ? .5 : 0);
            escrever('acordes', trocou ? 1 : 0, fim, fim);
            escrever('recital', faixa(.825, .93, p), 0, 0);
            if (noite > 0)
                pintar('brilho', 'lampadas', [LOUSA[0], LOUSA[1], LOUSA[2], 40], V, { forca: noite });
            const perto = suave(.4, .45, p) * (1 - suave(.62, .67, p));
            if (perto > 0)
                pintar('parede', 'parede', PAREDE, V, { tamanhos: perto, frase: suave(.565, .595, p) * (1 - suave(.62, .65, p)), ate: entre(1040, 1400, faixa(.42, .57, p)) });
            return { noite };
        },
    };
}
