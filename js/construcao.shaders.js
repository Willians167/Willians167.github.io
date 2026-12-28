export const VERTICE = `#version 300 es
in vec2 q;uniform vec4 R,V;out vec2 uv,w;
void main(){uv=q;w=R.xy+q*R.zw;vec2 c=(w-V.xy)/V.zw;gl_Position=vec4(c.x*2.-1.,1.-c.y*2.,0.,1.);}`;
const INICIO = `#version 300 es
precision highp float;in vec2 uv,w;uniform sampler2D foto;uniform float forca;out vec4 cor;
float beira(vec2 p,vec2 n){vec2 b=min(p,1.-p)/n;return clamp(b.x,0.,1.)*clamp(b.y,0.,1.);}`;
const CAMERA = `uniform vec3 olho;
// ponto do balcão visto por este pixel, em pixels da foto; z sai da altura do olho até o tampo
vec3 tampo(){float z=olho.z+(777.-olho.y)/max(w.y,.001);return vec3(905.+(olho.x+w.x*(z-olho.z)-905.)/z,470.+307./z,z);}`;
export const SHADERS = {
    foto: `${INICIO}uniform float borda;uniform vec3 luz;void main(){vec4 c=texture(foto,uv);cor=vec4(c.rgb*luz,c.a)*forca*(borda>0.?beira(uv,vec2(borda)):1.);}`,
    painel: `${INICIO}uniform vec3 parte;void main(){cor=vec4(texture(foto,vec2(parte.x+uv.x*parte.y,(152.+uv.y*625.)/1008.)).rgb*parte.z,1.)*forca;}`,
    cor: `${INICIO}uniform vec3 luz;void main(){cor=vec4(luz*mix(1.,.55,uv.x),1.)*forca;}`,
    portal: `${INICIO}void main(){if(w.x<459.||w.x>1325.||w.y<152.||w.y>778.)discard;cor=texture(foto,uv);}`,
    sombra: `${INICIO}uniform float redonda;void main(){
    float a=redonda>.5?smoothstep(1.,.1,length(uv*2.-1.)):smoothstep(0.,1.,beira(uv,vec2(redonda<0.?-redonda:.2)));cor=vec4(0.,0.,0.,a*forca);}`,
    balcao: `${INICIO}${CAMERA}void main(){if(w.y<=0.)discard;vec3 p=tampo();float f=fwidth(p.z)+1e-5;if(p.z>1.02)discard;
    cor=texture(foto,vec2(p.x,max(p.y,784.))/vec2(1792.,1008.))*smoothstep(1.+f,1.,p.z)*smoothstep(.62-f,.62,p.z);}`,
    frente: `${INICIO}void main(){vec3 c=mix(texture(foto,vec2(w.x/1792.,min(w.y,1003.)/1008.)).rgb,textureLod(foto,vec2(w.x/1792.,.985),4.).rgb,smoothstep(985.,1003.,w.y));cor=vec4(c*mix(1.,.12,smoothstep(985.,1120.,w.y)),1.);}`,
    papel: `${INICIO}${CAMERA}void main(){if(w.y<=0.)discard;vec2 p=(tampo().xy-vec2(670.6,793.4))/vec2(437.5,110.3);if(p!=clamp(p,0.,1.))discard;cor=texture(foto,p)*forca;}`,
    cima: `${INICIO}void main(){vec2 p=(w-vec2(524.1,593.))/vec2(734.93,413.4),d=abs(p-.5)-.5;float fora=max(max(d.x,d.y),0.);
    vec3 c=textureLod(foto,clamp(p,.012,.988),6.).rgb;
    if(fora<.08)c=mix(texture(foto,clamp(p,.002,.998)).rgb,c,smoothstep(-.03,.05,max(d.x,d.y)));cor=vec4(c,1.)*forca;}`,
    corredor: `${INICIO}${CAMERA}void main(){
    vec3 c=olho+vec3(8.,18.,0.);
    if(c.z<1.){vec2 v=c.xy+w*(1.-c.z)-vec2(8.,18.);if(v.x<500.||v.x>1212.||v.y<168.||v.y>800.)discard;}
    float t=5.8-c.z;
    t=min(t,((w.x<0.?509.:1375.)-c.x)/(abs(w.x)<.01?.01*sign(w.x+.001):w.x));
    float v=((w.y<0.?-169.:821.)-c.y)/(abs(w.y)<.01?.01*sign(w.y+.001):w.y);bool piso=v<t&&w.y>0.;t=min(t,v);
    // perto da câmera o teto e o piso saem da foto: ali o corredor se repete em profundidade, com as linhas no lugar
    float z=c.z+t;vec2 P=c.xy+w*t-vec2(913.,488.);float k=P.y<0.?-P.y/310.:P.y/287.;if(piso)k=max(k,P.x/284.);if(z<k)z=2.*k-z;vec2 p=vec2(913.,488.)+P/z;
    cor=vec4(texture(foto,clamp((p-vec2(508.9,175.3))/vec2(691.2,602.6),.003,.997)).rgb,1.);}`,
    gaveta: `${INICIO}uniform float abre;const vec2 F=vec2(660.,-689.);const float D=.2212;
  vec4 ver(vec2 g){return texture(foto,(g-vec2(424.,222.))/vec2(720.,570.));}
  void main(){
    float s=1./(1.-abre*D),q=(s-1.)/.284,e=mix(484.,434.,q),d=mix(1026.,1130.,q),topo=mix(243.,548.,q),pe=mix(477.,768.,q),labio=max(28.*q,.01);
    vec2 g=w;float f=max(fwidth(g.x),.6);
    // sombra na parede, embaixo e dos lados da frente
    float dentroX=smoothstep(e-26.*q-1.,e+18.,g.x)*smoothstep(d+26.*q+1.,d-18.,g.x);
    float a=q*.6*dentroX*smoothstep(pe+46.*q+1.,pe-10.,g.y)*smoothstep(topo-30.,topo+50.,g.y);
    vec4 c=vec4(0.,0.,0.,a);
    if(g.y<topo&&g.y>231.){
      float k=(g.y-F.y)/954.;vec2 b=g;
      if(k>1.){float fundo=D-abre*D+1.-1./k;b=F+(g-F)*(1./(1.-fundo))/k;}
      float lado=max(k-1.,0.)/.284,x0=mix(492.,438.,lado),x1=mix(1010.,1130.,lado);
      if(g.y<479.){x0=min(x0,474.);x1=max(x1,1028.);b=g.x<mix(492.,438.,lado)||g.x>mix(1010.,1130.,lado)?g:b;}
      float m=smoothstep(x0-f,x0+f,g.x)*smoothstep(x1+f,x1-f,g.x);
      vec4 t=ver(b);t.rgb*=mix(.35,1.,smoothstep(0.,.35,abre));c=mix(c,t,m);
    }
    float frente=smoothstep(e-f,e+f,g.x)*smoothstep(d+f,d-f,g.x)*smoothstep(topo-labio-f,topo-labio+f,g.y)*smoothstep(pe+f,pe-f,g.y);
    if(frente>0.){vec2 b=vec2(434.+(g.x-e)/(d-e)*696.,g.y>topo?548.+(g.y-topo)/(pe-topo)*220.:520.+(g.y-topo+labio)/labio*28.);c=mix(c,ver(b),frente);}
    // toda aberta, a foto entra inteira, com a sombra de verdade
    c=mix(c,ver(g),smoothstep(.9,1.,abre)*smoothstep(0.,1.,beira((g-vec2(424.,222.))/vec2(720.,570.),vec2(.015,.02))));
    cor=c*forca;
  }`,
    fechada: `${INICIO}void main(){cor=texture(foto,vec2(484.+uv.x*542.,243.+uv.y*234.)/vec2(1536.,864.))*forca;}`,
};
