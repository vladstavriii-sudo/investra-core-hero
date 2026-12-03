import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { animate, motion, useInView, useMotionValue, useReducedMotion, useTransform } from 'motion/react';
import { heroRevealEase, useDepthMotion } from './HeroMotion';

const periods = ['Day', 'Week', 'Month', 'Year'] as const;
type Period = typeof periods[number];
type Point = [number, number];
type Segment = [Point, Point, Point];
const width = 360;
const height = 166;
const samples = 321;

// Curve control points traced in the shared plot coordinate system from the
// user's four supplied states. Matching sample positions keep morphs stable.
function sampleCurve(start: Point, segments: Segment[]) {
  const points: Point[] = [start];
  let previous = start;
  for (const [a, b, end] of segments) {
    for (let step = 1; step <= 60; step++) {
      const t = step / 60, u = 1 - t;
      points.push([
        u*u*u*previous[0] + 3*u*u*t*a[0] + 3*u*t*t*b[0] + t*t*t*end[0],
        u*u*u*previous[1] + 3*u*u*t*a[1] + 3*u*t*t*b[1] + t*t*t*end[1],
      ]);
    }
    previous = end;
  }
  let index = 0;
  return Array.from({ length: samples }, (_, i) => {
    const x = i * width / (samples - 1);
    while (index < points.length - 2 && points[index + 1][0] < x) index++;
    const a = points[index], b = points[index + 1];
    const t = Math.max(0, Math.min(1, (x - a[0]) / Math.max(.00001, b[0] - a[0])));
    return a[1] + (b[1] - a[1]) * t;
  });
}
const chartData = {
  Day: {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    markerX: 148, labelX: 141, labelY: 88,
    points: sampleCurve([0, 123], [
      [[43,123],[102,129],[111,81]],
      [[115,62],[134,43],[148,43]],
      [[174,42],[212,46],[250,46]],
      [[280,46],[292,29],[311,16]],
      [[330,3],[345,3],[360,3]],
    ]),
  },
  Week: {
    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
    markerX: 124, labelX: 99, labelY: 86,
    points: sampleCurve([0, 115], [
      [[30,116],[71,115],[72,88]],
      [[73,64],[96,42],[115,45]],
      [[133,46],[158,49],[171,45]],
      [[211,31],[209,1],[245,1]],
      [[285,-1],[271,94],[300,95]],
      [[332,97],[324,39],[360,50]],
    ]),
  },
  Month: {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'],
    markerX: 203, labelX: 196, labelY: 96,
    points: sampleCurve([0, 83], [
      [[18,83],[51,105],[52,86]],
      [[52,27],[100,52],[112,46]],
      [[137,42],[131,3],[150,3]],
      [[176,3],[164,104],[184,97]],
      [[196,96],[201,47],[216,51]],
      [[235,54],[235,121],[257,119]],
      [[276,118],[276,82],[293,83]],
      [[328,83],[353,98],[360,24]],
    ]),
  },
  Year: {
    labels: ['2022', '2023', '2024', '2025', '2026'],
    markerX: 283, labelX: 154, labelY: 84,
    points: sampleCurve([0, 151], [
      [[14,151],[29,149],[29,132]],
      [[29,69],[51,102],[62,94]],
      [[77,85],[74,50],[85,51]],
      [[98,52],[94,104],[105,105]],
      [[116,105],[113,96],[124,97]],
      [[135,98],[133,124],[145,125]],
      [[157,126],[155,91],[167,92]],
      [[188,93],[192,105],[201,75]],
      [[211,15],[222,70],[245,67]],
      [[266,64],[260,3],[283,3]],
      [[309,3],[291,46],[321,46]],
      [[340,47],[337,16],[360,10]],
    ]),
  },
} satisfies Record<Period, { labels: string[]; markerX: number; labelX: number; labelY: number; points: number[] }>;

type Frame = { points: number[]; markerX: number; labelX: number; labelY: number };
function frameFor(period: Period): Frame { return { ...chartData[period] }; }
function interpolate(a: Frame, b: Frame, t: number): Frame {
  const mix = (x: number, y: number) => x + (y - x) * t;
  return { points: a.points.map((p,i) => mix(p,b.points[i])), markerX: mix(a.markerX,b.markerX), labelX: mix(a.labelX,b.labelX), labelY: mix(a.labelY,b.labelY) };
}
function pathFor(points: number[]) { return points.map((y,i) => `${i ? 'L' : 'M'}${(i*width/(samples-1)).toFixed(2)},${y.toFixed(2)}`).join(' '); }
function markerY(frame: Frame) {
  const x = frame.markerX / width * (samples - 1), index = Math.floor(x);
  return frame.points[index] + (frame.points[Math.min(index + 1,samples-1)] - frame.points[index]) * (x-index);
}

