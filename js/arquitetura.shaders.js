export const VS = `#version 300 es
in vec2 q;uniform vec4 R,V;out vec2 uv,im;
void main(){uv=q;im=R.xy+q*R.zw;vec2 n=(im-V.xy)/V.zw;gl_Position=vec4(n.x*2.-1.,1.-n.y*2.,0,1);}`;
const BASE = `#version 300 es
precision highp float;in vec2 uv,im;out vec4 cor;uniform sampler2D T;uniform float t,hora,frente;uniform vec3 g0,gx,gy;
const vec2 TAM=vec2(1536.,1024.);const vec3 PAPEL=vec3(.996,.961,.898),TELA=vec3(.043,.098,.165),LINHA=vec3(.70,.86,.95),W=vec3(.3,.59,.11);
// hora: 0 manhã, .5 fim da tarde, 1 noite
vec3 papel(){vec3 a=mix(PAPEL,vec3(.98,.80,.62),smoothstep(.1,.5,hora));return mix(a,vec3(.075,.105,.20),smoothstep(.5,.95,hora));}
vec3 iluminar(vec3 c){vec3 a=mix(c,c*vec3(1.10,.86,.64),smoothstep(.1,.5,hora));float l=dot(c,W);vec3 n=mix(vec3(l),c,.5)*vec3(.24,.29,.50);return mix(a,n,smoothstep(.5,.95,hora));}
float dePapel(vec3 c){return 1.-smoothstep(.03,.10,distance(c,PAPEL));}
// Varredura: distância até a linha que transforma desenho técnico em matéria. Positiva onde já passou.
float passou(){return frente>=1.?9.:frente<=0.?-9.:frente*2.5-.65-(im.x*.55+(1024.-im.y)*.75)/1610.;}
float materia(){return smoothstep(.20,.215,passou());}
float malha(vec2 m,float passo){vec2 g=m/passo,d=abs(fract(g-.5)-.5)/fwidth(g);return 1.-min(min(d.x,d.y),1.);}
// Fundo: tela de projeto com malha de 1 m e 5 m; depois da varredura, papel com a mesma malha quase apagada.
vec3 cenario(){vec2 d=im-g0.xy;vec2 m=vec2(d.x*gy.y-d.y*gy.x,d.y*gx.x-d.x*gx.y)/(gx.x*gy.y-gx.y*gy.x);
float g=max(malha(m,1.)*.45,malha(m,5.)),longe=smoothstep(34.,10.,length(m-vec2(11.,7.)));g*=longe;
vec3 a=mix(TELA*(.8+.35*longe),LINHA,g*.20),p=papel(),b=mix(p,mix(vec3(.35,.25,.2),LINHA,smoothstep(.55,.8,hora)),g*.10);return mix(a,b,materia());}
vec3 fio(vec3 c){float d=(passou()-.207)*1610.;return frente<=0.||frente>=1.?c:mix(c,vec3(1.,.56,.30),smoothstep(3.,1.,abs(d))+.28*smoothstep(70.,0.,abs(d)));}
`;
export const FUNDO = BASE + `void main(){cor=vec4(fio(cenario()),1);}`;
export const FOLHA = BASE + `uniform float alfa,varre,solo,agua,nitido;
float chao(float x){return x<403.?640.+(x-260.)*.615:x<541.?728.+(x-403.)*.486:795.-(x-541.)*.187;}
bool lago(vec2 p){return p.y>784.-(p.x-856.)*.206&&p.y<822.-(p.x-925.)*.224&&p.y>687.+(p.x-1320.)*.263&&p.y<782.+(p.x-856.)*.58;}
void main(){vec2 u=uv;
if(agua>0.&&lago(im))u.x+=(sin(im.y*.55+t*1.5)+sin(im.y*.23-t*1.1+im.x*.02))*agua/TAM.x;
vec4 o=texture(T,u);float al=o.a*alfa;if(al<.004)discard;vec3 c=o.rgb/o.a;
if(solo>0.)al*=smoothstep(1.5,-1.5,im.y-chao(im.x));
if(varre>0.)al*=smoothstep(.0,.05,passou());
vec4 b=textureLod(T,u,1.4);vec3 macio=b.a>.9?b.rgb/b.a:c;vec4 b2=textureLod(T,u,2.6);float l=dot(c,W),m=dot(b2.rgb/max(b2.a,.05),W);
float pp=dePapel(c),k=materia();
float risco=clamp(smoothstep(.03,.17,m-l)+smoothstep(.13,.05,l)*.35,0.,1.),terra=smoothstep(.24,.36,c.r-c.g)*smoothstep(.55,.72,c.r)*smoothstep(.46,.36,c.b);
vec3 tec=mix(mix(TELA*(.9+1.0*m),c*vec3(1.02,.86,.8),terra*.85),LINHA,risco*.9);
vec3 viva=iluminar(clamp(c+(c-macio)*nitido,0.,1.));
vec3 r=mix(mix(tec,viva,k),cenario(),pp);cor=vec4(clamp(fio(r),0.,1.)*al,al);}`;
export const SOMBRA = BASE + `uniform float forca;
void main(){vec2 d=(im-vec2(770.,600.))/vec2(560.,170.);float a=forca*smoothstep(1.,.2,length(d));cor=vec4(vec3(.10,.06,.05)*a,a);}`;
export const LUZ = BASE + `uniform float noite;
void main(){vec2 u=uv;float comodo=im.x<680.?(im.y<540.?.15:.0):(im.y<500.?.5:.3),v=smoothstep(comodo*.5+.05,comodo*.5+.4,noite);
float l=texture(T,u).r,halo=textureLod(T,u,5.).r*.30+textureLod(T,u,6.5).r*.55;
vec2 e=vec2(im.x+sin(im.y*.5+t*1.4)*3.,1375.-im.y*1.0-(im.x-1100.)*.38);float ref=texture(T,e/TAM).r*smoothstep(0.,8.,im.y-(790.-(im.x-856.)*.206))*smoothstep(0.,8.,820.-(im.x-925.)*.224-im.y)*step(870.,im.x)*step(im.x,1400.);
cor=vec4((vec3(1.,.70,.34)*l*.88+vec3(1.,.50,.20)*halo*.55+vec3(1.,.62,.28)*ref*.4)*v,0.);}`;
