// Sonderlooks: Das fertig gemalte Bild läuft durch ein kleines Grafikprogramm und sieht danach aus wie Pixelspiel, Kreidetafel, Bauplan, Comicheft, Papier, Holzschnitt, Stummfilm oder Neon.
// Der Filter hängt nur von Bild und Zeit ab, darum ist jedes Video wiederholbar. Ohne Grafik gibt es filterDa() = false, dann bleibt der normale Zeichentrick.
import { flaeche } from './stift.js';

const KOPF = `#version 300 es
precision highp float; precision highp int; uniform sampler2D B; uniform vec2 G; uniform float T; uniform float Z; in vec2 uv; out vec4 aus;
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float rausch(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float wolke(vec2 p){ return .5*rausch(p)+.27*rausch(p*2.1+7.)+.15*rausch(p*4.3+3.)+.08*rausch(p*8.7); }
float hell(vec3 c){ return dot(c,vec3(.299,.587,.114)); } float satt(vec3 c){ float a=max(c.r,max(c.g,c.b)),b=min(c.r,min(c.g,c.b)); return a<.001?0.:(a-b)/a; }
vec3 bild(vec2 p){ return texture(B,p/G).rgb; } vec3 weich(vec2 p,float l){ return textureLod(B,p/G,l).rgb; }
float strich(vec2 p){ vec3 c=bild(p); return 1.-smoothstep(.05,.2,hell(c)); }
float kante(vec2 p,float r){ vec3 a=bild(p+vec2(r,0))-bild(p-vec2(r,0)),b=bild(p+vec2(0,r))-bild(p-vec2(0,r)); return sqrt(dot(a,a)+dot(b,b)); }
vec3 bunt(vec3 c,float s){ return clamp(mix(vec3(hell(c)),c,s),0.,1.); }
`;
const LOOK = {
  // 180 x 320 Bildpunkte, feste Farbtafel, gerastert
  pixel: `const vec3 P[32]=vec3[32](vec3(.05,.04,.11),vec3(.11,.09,.25),vec3(.18,.14,.42),vec3(.29,.2,.58),vec3(.45,.3,.75),vec3(.67,.52,.93),vec3(.13,.2,.4),vec3(.16,.36,.66),vec3(.25,.62,.9),vec3(.55,.87,.98),vec3(.08,.33,.36),vec3(.13,.55,.44),vec3(.38,.78,.38),vec3(.75,.93,.45),vec3(.35,.1,.24),vec3(.66,.13,.3),vec3(.93,.24,.35),vec3(1.,.47,.5),vec3(1.,.42,.72),vec3(1.,.72,.85),vec3(.4,.2,.16),vec3(.62,.33,.2),vec3(.85,.52,.27),vec3(.98,.76,.45),vec3(1.,.9,.67),vec3(1.,.8,.2),vec3(.98,.56,.15),vec3(.2,.2,.28),vec3(.38,.39,.5),vec3(.6,.62,.72),vec3(.84,.86,.92),vec3(1.,1.,.98));
  void main(){ vec2 p=gl_FragCoord.xy; p.y=G.y-p.y; vec2 k=floor(p/6.),m=(k+.5)*6.; vec3 c=vec3(0); float d=0.; for(int y=0;y<3;y++)for(int x=0;x<3;x++){ vec3 q=bild(m+vec2(float(x)-1.,float(y)-1.)*2.); c+=q; d=max(d,1.-smoothstep(.04,.13,hell(q))); }
  c/=9.; c=mix(c,vec3(.05,.04,.11),smoothstep(.55,.8,d)*step(.35,1.-hell(c))*.9); c=pow(bunt(c,1.35),vec3(1.08))*vec3(.96,.94,1.06); int b=(int(k.x)&3)|((int(k.y)&3)<<2); const float Y[16]=float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.); c+=(Y[b]/16.-.47)*.075; float n=9.; vec3 r=P[0]; for(int i=0;i<32;i++){ vec3 e=(c-P[i])*vec3(.9,1.15,.8); float w=dot(e,e); if(w<n){n=w;r=P[i];} }
  vec2 z=fract(p/6.); r*=1.-.05*step(.84,max(z.x,z.y)); aus=vec4(r,1); }`,
  // Weiße und farbige Kreide auf grüner Tafel im Holzrahmen
  kreide: `void main(){ vec2 p=gl_FragCoord.xy; p.y=G.y-p.y; vec2 w=p+vec2(rausch(p*.02+Z*3.7),rausch(p*.02+9.+Z*2.3))*7.-3.5; vec3 c=bild(w); float l=max(strich(w),strich(w+vec2(1.6,1.1)*2.)*.7),k=smoothstep(.16,.5,kante(w,3.)); float korn=.42*hash(floor(p/2.)+Z)+.58*rausch(p*.42+Z*5.);
  vec3 tafel=mix(vec3(.13,.24,.2),vec3(.2,.33,.28),wolke(p*vec2(.0022,.004)))+.028*(hash(floor(p/2.))-.5)+.05*smoothstep(.55,.9,wolke(p*vec2(.004,.0012)+4.)); float s=satt(c),schraff=smoothstep(.25,.85,.5+.5*sin((p.x*.8+p.y)*.16+3.*rausch(p*.01)))*(.45+.55*korn); vec3 farbe=mix(vec3(.93,.94,.9),clamp(c/max(.25,max(c.r,max(c.g,c.b))),0.,1.),.62*s+.12);
  float fuell=mix(.12,.82,smoothstep(.1,.5,s))+.62*smoothstep(.9,.99,hell(c)); fuell*=smoothstep(.08,.3,hell(c)+s*.2); farbe=mix(farbe,bunt(farbe,1.45),.8); vec3 r=mix(tafel,farbe,min(1.,fuell)*(.5+.5*schraff)*.84); float kr=max(l,k*.62)*smoothstep(.2,.52,korn+.16); r=mix(r,vec3(.97,.97,.93),kr*.95);
  float d=min(min(p.x,G.x-p.x),min(p.y,G.y-p.y)); if(d<40.){ vec3 h=mix(vec3(.42,.25,.13),vec3(.62,.4,.22),wolke(d==min(p.x,G.x-p.x)?p*vec2(.09,.006):p*vec2(.006,.09))); r=h*(d<6.?.7:d>34.?.6:1.); } else r*=.72+.28*smoothstep(40.,100.,d); aus=vec4(r,1); }`,
  // Weiße Linien auf blauem Zeichenpapier mit Millimeterraster
  bauplan: `void main(){ vec2 p=gl_FragCoord.xy; p.y=G.y-p.y; vec3 c=bild(p); float l=strich(p),k=smoothstep(.12,.42,kante(p,2.)); vec3 b=mix(vec3(.05,.21,.48),vec3(.08,.29,.6),wolke(p*.002)); vec2 r1=abs(fract(p/27.)-.5),r5=abs(fract(p/135.)-.5); float g1=step(.465,max(r1.x,r1.y)),g5=step(.49,max(r5.x,r5.y)); b+=g1*.05+g5*.11; b+=.025*(rausch(p*.6)-.5);
  float h=hell(c),schraff=step(.8,fract((p.x+p.y)/13.))*smoothstep(.62,.3,h)*smoothstep(.1,.22,h); float voll=smoothstep(.9,1.,h)*.16+satt(c)*.1; vec3 r=mix(b,vec3(.85,.94,1.),voll+schraff*.26); r=mix(r,vec3(.95,.98,1.),clamp(max(l,k*.75),0.,1.)*(.84+.16*rausch(p*.5))); float d=min(min(p.x,G.x-p.x),min(p.y,G.y-p.y)); r=mix(r,vec3(.9,.96,1.),step(26.,d)*step(d,30.)*.9); r*=.86+.14*smoothstep(0.,260.,d); aus=vec4(r,1); }`,
  // Gedrucktes Heft: Rasterpunkte im Schatten, satte Farben, leicht verrutschter Druck
  comic: `void main(){ vec2 p=gl_FragCoord.xy; p.y=G.y-p.y; vec3 c=vec3(bild(p+vec2(2.2,0)).r,bild(p).g,bild(p-vec2(1.6,1.2)).b); float l=strich(p); c=bunt(c,1.55); float h0=max(hell(c),.02); c*=mix(h0,floor(h0*6.+.5)/6.,.35)/h0; float h=hell(c); mat2 D=mat2(.866,-.5,.5,.866); vec2 z=D*p/13.; vec2 f=fract(z)-.5; float gr=mix(.62,.0,smoothstep(.1,.82,h)); float pkt=smoothstep(gr+.05,gr-.05,length(f)); vec3 dunkel=c*vec3(.62,.55,.72); vec3 r=mix(c*1.06+.03,dunkel,pkt*.8); float rot=smoothstep(.35,.7,c.r-max(c.g,c.b)*.75); r=mix(r,r*vec3(1.,.86,.8),rot*.4);
  r=mix(r,vec3(.04,.03,.06),smoothstep(.25,.7,l)); r=mix(r,vec3(1.,.95,.82),.1); r*=.965+.07*rausch(p*.35); aus=vec4(r,1); }`,
  // Ausgeschnittenes Papier: Fasern, Körnung, leichte Wellen im Licht
  papier: `void main(){ vec2 p=gl_FragCoord.xy; p.y=G.y-p.y; vec3 c=bild(p); vec3 m=floor(c*24.); float saat=dot(m,vec3(.13,.31,.57)); float n1=wolke(p*.03+saat*9.),faser=rausch(vec2(p.x*.05+n1*5.,p.y*.55)+saat*4.)*.5+rausch(p*.8+saat*3.)*.5; float hoehe=wolke(p*.0065+saat*2.); c*=.9+.12*faser+.12*(hoehe-.5); float kx=hell(bild(p+vec2(-2.5,-2.5)))-hell(c); c+=.05*clamp(-kx,0.,1.); c=mix(c,c*vec3(1.03,1.,.95),.6); aus=vec4(clamp(c,0.,1.),1); }`,
  // Holzschnitt: Schwarz, Papierweiß und ein Rot, Schatten als geschnitzte Rillen
  holz: `void main(){ vec2 p=gl_FragCoord.xy; p.y=G.y-p.y; vec2 w=p+(vec2(rausch(p*.05),rausch(p*.05+5.))-.5)*5.; vec3 c=bild(w); float l=max(strich(w),smoothstep(.3,.6,kante(w,3.))*.9),h=hell(weich(w,1.5)); float welle=p.y/15.+2.6*wolke(p*vec2(.0035,.006))+.5*sin(p.x*.006); float r=abs(fract(welle)-.5)*2.; float dick=smoothstep(.86,.16,h)*1.04-.06; float schnitt=smoothstep(dick+.1,dick-.1,r+.16*(rausch(p*vec2(.05,.3))-.5)); float tinte=max(l,schnitt); float rot=smoothstep(.22,.42,c.r-max(c.g,c.b))*smoothstep(.45,.62,satt(c));
  vec3 papier=vec3(.93,.87,.73)*(.93+.09*wolke(p*.01)+.04*rausch(p*.7)); vec3 r3=mix(papier,vec3(.76,.17,.1),rot*.95); float maser=.86+.14*smoothstep(.25,.5,rausch(p*vec2(.02,.6))); r3=mix(r3,vec3(.09,.075,.07),tinte*maser*(1.-rot*.55*(1.-l))); aus=vec4(r3,1); }`,
  // Alter Schwarzweißfilm: Körnung, Kratzer, Flackern, runde dunkle Ecken
  stumm: `void main(){ vec2 p=gl_FragCoord.xy; p.y=G.y-p.y; p+=vec2(1.6*sin(Z*7.3),3.*(hash(vec2(Z,3.))-.5)); vec3 c=mix(bild(p),weich(p,1.6),.35); float h=hell(c*vec3(1.1,1.,.86)); h=smoothstep(.02,.98,h); h=mix(h,h*h*(3.-2.*h),.5); h+=.1*(hash(p*.5+Z*17.)-.5)+.05*(rausch(p*.12+Z*31.)-.5); float x=hash(vec2(floor(Z*.5),1.))*G.x; h+=.32*smoothstep(1.8,0.,abs(p.x-x+4.*sin(p.y*.004+Z)))*step(.45,hash(vec2(Z,8.))); for(int i=0;i<4;i++){ vec2 q=vec2(hash(vec2(Z,float(i))),hash(vec2(float(i),Z)))*G; float d=length((p-q)*vec2(1.,.6+float(i)*.3)); h-=.7*smoothstep(7.,3.,d+3.*rausch(p*.3))*step(.55,hash(vec2(Z+float(i),2.))); }
  h*=.95+.06*hash(vec2(Z,5.)); vec2 m=(p/G-.5)*vec2(1.,1.12); h*=1.-.85*smoothstep(.42,.68,length(m)); aus=vec4(clamp(vec3(1.,.96,.87)*h+.015,0.,1.),1); }`,
  // Leuchtende Umrisse vor dunkler Stadtnacht
  neon: `vec3 farbig(vec2 p){ vec3 c=weich(p,3.2); float s=satt(c); vec3 v=c/max(.08,max(c.r,max(c.g,c.b))); vec3 std=.55+.45*cos(6.283*(p.y/G.y*.6+p.x/G.x*.35)+vec3(0.,2.3,4.1)); v=mix(std,v,smoothstep(.12,.45,s)); return pow(clamp(v,0.,1.),vec3(1.7)); }
  float linieG(vec2 p,float r){ float s=0.; for(int i=0;i<12;i++){ float a=float(i)*.5236; s+=max(strich(p+r*vec2(cos(a),sin(a))),.0); } return s/12.; }
  void main(){ vec2 p=gl_FragCoord.xy; p.y=G.y-p.y; vec3 c=bild(p),v=farbig(p); float l=strich(p),k=smoothstep(.2,.55,kante(p,2.5)),g=linieG(p,9.)*.5+linieG(p,20.)*.38+linieG(p,38.)*.3; float puls=.94+.06*sin(T*5.+p.y*.004); vec3 r=mix(vec3(.028,.018,.075),c*vec3(.2,.13,.34),.62)*(.6+.4*hell(c)); r+=v*g*.85*puls; float kern=max(l,k*.55); r=mix(r,v*1.05+.12,kern*.8); r=mix(r,vec3(1.),l*.34); r*=.97+.03*sin(p.y*1.57); aus=vec4(r,1); }`,
};
export const FILTER = Object.keys(LOOK);

