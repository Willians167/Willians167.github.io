export const VS = `#version 300 es
in vec2 q;uniform vec4 R,V;out vec2 uv,im;void main(){uv=q;im=R.xy+q*R.zw;vec2 n=(im-V.xy)/V.zw;gl_Position=vec4(n.x*2.-1.,1.-n.y*2.,0,1);}`;
const cab = `#version 300 es
precision highp float;in vec2 uv,im;out vec4 cor;uniform sampler2D T;uniform vec4 V;uniform float t;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h2(vec2 p){return vec2(h1(p),h1(p+17.3));}
float rd(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*rd(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}`;
export const FOTO = cab + `
uniform vec3 olhar,olhoE,olhoD;uniform float alfa,modo,k,giro,borrao,lente,desce,palpebra;
float sino(vec2 p,vec2 c,float s){vec2 d=(p-c)/s;return exp(-dot(d,d)*.5);}
float iris(vec2 p,vec2 c){return clamp((30.-distance(p,c))/9.,0.,1.);}
// Só a íris anda, dentro do olho: a cabeça é a da foto, sem esticar o rosto nem perder a perspectiva.
vec2 virar(vec2 p){return p-vec2(olhoE.z,olhoD.z)*(iris(p,olhoE.xy)+iris(p,olhoD.xy))*olhar.z;}
vec4 foto(vec2 p){
if(palpebra>=0.){vec2 e=(p-vec2(608,160))/vec2(496,368);if(any(lessThan(e,vec2(0)))||any(greaterThan(e,vec2(1))))return vec4(0);return texture(T,e);}
return vec4(texture(T,clamp(p/vec2(1728,1152),.003,.997)).rgb,1);}
vec4 cabeca(vec2 p){float w=smoothstep(690.,520.,p.y)*smoothstep(500.,330.,abs(p.x-858.));vec4 s=vec4(0);const int N=11;
for(int i=0;i<N;i++){float j=float(i)/float(N-1)-.5,a=(giro+borrao*j)*w,c=cos(a),z=sin(a);vec2 d=p-vec2(858,640);d.x-=borrao*j*150.*w;s+=foto(mat2(c,z,-z,c)*d+vec2(858,640));}
return s/float(N);}
// Espuma: cresce bolha por bolha, do alto da cabeça e da água para fora.
float espuma(vec2 p){const float L=30.;vec2 g=floor(p/L);float m=0.;
for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 c=g+vec2(x,y),o=(c+.15+.7*h2(c))*L;
float v=min(distance(o,vec2(858,120))/620.,distance(o*vec2(.62,1.),vec2(858.*.62,650))/560.)+(fbm(o*.012)-.45)*.5;
float r=clamp((k*1.5-v)*3.4,0.,1.)*L*1.25,d=distance(p,o);m=max(m,smoothstep(r+4.,r-5.,d+(rd(p*.22)-.5)*7.)*step(.5,r));}return m;}
vec2 gotas(vec2 s,float L,float semente,inout float luz){vec2 g=floor(s/L),f=vec2(0);
for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 c=g+vec2(x,y);float h=h1(c+semente);if(h>lente*.26)continue;
vec2 o=(c+.2+.6*h2(c+semente))*L;o.y+=desce*L*.5*h1(c+semente+9.);float r=L*(.06+.2*h1(c+semente+3.))*smoothstep(0.,.08,lente*.26-h);
vec2 d=(s-o)/vec2(1.,1.18);float n=length(d)/r*(.82+.36*rd(s*(1.1/r)+c*3.));if(n<1.){f=-d*2.6*sqrt(1.-n*n*.6)*smoothstep(1.,.7,n);luz=.2*smoothstep(.2,.05,length((d/r+vec2(.3,.42))*vec2(1.,1.7)))+.07*smoothstep(.2,.9,d.y/r)-.09*smoothstep(.6,1.,n)*smoothstep(.3,-.6,d.y/r);}}return f;}
void main(){vec2 p=im;float m=1.,brilho=0.,luz=0.;
if(lente>0.){vec2 s=(im-V.xy)/V.w;vec2 f=gotas(s,.085,1.,luz);if(f==vec2(0))f=gotas(s,.15,5.,luz);p+=f*V.w;}
vec2 b=p;
if(modo==1.)m=espuma(p);
if(modo==2.){float e=-140.+k*1460.+(fbm(vec2(p.x*.006,k*3.))-.5)*150.+sin(p.x*.045)*7.,d=e-p.y;m=smoothstep(-3.,10.,d);
float faixa=smoothstep(0.,26.,d)*smoothstep(210.,40.,d)*smoothstep(1.,.8,abs(p.x-864.)/mix(250.,650.,smoothstep(470.,560.,p.y)));float n=fbm(vec2(p.x*.05,p.y*.008-k*16.))-.47;b.x+=n*46.*faixa;brilho=max(0.,n)*faixa*.6;}
if(modo==3.){float e=p.x*.75-p.y*.35+(fbm(p*.007)-.5)*420.;m=smoothstep(0.,300.,k*1950.-430.-e);}
b=virar(b);vec4 c=borrao>.002||abs(giro)>.001?cabeca(b):foto(b);
if(palpebra>=0.){float meio=(b.x<858.?olhoE.y:olhoD.y);c*=smoothstep(3.,-3.,b.y-(meio-36.+palpebra*80.));}
c.rgb+=(brilho+luz)*c.a+(h1(gl_FragCoord.xy)-.5)*.012*c.a;
cor=vec4(clamp(c.rgb,0.,1.),c.a)*m*alfa;}`;
export const BOLHA = cab + `uniform float cor0,estouro;
void main(){vec2 d=uv*2.-1.;float r=length(d);
if(estouro>0.){float a=atan(d.y,d.x),e=.45+estouro*.5,g=smoothstep(.07*(1.-estouro),0.,abs(r-e))*step(.35,h1(vec2(floor(a*6.),cor0)));cor=vec4(vec3(1),1)*g*(1.-estouro)*.9;return;}
if(r>1.)discard;float z=sqrt(1.-r*r),aro=pow(1.-z,2.2),f=cor0*6.28+r*7.+d.y*2.4+fbm(d*1.6+t*.12+cor0*9.)*5.;
vec3 pel=.5+.5*cos(f+vec3(0,2.1,4.2));vec3 c=mix(vec3(.93,.95,1.),pel,.5);float a=aro*.75+.05;
vec2 j=d-vec2(-.42,-.46);float jan=smoothstep(.17,.12,abs(j.x+j.y*.35))*smoothstep(.2,.14,abs(j.y))*(1.-.65*smoothstep(.022,.0,min(abs(j.x+j.y*.35),abs(j.y))));
float volta=smoothstep(.2,.0,distance(d,vec2(.5,.52)))*.4;a*=smoothstep(1.,.96,r);
cor=vec4(c*a+vec3(jan*.85+volta),clamp(a+jan*.85+volta,0.,1.));}`;
