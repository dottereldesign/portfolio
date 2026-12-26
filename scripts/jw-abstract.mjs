// Render the original abstract wallpapers at build time. Nothing here
// ships as JavaScript, and the monitor always uses a fixed-size texture.
export function drawAbstract(ctx, id) {
  const { width: w, height: h } = ctx.canvas;
  const { sin, cos, PI, exp, pow, abs, sqrt, hypot, min, max } = Math;
  const tau = PI * 2;
  function ramp(stops, t) {
    const f = max(0, min(1, t)) * (stops.length - 1);
    const i = min(stops.length - 2, Math.floor(f));
    return stops[i].map((value, c) => value + (stops[i+1][c] - value) * (f-i));
  }
  function paint(shade) {
    const pixels = ctx.createImageData(w,h);
    for (let y=0; y<h; y++) {
      for (let x=0; x<w; x++) {
        const offset = (y*w+x)*4;
        pixels.data.set(shade(x/w,y/h),offset);
        pixels.data[offset+3] = 255;
      }
    }
    ctx.putImageData(pixels,0,0);
  }
  const mix = (a,b,t) => a.map((v,i) => v+(b[i]-v)*t);
  const gauss = (x,width) => exp(-((x/width)**2));

  if (id === "bloom") {
    // A series of twisted, fluted shells. Rasterise each surface with
    // per-vertex lighting and a depth buffer to keep its overlapping folds.
    paint((x,y) => ramp([[219,242,255],[150,203,254],[65,143,238]], .2+.5*y+.16*x));
    const image = ctx.getImageData(0,0,w,h);
    const depth = new Float32Array(w*h).fill(-Infinity);
    function triangle(a,b,c) {
      const vx=b[0]-a[0], vy=b[1]-a[1], ux=c[0]-a[0], uy=c[1]-a[1];
      const det=vx*uy-vy*ux;
      if (abs(det)<1e-6) return;
      const x1 = min(w-1,max(a[0],b[0],c[0])), y1=min(h-1,max(a[1],b[1],c[1]));
      for(let y=max(0,Math.ceil(min(a[1],b[1],c[1])));y<=y1;y++) {
        for(let x=max(0,Math.ceil(min(a[0],b[0],c[0])));x<=x1;x++) {
          const v=((x-a[0])*uy-(y-a[1])*ux)/det, u=(vx*(y-a[1])-vy*(x-a[0]))/det;
          const k=1-v-u;
          if (u<0 || v<0 || k<0) continue;
          const ix=y*w+x;
          const z=a[2]*k+b[2]*v+c[2]*u;
          if(z<depth[ix]) continue;
          depth[ix]=z;
          for(let channel=0;channel<3;channel++)
            image.data[4*ix+channel]=a[3+channel]*k+b[3+channel]*v+c[3+channel]*u;
        }
      }
    }
    const blues=[[2,12,62],[2,28,119],[0,53,190],[4,95,244],[27,149,255],[95,206,255],[213,245,255]];
    for(let layer=0;layer<5;layer++) {
      const radius=.49-layer*.069, phase=layer*.9;
      function point(u,t) {
        const theta=u+phase+t*1.09-1.49;
        const flute=.18*sin(u*4+1.1*t)+.052*cos(u*8-.9*t)+.058*cos(u*3);
        const r=radius*(.23+.77*t)*(1+flute);
        const x=r*cos(theta), z=r*sin(theta);
        const y=.33*t+.061*cos(3*u+phase)+.056*sin(u*4+1.1*t)+.034*layer;
        return [(x+.5)*w, (1.27-y*1.76+z*.87-x*.38)*h, z+.23*y+.078*layer];
      }
      function vertex(u,t) {
        const a=point(u,t), b=point(u+.002,t), c=point(u,t+.002);
        const dx=(b[0]-a[0])/w, dy=(b[1]-a[1])/w, dz=b[2]-a[2];
        const ex=(c[0]-a[0])/w, ey=(c[1]-a[1])/w, ez=c[2]-a[2];
        const nx=dy*ez-dz*ey, ny=dz*ex-dx*ez, nz=dx*ey-dy*ex, norm=hypot(nx,ny,nz)||1;
        const facing=abs(nz)/norm;
        const light=(.48*nx-.76*ny+.43*nz)/norm;
        const rim=pow(1-facing,4);
        const val=-.04+.48*t+.28*light+.31*rim+.16*pow(abs(light),11)
          -.12*cos(5*u+t)+.22*pow(t,12)+.22*pow(t,95);
        return [...a,...ramp(blues,val)];
      }
      let previous;
      for(let j=0;j<=64;j++) {
        const next=[];
        for(let i=0;i<=360;i++){
          next.push(vertex(tau*i/360,j/64));
          if(previous && i){
            triangle(previous[i-1],next[i-1],previous[i]);
            triangle(next[i-1],next[i],previous[i]);
          }
        }
        previous=next;
      }
    }
    ctx.putImageData(image,0,0);
  } else if (id === "indigo") {
    // Pleated midnight fabric with narrow grazing reflections.
    paint((x,y) => {
      let colour = ramp([[5,9,25],[13,18,63],[39,40,114]],1.1-x-.38*y);
      for (let i=0;i<16;i++) {
        const f=i/15;
        const ridge=.22+.64*f+.19*cos(4.65*x+.7*f)+.095*sin(7*x-2*f)-.26*x;
        const d=(y-ridge)/(.075+.24*abs(x-.36));
        if(d<0) continue;
        const gloss=.5+.5*cos(6*x-6*f);
        colour=ramp([[3,8,29],[13,22,66],[34,48,128],[52,94,211],[125,177,255],[211,220,255]],
          (.08+.5*gloss+.15*f)*exp(-d*1.8)+.29*exp(-d*17)+.03);
      }
      return colour;
    });
  } else if (id === "halo") {
    // Smooth porcelain contours, with a daylight-blue falloff.
    paint((x,y) => {
      const dx=x-1.07,dy=(y-1.16)*.48;
      const r=sqrt(dx*dx+dy*dy)+.05*sin(6*x+3*y);
      const t=(r*6.5+.4)%1;
      const v=.3+.35*cos(4*r+2*y)-.19*exp(-7*t)+.19*t+.29*pow(t,6)+.28*pow(t,55);
      return ramp([[9,48,125],[36,119,200],[83,176,224],[163,214,247],[237,250,255]],v);
    });
  } else if (id === "dune") {
    paint((x,y) => {
      const pink=gauss(x-.78,.26);
      let colour=ramp([[61,103,159],[139,165,197],[246,192,156],[255,220,158]],y*2+.11*pink);
      const layers=[
        [.45+.04*sin(10*x)+.08*cos(5*x),.38],
        [.62-.16*sin(4*x+.1)+.075*cos(6*x),.23],
        [.7+.17*sin(5*x)-.09*x,.07],
        [.91-.23*sin(4*x-.7),0],
      ];
      for (const [i,[level,mist]] of layers.entries()){
        const y0=y-level;
        if(y0<0) continue;
        const d=x-[.85,.26,.82,.38][i]+y0*(i%2 ? -.48:.52);
        const sun=.5+.5*Math.tanh(d*26);
        const ripples=sin(1050*(y0+.06*sin(8*x+4*y0)))*.013*gauss(y0,.22);
        const intensity=.19+.59*sun+.18*exp(-y0*30)-.36*y0+ripples;
        colour=mix(ramp([[28,36,67],[80,62,92],[139,89,92],[211,132,102],[240,171,121],[255,210,144]],intensity),[248,192,164],mist);
      }
      return colour;
    });
  } else if (id === "silk") {
    paint((x,y)=>{
      const u=1.65*x+.63*y, v=y-.26*x;
      let c=ramp([[8,33,53],[35,114,132],[151,212,216]],.18+.7*(1-x)+.1*y);
      for(let i=0;i<4;i++){
        const h=.32*sin(2.9*u+1.36+i*.45)+.16*sin(4.9*u-i*.45)+.23*i;
        const d=v-h;
        if(d<0)continue;
        const highlight=.5+.5*cos(u*4.2-i*1.9);
        const spec=exp(-9*d);
        const val=.17+.23*sin(4*u-i*.5)+.29*highlight+.32*spec+.15*exp(-50*d);
        c=ramp([[9,35,59],[14,67,91],[34,121,146],[91,180,191],[174,225,221],[238,249,247]],val);
      }
      return c;
    });
  }
}
