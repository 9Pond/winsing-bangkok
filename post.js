// แสงหลังการวาด: เงาซอกมุม (AO) ถนนเปียกสะท้อนภาพจริง แสงฟุ้งจากไฟ และเกรดสียามเย็น
'use strict';
function Post(renderer, cam, lite) {
  const T = THREE, V2 = T.Vector2, rt = (o = {}) => new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false, ...o });
  const main = rt({ depthBuffer: true, samples: lite ? 2 : 4 }); main.depthTexture = new T.DepthTexture(4, 4, T.UnsignedIntType);
  const a = rt(), b = rt(), c = rt(), d = rt(), vs = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const mat = (fs, u, def) => new T.ShaderMaterial({ vertexShader: vs, fragmentShader: 'varying vec2 v;\n' + fs, uniforms: u, defines: def || {}, depthTest: false, depthWrite: false });
  const bright = mat('uniform sampler2D t;uniform vec2 p;void main(){vec3 s=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);s+=min(texture2D(t,v+o*p).rgb,vec3(2.2));}s*=.25;float l=max(s.r,max(s.g,s.b));gl_FragColor=vec4(s*smoothstep(.74,1.5,l),1.);}', { t: { value: null }, p: { value: new V2() } });
  const blur = mat('uniform sampler2D t;uniform vec2 p;void main(){vec3 s=texture2D(t,v).rgb*.2270;s+=(texture2D(t,v+p*1.385).rgb+texture2D(t,v-p*1.385).rgb)*.3162;s+=(texture2D(t,v+p*3.231).rgb+texture2D(t,v-p*3.231).rgb)*.0703;gl_FragColor=vec4(s,1.);}', { t: { value: null }, p: { value: new V2() } });
  const M4 = { P: { value: cam.projectionMatrix }, iP: { value: cam.projectionMatrixInverse }, W: { value: cam.matrixWorld } }, road = { value: 0 }, ssr = { value: 1 }, slope = { value: 0 }, wx = { value: new V2() }, clk = { value: 0 }, half = rt(), ray = rt();
  // ครึ่งความละเอียด: rgb = ภาพสะท้อนบนถนนเปียก a = เงาซอกมุม  (เดิมคิดทุกพิกเซล กินแรงที่สุด)
  const gi = mat(`uniform sampler2D tC,tD;uniform vec2 px,wx;uniform float road,ssr,slope,time;
uniform mat4 P,iP,W;
vec3 vp(vec2 u){vec4 q=iP*vec4(vec3(u,texture2D(tD,u).x)*2.-1.,1.);return q.xyz/q.w;}
float ign(vec2 q){return fract(52.9829189*fract(dot(q,vec2(.06711056,.00583715))));}
float h2(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
void main(){
  vec2 v0=v+px*.25;vec3 p=vp(v0);float dist=-p.z;vec4 o4=vec4(0.,0.,0.,1.);
  if(dist<160.){
    vec3 l=p-vp(v0-vec2(px.x,0.)),r0=vp(v0+vec2(px.x,0.))-p,dn=p-vp(v0-vec2(0.,px.y)),up=vp(v0+vec2(0.,px.y))-p;vec3 n=normalize(cross(abs(l.z)<abs(r0.z)?l:r0,abs(dn.z)<abs(up.z)?dn:up));float j=ign(gl_FragCoord.xy);
    if(dist<60.){float oc=0.;float R=.85/dist*P[1][1]*.5;
      for(int i=0;i<AOS;i++){float f=(float(i)+j)/float(AOS),an=f*15.7+j*6.28;vec2 o=vec2(cos(an),sin(an))*R*(.12+f*.88)*vec2(P[0][0]/P[1][1],1.);vec3 q=vp(v0+o)-p;float l=dot(q,q);oc+=max(0.,dot(q,n)-.03-.004*dist)/(l+.12)*step(l,2.8);}
      o4.a=mix(1.,clamp(1.-oc/float(AOS)*1.25,.32,1.),smoothstep(60.,32.,dist));}
    vec3 wn=mat3(W)*n,wp=(W*vec4(p,1.)).xyz;
    if(ssr>.5&&wn.y>.9&&wp.y<road+.18+slope&&wp.y>road-.3-slope){
      float wet=smoothstep(.34-.42*wx.x+.2*wx.y,.72-.42*wx.x+.2*wx.y,ns(wp.xz*.33)*.65+ns(wp.xz*1.7)*.35);float rough=mix(.04,.006,wet)/(1.+dist*.12);
      vec2 rp=(vec2(ns(wp.xz*9.+time*5.),ns(wp.zx*9.-time*5.+17.))-.5)*.07*wx.x/(1.+dist*.1);vec3 nn=normalize(vec3((ns(wp.xz*7.)-.5)*rough+rp.x,1.,(ns(wp.xz*7.+40.)-.5)*rough+rp.y));nn=normalize((transpose(W)*vec4(nn,0.)).xyz);
      vec3 V=normalize(p),r=reflect(V,nn);
      vec3 rc=mix(vec3(.56,.38,.33),vec3(.27,.29,.44),clamp(r.y*2.2,0.,1.));float st=.3,t=st*(.9+.2*j);
      for(int i=0;i<RAY;i++){vec3 q=p+r*t;vec4 k=P*vec4(q,1.);vec2 u=k.xy/k.w*.5+.5;if(u.x<0.||u.x>1.||u.y>1.||u.y<0.||q.z>-.2)break;float z=vp(u).z,df=z-q.z;if(df>0.&&df<.5+t*.22){float lo=t-st,hi=t;for(int k2=0;k2<5;k2++){float m=(lo+hi)*.5;vec3 q2=p+r*m;vec4 k3=P*vec4(q2,1.);vec2 u2=k3.xy/k3.w*.5+.5;if(vp(u2).z>q2.z){hi=m;u=u2;}else lo=m;}vec3 s=min(texture2D(tC,u).rgb,vec3(2.5));vec2 e=smoothstep(vec2(0.),vec2(.07),u)*smoothstep(vec2(0.),vec2(.07),1.-u);rc=mix(rc,s,e.x*e.y);break;}st*=1.17;t+=st;}
      o4.rgb=rc;}
  }
  gl_FragColor=o4;}`, { tC: { value: main.texture }, tD: { value: main.depthTexture }, px: { value: new V2() }, road, ssr, slope, wx, time: clk, ...M4 }, { AOS: lite ? 5 : 11, RAY: lite ? 12 : 28 });
  // ลำแสงอาทิตย์ หนึ่งในสี่ความละเอียด
  const rays = mat(`uniform sampler2D tD;uniform vec3 sp;float ign(vec2 q){return fract(52.9829189*fract(dot(q,vec2(.06711056,.00583715))));}
void main(){vec2 q=sp.xy-v;float a=0.,j=ign(gl_FragCoord.xy+7.);for(int i=0;i<18;i++){vec2 u=v+q*(float(i)+j)/18.*.9;if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.&&texture2D(tD,u).x>.99999)a+=1.;}gl_FragColor=vec4(a/18.);}`, { tD: { value: main.depthTexture }, sp: { value: new T.Vector3() } });
  const fin = mat(`
uniform sampler2D tC,tD,tA,tB,tH,tR;uniform vec2 px,hp,wx,hit;uniform float road,time,ssr,mist,slope;uniform vec3 sd,sp;
uniform mat4 P,iP,W;
vec3 vp(vec2 u){vec4 q=iP*vec4(vec3(u,texture2D(tD,u).x)*2.-1.,1.);return q.xyz/q.w;}
float ign(vec2 q){return fract(52.9829189*fract(dot(q,vec2(.06711056,.00583715))));}
float h2(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
void main(){
  vec2 uv=v;float gl=0.; // หยดฝนบนหน้ากากหมวก: วิ่งเร็วยิ่งถี่ ยิ่งใหญ่ และถูกลมรูดออกด้านข้าง
  if(hit.x>.01){float as=P[1][1]/P[0][0];for(int i=0;i<2;i++){float sc=i==0?7.:12.;vec2 g=vec2(v.x*as,v.y)*sc+float(i)*3.7,c=floor(g);float h=h2(c+float(i)*19.),tm=time*(.35+1.9*hit.y)*(.7+.6*h)+h*9.,n=floor(tm),l=fract(tm);
    if(h2(c+n*7.3)<hit.x*(.10+.34*hit.y)){vec2 r=vec2(h2(c+n*3.1),h2(c+n*5.7+2.)),o=normalize(v-vec2(.5,.56)+1e-4);vec2 q=fract(g)-(.3+.4*r)-o*l*l*.28*hit.y;float al=dot(q,o),ac=dot(q,vec2(-o.y,o.x)),R=(.07+.11*h2(c+n))*(1.+.5*hit.y)*smoothstep(0.,.05,l)*(1.-l*.75);al/=1.+1.6*hit.y*l;float e=length(vec2(al,ac))/max(R,1e-3);if(e<1.){uv-=q/sc*vec2(1./as,1.)*1.5*(1.-e*e);gl+=smoothstep(.55,1.,e)*.10-.05+smoothstep(.35,0.,length(vec2(al,ac)/R-vec2(-.25,.35)))*.3;}}}}
  vec2 v=clamp(uv,.001,.999);vec3 col=texture2D(tC,v).rgb;vec3 p=vp(v);float dist=-p.z;
  { // เพิ่มความคมจากพิกเซลรอบข้าง ไม่ให้ขอบสว่างเกิน
    vec3 a=texture2D(tC,v+vec2(px.x,0.)).rgb,b=texture2D(tC,v-vec2(px.x,0.)).rgb,c=texture2D(tC,v+vec2(0.,px.y)).rgb,d=texture2D(tC,v-vec2(0.,px.y)).rgb,lo=min(col,min(min(a,b),min(c,d))),hi=max(col,max(max(a,b),max(c,d)));col=clamp(col+(col-(a+b+c+d)*.25)*.4,lo*.96,hi*1.03);}
  if(dist<160.){
    vec3 n=normalize(cross(dFdx(p),dFdy(p)));vec4 h=vec4(0.);float ws=0.; // ขยายภาพครึ่งความละเอียดโดยดูความลึก ขอบไม่เลอะ
    for(int i=0;i<4;i++){vec2 u=v+vec2(i<2?-.5:.5,(i==0||i==2)?-.5:.5)*hp;float w=1./(.015+abs(vp(u).z-p.z)/dist);h+=texture2D(tH,u)*w;ws+=w;}h/=ws;
    col*=h.a+(1.-h.a)*(1.-h.a)*vec3(.12,.04,0.);
    vec3 wn=mat3(W)*n,wp=(W*vec4(p,1.)).xyz;
    if(ssr>.5&&wn.y>.93&&wp.y<road+.15+slope&&wp.y>road-.3-slope&&h.r+h.g>.004){
      float wet=smoothstep(.34-.42*wx.x+.2*wx.y,.72-.42*wx.x+.2*wx.y,ns(wp.xz*.33)*.65+ns(wp.xz*1.7)*.35);float cs=max(0.,dot(-normalize(p),normalize((transpose(W)*vec4(0.,1.,0.,0.)).xyz)));float F=.04+.96*pow(1.-cs,4.);
      col=mix(col,h.rgb,clamp(F*mix(.42,1.05,wet)+wet*.09,0.,.84)*smoothstep(120.,60.,dist));col*=mix(1.,.88,wet);}
  }
  { // หมอกควันยามเย็น: หนาใกล้พื้น อุ่นทางดวงอาทิตย์ เย็นทางตรงข้าม ลอยเป็นหย่อม
    float dp=texture2D(tD,v).x;bool sk=dp>.99999;vec3 wd=normalize(mat3(W)*p);float D=sk?1500.:dist/max(.2,-normalize(p).z),k=.03,y=wd.y*k;float od=.0036*exp(-max(0.,W[3].y-road)*k)*(abs(y)<1e-5?D:(1.-exp(-D*y))/y);
    vec2 np=W[3].xz+wd.xz*min(D,90.)*.7;od*=.62+.76*(ns(np*.028+vec2(time*.05,time*.02))*.65+ns(np*.09-time*.06)*.35);float f=1.-exp(-od*mist);f=min(f,sk?.72:.9);
    float s=max(0.,dot(wd,sd));vec3 fc=mix(vec3(.47,.40,.50),vec3(.98,.60,.40),pow(s,2.5)*.85+.12);fc+=vec3(1.,.62,.32)*pow(s,26.)*.55;fc=mix(mix(fc,vec3(.42,.46,.55),wx.x*.88),vec3(.74,.61,.43),wx.y*.72);float cl=(1.-wx.x)*(1.-.7*wx.y);
    float lu=dot(col,vec3(.3,.59,.11));col=mix(col,fc*.86,f*(1.-smoothstep(1.1,2.4,lu)*.75));if(sk)col+=vec3(1.1,.72,.38)*(pow(s,420.)*1.7+pow(s,60.)*.28)*cl;
if(sp.z>.01){float a=texture2D(tR,v).r;col+=vec3(1.,.66,.36)*a*a*sp.z*.55*cl*smoothstep(1.15,.1,length((sp.xy-v)*vec2(P[1][1]/P[0][0],1.)));}
  }
  col+=texture2D(tA,v).rgb*.36+texture2D(tB,v).rgb*.62;
  col=max(col+gl*(.35+col),0.);float l=dot(col,vec3(.3,.59,.11));col=mix(vec3(l),col,1.1-.16*wx.x-.08*wx.y);col*=mix(vec3(1.),vec3(.76,.83,.95),wx.x)*mix(vec3(1.),vec3(1.03,.98,.88),wx.y);
  col*=mix(vec3(.95,.97,1.07),vec3(1.06,1.0,.93),smoothstep(.08,.62,l));
  col=max(col-.004,0.)*1.17;col=col*(1.+col*.13)/(1.+col*.40);col=mix(col,.66+.34*(1.-exp(-(col-.66)/.34)),step(.66,col));vec3 cc=min(col,vec3(1.));col=mix(col,cc*cc*(3.-2.*cc),.10);
  vec2 q=v-.5;col*=1.-dot(q,q)*.34;col+=(ign(gl_FragCoord.xy+fract(time)*61.)-.5)*.016;
  gl_FragColor=vec4(col,1.);
}`, { tC: { value: main.texture }, tD: { value: main.depthTexture }, tA: { value: b.texture }, tB: { value: d.texture }, tH: { value: half.texture }, tR: { value: ray.texture }, hp: { value: new V2() }, px: { value: new V2() }, ...M4, road, slope, time: clk, wx, hit: { value: new V2() }, ssr, mist: { value: 1.55 }, sd: { value: new T.Vector3(-.80, .17, .52).normalize() }, sp: { value: new T.Vector3() } }), sv = new T.Vector3(), fw = new T.Vector3();
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), fin), sc = new T.Scene(), oc = new T.Camera(); quad.frustumCulled = false; sc.add(quad);
  const run = (m, to) => { quad.material = m; renderer.setRenderTarget(to); renderer.render(sc, oc); };
  const soft = (src, x, y, n) => { for (let i = 0; i < n; i++) { blur.uniforms.t.value = i ? y.texture : src.texture; blur.uniforms.p.value.set((1 + i) / x.width, 0); run(blur, x); blur.uniforms.t.value = x.texture; blur.uniforms.p.value.set(0, (1 + i) / x.height); run(blur, y); } };
  return {
    weather(r, u, hit = 0, sp = 0) { wx.value.set(r, u); fin.uniforms.hit.value.set(hit, sp); fin.uniforms.mist.value = 1.55 + 1.0 * r + 2.1 * u; },
    fin, main, size(w, h) { w = Math.max(8, w | 0); h = Math.max(8, h | 0); main.setSize(w, h); half.setSize(w >> 1, h >> 1); gi.uniforms.px.value.set(2 / w, 2 / h); fin.uniforms.px.value.set(1 / w, 1 / h); fin.uniforms.hp.value.set(1 / (w >> 1), 1 / (h >> 1)); for (const r of [a, b, ray]) r.setSize(w >> 2, h >> 2); for (const r of [c, d]) r.setSize(w >> 4 || 1, h >> 4 || 1); },
    render(scene, road, time) {
      const info = renderer.info; info.autoReset = false; info.reset(); renderer.setRenderTarget(main); renderer.render(scene, cam);
      bright.uniforms.t.value = main.texture; bright.uniforms.p.value.set(1 / main.width, 1 / main.height); run(bright, a); soft(a, tmp(a), b, 2);
      soft(b, c, d, 3); fin.uniforms.road.value = road; fin.uniforms.time.value = time; const sd = fin.uniforms.sd.value, k = cam.getWorldDirection(fw).dot(sd); sv.copy(cam.position).addScaledVector(sd, 900).project(cam); fin.uniforms.sp.value.set(sv.x * .5 + .5, sv.y * .5 + .5, Math.max(0, Math.min(1, (k - .25) * 2))); run(gi, half); const sp = fin.uniforms.sp.value; if (sp.z > .01) { rays.uniforms.sp.value.copy(sp); run(rays, ray); } run(fin, null);
    }
  };
  function tmp(s) { const k = tmp.t ||= rt(); if (k.width !== s.width || k.height !== s.height) k.setSize(s.width, s.height); return k; }
}
