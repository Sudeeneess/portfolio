import {useEffect,useMemo,useRef} from 'react';
import {skills,years,type Copy,type Lang} from './data';
type Node={id:string;name:Copy;kind:'root'|'skill'|'project';index:number;anchor:[number,number]};
const shortSkills:Copy[]=[['Исследования','Research'],['Системы','Systems'],['Продукты','Products'],['Инженерия','Engineering'],['ИИ и автоматизация','AI & automation'],['Коммуникация','Communication']];
const shortProjects:Copy[]=[['WORKSPACE','WORKSPACE'],['Плагины Figma','Figma plugins'],['PROSTOR','PROSTOR'],['CuppaApp','CuppaApp'],['Мультиаккаунтинг','Multi-accounting'],['ONE DAY IN NETI','ONE DAY IN NETI']];
const projectRefs=[[3,0],[3,1],[2,1],[2,0],[2,3],[0,0]];
export const atlasNodes:Node[]=[
{id:'me',name:['SUDEENEESS','SUDEENEESS'],kind:'root',index:0,anchor:[50,49]},
...skills.map((s,i):Node=>({id:'s'+i,name:s.name,kind:'skill',index:i,anchor:[50+28*Math.cos(-Math.PI/2+i*Math.PI/3),49+29*Math.sin(-Math.PI/2+i*Math.PI/3)]})),
...projectRefs.map(([y,p],i):Node=>({id:'p'+i,name:years[y].projects[p].name,kind:'project',index:i,anchor:[[18,79],[82,79],[90,30],[10,30],[49,91],[49,8]][i] as [number,number]}))
];
export const atlasEdges:string[][]=[
...skills.map((_,i)=>['me','s'+i]),['p0','s0'],['p0','s1'],['p0','s2'],['p0','s5'],['p1','s3'],['p1','s4'],['p1','s2'],['p2','s1'],['p2','s3'],['p3','s1'],['p3','s3'],['p3','s5'],['p4','s0'],['p4','s3'],['p5','s3'],['p5','s5']
];
// Deterministic anchored force layout: pair repulsion, spring links, soft anchor attraction.
// Positions are illustrative; no inference of skill level or numerical personality score.
function solve(){
 const nodes=atlasNodes.map(n=>({...n,x:n.anchor[0],y:n.anchor[1],vx:0,vy:0}));const byId=Object.fromEntries(nodes.map(n=>[n.id,n]));
 for(let k=0;k<200;k++){
  const cooling=1-k/230;
  for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++){
   const a=nodes[i],b=nodes[j];let dx=b.x-a.x,dy=b.y-a.y;const d=Math.max(1,Math.hypot(dx,dy));const rep=90/(d*d);
   a.vx-=dx/d*rep;b.vx+=dx/d*rep;a.vy-=dy/d*rep;b.vy+=dy/d*rep;
  }
  for(const [a,b] of atlasEdges){const n=byId[a],m=byId[b];const dx=m.x-n.x,dy=m.y-n.y,d=Math.max(1,Math.hypot(dx,dy)),f=(d-29)*.024;n.vx+=dx/d*f;n.vy+=dy/d*f;m.vx-=dx/d*f;m.vy-=dy/d*f;}
  for(const n of nodes){if(n.kind==='root'){n.x=50;n.y=49;n.vx=n.vy=0;continue}n.vx+=(n.anchor[0]-n.x)*.09;n.vy+=(n.anchor[1]-n.y)*.09;n.x=Math.max(9,Math.min(91,n.x+n.vx*cooling));n.y=Math.max(8,Math.min(91,n.y+n.vy*cooling));n.vx*=.68;n.vy*=.68;}
 }
 return nodes;
}
export function Atlas({lang,selected,onSelect}:{lang:Lang;selected:string;onSelect:(s:string)=>void}){
 const ref=useRef<HTMLCanvasElement>(null);const nodes=useMemo(solve,[]);const l=lang==='ru'?0:1;
 useEffect(()=>{
  const canvas=ref.current!;const c=canvas.getContext('2d');if(!c)return;
  const draw=()=>{const {width:w,height:h}=canvas.getBoundingClientRect();const d=Math.min(devicePixelRatio,2);canvas.width=w*d;canvas.height=h*d;c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);
   const coords=Object.fromEntries(nodes.map(n=>[n.id,[n.x*w/100,n.y*h/100]]));
   // faint coordinate field, then links, then point halos.
   c.strokeStyle='rgba(230,235,255,.07)';c.lineWidth=.6;for(let x=0;x<w;x+=40){c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke()}for(let y=0;y<h;y+=40){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}
   for(const [a,b] of atlasEdges){const [x,y]=coords[a],[xx,yy]=coords[b];const on=selected===a||selected===b;c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.strokeStyle=on?'#c5f96c':'rgba(224,233,255,.24)';c.lineWidth=on?1.8:1;c.stroke();}
   for(const n of nodes){const [x,y]=coords[n.id];c.beginPath();c.arc(x,y,n.id===selected?10:n.kind==='root'?8:4,0,Math.PI*2);c.fillStyle=n.id===selected?'#c5f96c':n.kind==='project'?'#d8dcf0':'#7e9aff';c.fill();}
  };
  const ob=new ResizeObserver(draw);ob.observe(canvas);draw();return()=>ob.disconnect();
 },[nodes,selected]);
 return <div className="atlas-plot"><canvas ref={ref} aria-hidden="true"/>{nodes.map(n=><button type="button" className={'atlas-node node-'+n.kind+(n.id===selected?' selected':'')} key={n.id} style={{left:n.x+'%',top:n.y+'%'}} aria-label={n.name[l]} aria-pressed={n.id===selected} onClick={()=>onSelect(n.id)}><span className="node-dot"/><span>{(n.kind==='skill'?shortSkills[n.index]:n.kind==='project'?shortProjects[n.index]:n.name)[l]}</span></button>)}</div>
}
export function atlasDetail(id:string){
 const n=atlasNodes.find(n=>n.id===id)??atlasNodes[0];return {node:n,skill:n.kind==='skill'?skills[n.index]:null,project:n.kind==='project'?years[projectRefs[n.index][0]].projects[projectRefs[n.index][1]]:null,related:atlasEdges.filter(e=>e.includes(n.id)).map(e=>atlasNodes.find(other=>other.id===(e[0]===n.id?e[1]:e[0]))!).filter(Boolean)};
}
