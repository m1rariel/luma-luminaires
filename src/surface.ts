// The studio uses a single display-referred palette. All distances are in model units.
export const vertex = `
varying vec3 p, local, n;
void main() {
  p = (modelMatrix*vec4(position,1.)).xyz;
  local = position;
  n = normalMatrix * normal;
  gl_Position = projectionMatrix * viewMatrix * vec4(p,1.);
}`

export const fragment = `
uniform sampler2D noiseMap;
uniform float light, type, style, weight, baseRadius;
uniform vec3 timber;
uniform vec2 look;
varying vec3 p, local, n;
float noise(vec2 v) { return texture2D(noiseMap, v/256.).r - .5; }
float soft(float x) { return exp(-x*x); }
float grain(vec2 q) {
  float bend = noise(q*vec2(2.,.7))*.08 + noise(q*vec2(6.,2.))*.018;
  q.x += bend;
  return .31*noise(q*vec2(35.,1.))+.23*noise(q*vec2(110.,4.))
    +.16*noise(q*vec2(350.,18.))+.065*sin(245.*q.x+5.*noise(q*15.));
}
vec3 wall() {
  vec2 v=p.xy;
  vec2 q=v+look*.06;
  float x=q.x-.69*q.y;
  float sun=smoothstep(-6.7,-5.4,x)*(1.-smoothstep(.45,2.1,x));
  sun*=.53+.47*smoothstep(.0,1.1,abs(x+2.3));
  float streak=soft((x-3.)*.96);
  float fall=length(v*vec2(.116,.14)+vec2(.36,-.3));
  sun*=1.-.52*soft((x+4.34)*3.9);
  float wash=.847+.142*sun+.095*streak-.159*fall;
  float plaster=noise(v*3.)*.014+noise(v*16.)*.015+noise(v*85.)*.026;
  vec3 color=vec3(.971,.915,.836)*(wash+plaster);
  color+=vec3(.082,.085,.086)*smoothstep(.5,5.,-v.x);
  color-=vec3(.126,.108,.085)*soft((v.x-1.1)*.85)*soft((v.y-.94)*.84);
  vec2 delta=v-vec2(0.,2.48);
  float pool=soft(length(delta*vec2(.45,.52)));
  color+=light*vec3(.31,.194,.089)*pool*(.24+.76*weight);
  color+=light*vec3(.14,.083,.026)*soft(length(v*vec2(.47,.36)));
  return color;
}
vec3 surface() {
  vec3 N=normalize(n);
  if (!gl_FrontFacing) N=-N;
  float facing=max(0.,N.z);
  float angle=atan(local.x,local.z);
  float key=max(dot(N,normalize(vec3(-.75,.68,.42))),0.);
  float rim=soft((N.x-.958)*28.);
  float window=soft((N.x+.61)*7.)+.3*soft((N.x+.34)*22.);
  float d=length(p.xz);
  if (type==0.) return wall();
  if (type==1.) {
    // End grain rolls over the small bevel on the edge of the plinth.
    float g=mix(grain(vec2(angle*3.,p.y)),grain(vec2(p.z+.12*p.x,p.x)),smoothstep(.05,.93,N.y));
    float sun=.51+.52*key+.16*window;
    float top=smoothstep(.65,.98,N.y);
    float shadow=soft(d/(baseRadius+.44));
    float castShadow=soft(length(vec2((p.x-1.1)*.63,(p.z+.3)*1.7)));
    sun+=top*(.48+light*1.44*soft(d*.53));
    sun*=1.-weight*top*clamp(.5*castShadow+shadow*.69+.61*(1.-smoothstep(baseRadius,baseRadius+.07,d)),0.,.98);
    return vec3(.354,.212,.135)*sun*(1.+g*.82)+vec3(.055,.031,.021)*top;
  }
  if (type==2.) {
    float g=grain(vec2(angle,local.y));
    float glow=light*soft((p.y-2.45)*1.02);
    float diffuse=.47+.72*key+.24*window+.28*rim+.11*max(-N.x,0.);
    diffuse*=.65+.35*smoothstep(.0,.22,local.y);
    diffuse*=1.-.4*smoothstep(1.42,2.14,p.y)*(1.-step(3.,p.y));
    if(style==1.) diffuse*=.88+.12*cos(angle*64.);
    return timber*(1.+g)*diffuse+vec3(.41,.21,.065)*glow*(.31+.69*key)
      +vec3(.12,.098,.073)*window*key+vec3(.065,.046,.027)*pow(1.-facing,3.);
  }
  if (type==3.) {
    float shine=.43+.2*key+.34*N.y+.42*window+.22*rim+.22*sin(N.x*11.)+.16*soft(N.x*10.);
    return vec3(.91,.67,.38)*(shine+.08*noise(local.xy*180.))
      +vec3(.72,.62,.46)*soft((N.x+.55)*27.) + light*vec3(.28,.135,.03);
  }
  if (type==4.) {
    float rib=style==2.?cos(local.y*84.):cos(angle*144.);
    float valley=pow(.5-.5*rib,3.);
    float edge=pow(1.-facing,1.55);
    float hotspot=soft(length((local-vec3(0.,.48,1.))*vec3(.64,1.24,.35)));
    vec3 milk=vec3(.77,.731,.669)*(.82+.28*key-.135*edge);
    vec3 warm=mix(vec3(1.04,.77,.46),vec3(1.19,1.065,.868),hotspot);
    warm+=vec3(.05,.077,.114)*key;
    vec3 c=mix(milk,warm,sqrt(light));
    if(style==0.) {
      c -= vec3(.17,.215,.204)*smoothstep(.67,1.15,local.y);
      c -= vec3(.079,.087,.094)*edge;
    }
    if(style>0.) c-=(.083*valley+.032*(1.-rib))*vec3(.86,1.,1.12);
    if(style==1.) c+=.024*sin(angle*576.) + .013*noise(vec2(angle*312.,local.y*58.));
    return c + vec3(.085,.075,.063)*window + vec3(.026)*noise(local.xy*145.);
  }
  return vec3(.121,.09,.067)*(.64+key+.45*window);
}
void main() {
  vec3 c=surface();
  float film=noise(gl_FragCoord.xy)*.029;
  gl_FragColor=vec4(c+film,1.);
}`