let gl = null, C = null, tex = null, prog = {}, kaputt = false;
function starte(b, h) {
  if (kaputt) return false; if (gl && !gl.isContextLost()) return true; prog = {}; C = flaeche(b, h); gl = C.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: true }); if (!gl) { kaputt = true; return false; }
  const p = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, p); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); for (const [a, w] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, w); return true;
}
function programm(name) {
  if (prog[name]) return prog[name]; const teil = (art, text) => { const s = gl.createShader(art); gl.shaderSource(s, text); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(`Filter ${name}: ${gl.getShaderInfoLog(s)}`); return s; }, p = gl.createProgram();
  gl.attachShader(p, teil(gl.VERTEX_SHADER, '#version 300 es\nlayout(location=0) in vec2 a; out vec2 uv; void main(){ uv=a*.5+.5; gl_Position=vec4(a,0.,1.); }')); gl.attachShader(p, teil(gl.FRAGMENT_SHADER, KOPF + LOOK[name])); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
  return (prog[name] = { p, G: gl.getUniformLocation(p, 'G'), T: gl.getUniformLocation(p, 'T'), Z: gl.getUniformLocation(p, 'Z') });
}
export function filterDa(name) { try { return starte(1080, 1920) && !!programm(name); } catch (e) { console.warn(e.message); kaputt = true; return false; } }
export function filtere(g, name, t) { // malt das Bild von g verwandelt zurück; Z zählt 12 Bilder je Sekunde für Flackern und Körnung
  const q = g.canvas; if (!starte(q.width, q.height)) return; if (C.width !== q.width || C.height !== q.height) { C.width = q.width; C.height = q.height; } const p = programm(name);
  gl.viewport(0, 0, C.width, C.height); gl.useProgram(p.p); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, q); gl.generateMipmap(gl.TEXTURE_2D); gl.uniform2f(p.G, 1080, 1920); gl.uniform1f(p.T, t); gl.uniform1f(p.Z, Math.floor(t * 8) % 240); gl.drawArrays(gl.TRIANGLES, 0, 3); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.drawImage(C, 0, 0, q.width, q.height); g.restore();
}
