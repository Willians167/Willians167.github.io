export const VERTICE = `#version 300 es
in vec2 q;uniform vec4 C,P;uniform vec2 G;uniform float sobra;out vec2 uv,w;
void main(){vec2 l=(q-.5)*(1.+2.*sobra);uv=l+.5;vec2 d=l*P.zw;w=P.xy+vec2(d.x*G.x-d.y*G.y,d.x*G.y+d.y*G.x);gl_Position=vec4((w-C.xy)*C.zw,0.,1.);}`;
export const VERTICE_FIO = `#version 300 es
in vec4 a;in vec2 b;uniform vec4 C;uniform vec2 desvio;uniform float meia;out vec2 uv,w;
void main(){uv=vec2(b.y,b.x*.5+.5);w=a.xy;gl_Position=vec4((a.xy+a.zw*b.x*meia+desvio-C.xy)*C.zw,0.,1.);}`;
const LUZ = `uniform vec4 S;uniform vec2 tela;
float fx(float t,float a,float b){const float m=.013;return smoothstep(a-m,a+m,t)*(1.-smoothstep(b-m,b+m,t));}
float sol(vec2 w){float t=dot(w-S.xy,vec2(.899,.438))/S.z+.5;return (fx(t,.165,.24)+fx(t,.28,.385)+fx(t,.42,.522))*S.w;}
vec3 iluminar(vec3 c,vec2 w){
  float s=sol(w);
  vec3 b=mix(vec3(.5),vec3(1.,.95,.82),s);
  c=mix(c-(1.-2.*b)*c*(1.-c),c+(2.*b-1.)*(sqrt(c)-c),step(.5,b));
  vec2 g=gl_FragCoord.xy/tela-.5;float v=dot(vec2(g.x,-g.y)*tela,vec2(.883,.469))/dot(tela,vec2(.883,.469))+.5;
  c=mix(c,vec3(1.,.95,.84),.2*(1.-smoothstep(.2,.48,v)));
  return mix(c,vec3(.04,.012,.024),.34*smoothstep(.44,1.,v));
}`;
const INICIO = `#version 300 es
precision highp float;in vec2 uv,w;uniform sampler2D foto;out vec4 cor;`;
export const MESA = `${INICIO}${LUZ}
uniform vec4 madeira;
float claro(vec3 c){return dot(c,vec3(.35,.5,.15));}
void main(){
  vec2 m=(w-madeira.xy)/madeira.zw,f=m*vec2(3.1,3.7)+vec2(.37,.21);
  // de perto, a foto sozinha fica borrada: um veio fino, da própria foto em escala menor, devolve o detalhe
  float veio=claro(texture(foto,f).rgb)-claro(textureLod(foto,f,5.).rgb);
  vec3 c=texture(foto,m).rgb;
  cor=vec4(iluminar(clamp(c*(1.+veio*2.1),0.,1.)*mix(1.,1.24,sol(w)),w),1.);
}`;
export const PECA = `${INICIO}${LUZ}
uniform float forca;
void main(){vec4 c=texture(foto,uv);if(c.a<.004)discard;vec3 k=iluminar(c.rgb/c.a,w);cor=vec4(k,1.)*c.a*forca;}`;
export const LACO = `${INICIO}${LUZ}
uniform float ate;
void main(){vec4 c=texture(foto,vec2(uv.x,uv.y*.5));float o=texture(foto,vec2(uv.x,uv.y*.5+.5)).r;c*=smoothstep(o-.02,o+.02,ate);if(c.a<.004)discard;cor=vec4(iluminar(c.rgb/c.a,w),1.)*c.a;}`;
export const SOMBRA = `${INICIO}
uniform vec2 desvio,raio;uniform float forca,nivel;
float a(vec2 p){return textureLod(foto,p,nivel).a;}
void main(){
  vec2 p=uv-desvio;float s=a(p)*2.;
  for(int i=0;i<8;i++){float g=float(i)*.785398;vec2 d=vec2(cos(g),sin(g))*raio;s+=a(p+d)+a(p+d*.5);}
  float perto=textureLod(foto,uv-desvio*.16,nivel*.4).a;
  cor=vec4(0.,0.,0.,clamp(s/18.*.5+perto*.34,0.,.8)*forca);
}`;
const COSTURA = `uniform vec2 F[6];uniform float eixo,cabeca,camada;uniform vec2 trecho;
float aparece(){
  float c=mix(w.x,w.y,eixo),v=smoothstep(trecho.x-2.,trecho.x+2.,c)*(1.-smoothstep(trecho.y-2.,trecho.y+2.,c));
  if(camada<.5)return v*step(c,cabeca);
  if(c>cabeca)return v;
  for(int i=0;i<6;i++)if(abs(c-F[i].x)<F[i].y)return v;
  return 0.;
}`;
export const FIO = `${INICIO}${LUZ}${COSTURA}
void main(){float v=aparece();vec4 c=texture(foto,uv)*v;if(c.a<.01)discard;cor=vec4(iluminar(c.rgb/c.a,w),1.)*c.a;}`;
export const SOMBRA_FIO = `${INICIO}${COSTURA}
uniform float forca;
void main(){float d=abs(uv.y-.5)*2.;cor=vec4(0.,0.,0.,forca*(1.-smoothstep(0.,1.,d))*aparece());}`;
export const SALA = `${INICIO}
uniform float forca,veu,alto;
void main(){vec3 c=mix(texture(foto,uv).rgb,vec3(.957,.918,.839),veu*smoothstep(.62,1.,gl_FragCoord.y/alto));cor=vec4(c,1.)*forca;}`;
