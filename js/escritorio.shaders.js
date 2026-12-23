import { BASE } from './cidade.shaders.js';
export const RUA = [720, 556, 480, 320], CASA = [860, 636, 240, 160], JANELA = [944.375, 717.25, 65.625, 43.75];
const v4 = (r) => `vec4(${r.map(n => n.toFixed(4)).join(',')})`;
const VAO = `const vec4 JAN=${v4(JANELA)};bool foraDoVao(vec2 w){return w.x<.29||w.x>.69||w.y<.2||w.y>.975;}`;
export const DETALHE = BASE + VAO + `uniform float etapa,mistura,some,luz;
void main(){vec2 p=origem(im);vec4 q=etapa<.5?${v4(RUA)}:etapa<1.5?${v4(CASA)}:JAN;vec2 u=(p-q.xy)/q.zw;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)discard;
vec4 c=texture(T,u);vec2 b=smoothstep(vec2(0.),vec2(.13),u)*smoothstep(vec2(0.),vec2(.13,etapa<1.5?.13:.025),1.-u);float a=mistura*b.x*b.y;
if(!foraDoVao((p-JAN.xy)/JAN.zw))a*=1.-some;
c.rgb*=etapa<.5?1.12:etapa<1.5?1.18:1.;
// de longe o vidro é só luz; de perto fica transparente e mostra a sala
c+=vec4(1.,.77,.34,1.)*.96*(1.-c.a)*luz;cor=c*a;}`;
export const SALA = BASE + VAO + `uniform vec4 V;uniform float sx,sy,sl,sa,dentro,abre,rack;
void main(){if(dentro<.5&&foraDoVao((origem(im)-JAN.xy)/JAN.zw))discard;
vec2 u=vec2(sx,sy)+(im-V.xy)/V.zw*vec2(sl,sa);vec3 c=texture(T,u).rgb;
// luzes dos servidores piscam, cada uma no seu tempo
float led=smoothstep(.12,.3,c.g-c.r)*smoothstep(.3,.55,c.g)*step(rack,u.x);vec2 g=floor(u*vec2(150.,100.));float h=fract(sin(dot(g,vec2(12.98,78.23)))*43758.5);
c*=1.-led*.75*step(.55,fract(t*(.25+h*.6)+h*7.));
cor=vec4(mix(vec3(1.,.77,.34)*(.92+.08*smoothstep(.9,.2,u.y)),c,abre),1.);}`;
export const TELAO = BASE + `uniform float forca,ex,ey,dx,dy;
void main(){if((im.x<ex&&im.y>ey)||(im.x>dx&&im.y>dy))discard;cor=vec4(texture(T,uv).rgb,1.)*forca;}`;
const ACASO = `float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}`;
export const GOTAS = BASE + VAO + ACASO + `uniform float forca;
vec4 gota(vec2 d,float r,float px){float larg=r*mix(.12,1.,smoothstep(-1.7,.1,d.y/r));
float s=d.y<0.?max(abs(d.x)-larg,-d.y-1.7*r):length(d)-r;float corpo=1.-smoothstep(-px,px,s),traco=corpo*smoothstep(-px*2.6,-px*.9,s);
float brilho=1.-smoothstep(.75,.95,length((d-vec2(.2,.35)*r)/(r*vec2(.62,.4))));
vec3 c=mix(vec3(.62,.74,.94),vec3(.95,.97,1.),brilho);c=mix(c,vec3(.07,.06,.18),traco);return vec4(c,corpo*mix(.5,.72,max(brilho,traco)));}
void main(){vec2 w=(origem(im)-JAN.xy)/JAN.zw;if(foraDoVao(w))discard;w.x*=1.5;float px=fwidth(w.x);vec4 o=vec4(0.);
// miúdas, paradas
vec2 g=w*46.,i=floor(g);if(h1(i)>.62){vec2 c=(i+.25+.5*vec2(h1(i+3.),h1(i+7.)))/46.;vec4 q=gota(w-c,.0016+.0026*h1(i+11.),px);o=q;}
// graúdas, que escorrem e deixam rastro
float col=floor(w.x*24.),hc=h1(vec2(col,5.));if(hc>.35){float cx=(col+.3+.4*h1(vec2(col,9.)))/24.,vel=.02+.05*h1(vec2(col,2.)),y=fract(t*vel+hc*7.)*1.25-.05;
float anda2=y+.012*sin(t*1.7+hc*30.);vec2 d=vec2(w.x-cx-.0016*sin(w.y*60.+hc*9.),w.y-anda2);float r=.0045+.0045*h1(vec2(col,4.));
float rastro=(1.-smoothstep(r*.3,r*.55,abs(d.x)))*smoothstep(-.2,-.01,d.y)*step(d.y,0.)*.3;vec4 q=gota(d,r,px);
o=vec4(mix(o.rgb,vec3(.78,.86,.98),rastro*(1.-o.a)+step(o.a,0.)*rastro),max(o.a,rastro));o=mix(o,vec4(q.rgb,max(q.a,o.a)),step(.01,q.a));}
o.a*=forca;cor=vec4(o.rgb*o.a,o.a);}`;
export const CHUVA = BASE + ACASO + `uniform vec4 V;uniform float forca,prop,densa;
float camada(vec2 n,float colunas,float altura,float vel,float larg,float px,float s){n.x+=n.y*.2;float x=n.x*colunas,c=floor(x),h=h1(vec2(c,s));
float y=n.y/altura-t*vel*(.8+.4*h)+h*17.,f=fract(y);float existe=step(1.-densa,h1(vec2(c,floor(y)+s)));
float dx=abs(fract(x)-.2-.6*h1(vec2(c+s,floor(y))))/colunas,meia=max(larg,px*.6);
return existe*(1.-smoothstep(meia-px*.5,meia+px*.5,dx))*smoothstep(.15,.85,f)*smoothstep(1.,.93,f);}
void main(){vec2 n=(im-V.xy)/V.zw*vec2(prop,1.);float px=fwidth(n.y);
float a=camada(n,64.,.11,3.2,.0006,px,3.)*.26+camada(n,34.,.2,3.,.0009,px,11.)*.34+camada(n,11.,.42,2.6,.0015,px,23.)*.32;
a*=forca;cor=vec4(vec3(.80,.87,1.)*a,a);}`;
