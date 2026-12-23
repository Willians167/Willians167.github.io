const RUIDO = `float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float rd(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*rd(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}`;
export const VS = `#version 300 es
in vec2 q;uniform vec4 R,V;out vec2 uv,im;void main(){uv=q;im=R.xy+q*R.zw;vec2 n=(im-V.xy)/V.zw;gl_Position=vec4(n.x*2.-1.,1.-n.y*2.,0,1);}`;
const cab = `#version 300 es
precision highp float;in vec2 uv,im;out vec4 cor;uniform sampler2D T;uniform float t;` + RUIDO;
export const FUNDO = cab + `uniform vec3 tinta;uniform float kt;
void main(){vec2 p=im;float mar=smoothstep(745.,900.,p.y),agua=smoothstep(728.,750.,p.y);
p+=mar*vec2(sin(p.y*.021+t*.7)*9.+sin(p.x*.008-t*.45)*7.,sin(p.x*.0125+t*.8)*9.+cos(p.y*.03-t*.6)*3.);
p.x+=agua*(1.-mar)*sin(p.y*.35+t*1.6)*2.2;
p+=(1.-agua)*smoothstep(560.,380.,p.y)*(vec2(fbm(p*.012+t*.09),fbm(p*.012+7.-t*.09))-.47)*7.;
p.y=abs(p.y);p.y=min(p.y,2046.-p.y);
vec3 c=texture(T,p/vec2(1536.,1024.)).rgb;float l=dot(c,vec3(.3,.55,.15));
float ceu=smoothstep(740.,560.,im.y);vec3 g=tinta*(.35+l*1.05);
c=mix(c,g,kt*mix(.12,.72,ceu)*(1.-smoothstep(.82,.95,l)*.8));cor=vec4(c,1);}`;
export const PECA = cab + `uniform float sat,sombra,fundo,luz;uniform vec3 ganho;
void main(){vec4 c=texture(T,uv);float al=c.a;if(al<.004)discard;
vec3 k=c.rgb/max(c.a,.02);float l=dot(k,vec3(.3,.59,.11));
k=mix(vec3(l),k,sat);k=(k-.5)*1.12+.47;k*=ganho;
k*=1.-sombra*.42*smoothstep(.62,.25,uv.y);
k*=mix(vec3(1),vec3(.74,.6,.78),smoothstep(.45,.95,uv.x)*.55);
k+=vec3(1.,.66,.25)*max(0.,c.a-texture(T,uv-vec2(.012,.002),2.).a)*luz;
if(fundo>0.)al*=1.-smoothstep(-7.,7.,im.y-(fundo+sin(im.x*.06+t*1.1)*5.));
cor=vec4(clamp(k,0.,1.)*al,al);}`;
export const FOLHA = cab + `uniform float alfa;
void main(){vec4 c=texture(T,uv)*alfa;cor=c*(1.-smoothstep(-7.,7.,im.y-(918.+sin(im.x*.06+t*1.1)*5.)));}`;
export const CALDA = cab + `uniform float nivel,fim,asp;
// O mar de sorvete sobe em ondas e toma a tela.
float crista(float x){float a=sin(3.14159*clamp(nivel,0.,1.));return 1.04-nivel*1.16-a*(.055*sin(x*2.3+1.2+nivel*3.5)+.030*sin(x*5.1-nivel*5.+t*.25)+.012*sin(x*11.+t*.4));}
float campo(vec2 p,out float q,out float z){vec2 w=vec2(fbm(p*.62+vec2(t*.02,3.)),fbm(p*.62+vec2(5.2,1.3-t*.025)))-.5;vec2 v=p+w*1.7;v+=.16*vec2(sin(v.y*3.1+t*.12),cos(v.x*2.7-t*.1));
q=v.y*.85+.22*sin(v.x*1.9+.6)+v.x*.12;z=v.x-v.y*.3;
return .040*sin(q*2.6*6.2832)+.010*rd(vec2(q*34.,z*2.2))+.006*rd(vec2(q*90.,z*4.));}
void main(){vec2 s=vec2(uv.x*asp,uv.y);float b=crista(s.x),d=uv.y-b;float af=fwidth(uv.y)*1.2;if(d<-af){float so=smoothstep(.04,0.,-d)*.28;cor=vec4(vec3(.2,.03,.12)*so,so);return;}float cob=mix(.28,1.,smoothstep(-af,af,d));
float seg=b-1.04+nivel*1.16;vec2 p=vec2(s.x,uv.y+nivel*.5-seg*1.6*exp(-d*5.))*1.2;float q,z,a,c1;float h=campo(p,q,z);const float e=.005;float hx=campo(p+vec2(e,0),a,c1)-h,hy=campo(p+vec2(0,e),a,c1)-h;
float o=pow(1.-clamp(d/.05,0.,1.),2.);vec3 n=normalize(vec3(-vec2(hx,hy)/e*.55+vec2(0.,-1.)*o*.9,1.));
float f=fract(q*.8+.03*rd(vec2(q*40.,z*2.)))*5.;vec3 C[5]=vec3[5](vec3(.80,.09,.33),vec3(.99,.67,.18),vec3(.36,.72,.66),vec3(.66,.71,.33),vec3(.88,.20,.40));
int i=int(f);vec3 c=mix(C[i],C[(i+1)%5],smoothstep(.86,1.,fract(f)));
c=mix(c,mix(vec3(.60,.05,.25),vec3(.72,.09,.32),.5+.5*sin(q*7.)),fim);c*=.9+.2*rd(vec2(q*60.,z*3.));
vec3 L=normalize(vec3(-.45,-.65,.75));float dif=dot(n,L);c*=.5+.68*dif;c=mix(c,c*vec3(.86,.62,.84),clamp(.5-dif,0.,1.));
float es=pow(max(0.,dot(reflect(-L,n),vec3(0,0,1))),30.);vec2 tp=abs(fract(vec2(z*.21+.1,q*.33+.2))*2.-1.)*vec2(.9,.34)+vec2(.05,.03);vec3 lz=vec3(.3,.59,.11);float tinta=dot(textureLod(T,tp,0.).rgb-textureLod(T,tp,4.).rgb,lz);c*=1.+tinta*mix(4.5,2.5,fim);c+=vec3(1.,.9,.72)*es*mix(.12,.05,fim);c+=vec3(1.,.85,.55)*o*.22*(1.-fim);
cor=vec4(clamp(c,0.,1.)*cob,cob);}`;
