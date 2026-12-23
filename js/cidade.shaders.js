export const VS = `#version 300 es
in vec2 q;uniform vec4 R,V;out vec2 uv,im;
void main(){uv=q;im=R.xy+q*R.zw;vec2 n=(im-V.xy)/V.zw;gl_Position=vec4(n.x*2.-1.,1.-n.y*2.,0,1);}`;
export const BASE = `#version 300 es
precision highp float;in vec2 uv,im;out vec4 cor;uniform sampler2D T;uniform float t,anda,noite,plano,chuva;
const vec2 FIM=vec2(778.,590.),TAM=vec2(1536.,1024.);
// Avanço da câmera. No plano próximo, o que está longe do ponto de fuga está perto de nós e cresce mais; o horizonte quase não muda.
vec2 origem(vec2 p){vec2 d=p-FIM;float r=pow(pow(abs(d.x),4.)+pow(abs(d.y),4.),.25);return FIM+d/(1.+anda*(.12+.0026*r*plano));}
// Noite: azul profundo no alto, roxo no horizonte.
vec3 escurecer(vec3 c,float y){float l=dot(c,vec3(.3,.59,.11));vec3 n=mix(vec3(l),c,.45)*mix(vec3(.21,.21,.50),vec3(.44,.27,.62),smoothstep(60.,420.,y)*smoothstep(700.,430.,y));
vec3 ocaso=c*vec3(1.02,.62,.95);return mix(mix(c,ocaso,smoothstep(0.,.5,noite)),n,smoothstep(.25,1.,noite));}
`;
export const CIDADE = BASE + `
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){vec2 p=origem(im),u=p/TAM;vec4 o=texture(T,u);if(o.a<.004||u.x<0.||u.x>1.||u.y>1.)discard;vec3 c=o.rgb/o.a;
// realce do traço, para a ampliação não borrar o nanquim
vec2 e=1.1/TAM;vec3 b=(texture(T,u+vec2(e.x,0)).rgb+texture(T,u-vec2(e.x,0)).rgb+texture(T,u+vec2(0,e.y)).rgb+texture(T,u-vec2(0,e.y)).rgb)*.25;
c=clamp(c+(c-b)*(.35+anda*1.3)*step(.99,o.a),0.,1.);
vec3 k=escurecer(c,p.y);float ceu=smoothstep(400.,300.,p.y)*(1.-plano);
// estrelas no céu limpo
vec2 g=floor(im/9.);float s=step(.9955,h1(g))*smoothstep(1.7,.4,length(fract(im/9.)*9.-4.5));k+=vec3(.9,.85,.75)*s*ceu*(1.-chuva)*smoothstep(.75,1.,noite)*(.65+.35*sin(t*1.6+h1(g+3.)*40.));
// o sol vira lua
float d=length(p-vec2(1039.,389.)),disco=smoothstep(72.,68.,d)*smoothstep(.55,.8,c.g)*smoothstep(424.,410.,p.y)*(1.-plano);
k=mix(k,mix(c,vec3(1.,.95,.82),.85),disco*smoothstep(.2,1.,noite));
k+=vec3(.55,.40,.42)*exp(-max(0.,d-68.)/60.)*(1.-disco)*.45*smoothstep(.4,1.,noite)*smoothstep(470.,400.,p.y)*(1.-plano);
// nuvem de chuva: fecha o céu e vela a lua
k=mix(k,mix(vec3(.062,.062,.19),vec3(.15,.10,.27),smoothstep(0.,400.,p.y)),chuva*ceu*(.72-.24*disco));k*=1.-.12*chuva;
cor=vec4(clamp(k,0.,1.)*o.a,o.a);}`;
export const LUZES = BASE + `
void main(){vec2 p=origem(im),u=p/TAM;float l=texture(T,u).r,halo=textureLod(T,u,3.).r*.55+textureLod(T,u,4.6).r*.7;
// cada quarteirão acende no seu tempo
vec2 q=floor(p/vec2(46.,58.));float a=fract(sin(dot(q,vec2(12.98,78.23)))*43758.5),v=smoothstep(a*.6+.2,a*.6+.4,noite)*(.93+.07*sin(t*2.+a*40.));
cor=vec4((vec3(1.,.74,.30)*l*.85+vec3(1.,.48,.16)*halo)*v,0.);}`;
export const COPA = BASE + `
void main(){float peso=smoothstep(560.,60.,uv.y*1024.)*smoothstep(1480.,900.,uv.x*1536.);
vec2 u=uv+peso*vec2(sin(t*.9+uv.y*9.),cos(t*.7+uv.x*11.))*vec2(.0022,.0028);vec4 c=texture(T,u);if(c.a<.004)discard;
cor=vec4(escurecer(c.rgb/c.a,40.)*c.a,c.a);}`;