export function ResearchChart() {
  const depth = useDepthMotion(24);
  const reduced = useReducedMotion();
  const [period,setPeriod] = useState<Period>('Month');
  const element = useRef<HTMLDivElement>(null);
  const visible = useInView(element,{ amount: .25 });
  const [hovered,setHovered] = useState(false);
  const [focused,setFocused] = useState(false);
  const tabRefs = useRef<(HTMLButtonElement|null)[]>([]);
  const gradientId = useId().replace(/:/g,'');
  const progress = useMotionValue(1);
  const frames = useRef({ from: frameFor('Month'), to: frameFor('Month') });
  const frame = useTransform(() => interpolate(frames.current.from,frames.current.to,progress.get()));
  const line = useTransform(() => pathFor(frame.get().points));
  const area = useTransform(() => `${line.get()} L${width},${height} L0,${height}Z`);
  const x = useTransform(() => frame.get().markerX);
  const y = useTransform(() => markerY(frame.get()));
  const labelX = useTransform(() => frame.get().labelX);
  const labelY = useTransform(() => frame.get().labelY);

  useEffect(() => {
    if (reduced || !visible || hovered || focused) return;
    let timer: ReturnType<typeof setInterval> | undefined;
    const configure = () => {
      clearInterval(timer);
      if (document.visibilityState === 'visible') timer = setInterval(() => setPeriod(current => periods[(periods.indexOf(current)+1)%periods.length]),7000);
    };
    configure();
    document.addEventListener('visibilitychange',configure);
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange',configure); };
  },[reduced,visible,hovered,focused,period]);

  useLayoutEffect(() => {
    const current = interpolate(frames.current.from,frames.current.to,progress.get());
    frames.current = { from: current, to: frameFor(period) };
    progress.set(0);
    const controls = animate(progress,1,{ duration: reduced ? 0 : .85, ease: [.22,1,.36,1] });
    return () => controls.stop();
  },[period,progress,reduced]);

  return <motion.div ref={element} className="research-card" id="portfolio-performance" tabIndex={-1} aria-label="Portfolio Performance demo" style={depth} onPointerEnter={event=>{if(event.pointerType==='mouse')setHovered(true);}} onPointerLeave={()=>setHovered(false)} onFocusCapture={()=>setFocused(true)} onBlurCapture={event=>{if(!event.currentTarget.contains(event.relatedTarget as Node|null))setFocused(false);}}>
    <motion.div className="layer-reveal" initial={reduced || window.scrollY > 1 ? false : {opacity:0,x:24,y:48,scale:.98,rotate:1.5}} animate={{opacity:1,x:0,y:0,scale:1,rotate:0}} transition={{delay:reduced?0:.3,duration:reduced?.2:1.25,ease:heroRevealEase}}>
      <div className="portfolio-heading"><h2>Portfolio Performance</h2><span className="demo-badge">Demo</span></div>
      <div className="chart-tabs" role="tablist" aria-label="Illustrative chart period">
        {periods.map((item,index)=><button type="button" key={item} ref={el=>{tabRefs.current[index]=el;}} role="tab" id={`tab-${item}`} aria-controls="chart-panel" aria-selected={period===item} tabIndex={period===item?0:-1} onClick={()=>setPeriod(item)} onKeyDown={event=>{
          const next=event.key==='ArrowRight'?(index+1)%4:event.key==='ArrowLeft'?(index+3)%4:event.key==='Home'?0:event.key==='End'?3:-1;
          if(next<0)return;event.preventDefault();setPeriod(periods[next]);tabRefs.current[next]?.focus();
        }}>{period===item&&<motion.span className="tab-active" layoutId="chart-period" transition={reduced?{duration:0}:{type:'spring',stiffness:400,damping:32}}/>}<span>{item}</span></button>)}
      </div>
      <div id="chart-panel" role="tabpanel" aria-labelledby={`tab-${period}`} className="chart-panel" tabIndex={0}>
        <svg className="research-plot" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden="true">
          <defs><linearGradient id={gradientId} x1="0" y1="0" x2="0" y2={height} gradientUnits="userSpaceOnUse"><stop stopColor="#C9B38C" stopOpacity=".38"/><stop offset=".5" stopColor="#C9B38C" stopOpacity=".16"/><stop offset="1" stopColor="#C9B38C" stopOpacity="0"/></linearGradient></defs>
          <motion.path d={area} fill={`url(#${gradientId})`}/>
          <motion.path d={line} fill="none" stroke="#E8D8BA" strokeWidth="1.25" strokeLinejoin="round"/>
          <motion.line x1={x} x2={x} y1={y} y2={height} stroke="#E8D8BA" strokeWidth=".6"/>
          <motion.circle cx={x} cy={y} r="4.1" fill="#C9B38C" stroke="#19191C" strokeWidth="3.2"/>
        </svg>
        <motion.div className="chart-value" style={{left:labelX,top:labelY}} aria-live={focused?'polite':'off'}><motion.span key={period} initial={{opacity:reduced?1:.3}} animate={{opacity:1}} transition={{duration:.35}}>Demo index</motion.span></motion.div>
        <motion.div className="chart-labels" key={period} initial={{opacity:reduced?1:.3}} animate={{opacity:1}} transition={{duration:.35}}>{chartData[period].labels.map(label=><span key={label}>{label}</span>)}</motion.div>
        <span className="sr-only">Demo data for the {period.toLowerCase()} view.</span>
      </div>
    </motion.div>
  </motion.div>;
}
