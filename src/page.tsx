"use client"
import {useState,useEffect,useRef} from 'react'
import {Cookie,Plus,Minus,ShoppingBag,ArrowLeft,Check} from 'lucide-react'
import {names,menu} from './menu'
const coords=[[188,167],[324,167],[460,167],[122,293],[257,293],[392,293],[526,293],[145,472],[252,472],[362,472],[144,585],[253,585],[360,585],[529,529],[112,768],[247,768],[384,768],[529,768]]
const empty=()=>menu.map(()=>0)
const total=(q:number[])=>q.reduce((a,n,i)=>a+n*menu[i].price,0)
const count=(q:number[])=>q.reduce((a,n)=>a+n,0)
const lines=(q:number[])=>menu.flatMap((m,i)=>q[i]?[m.name+' ('+m.size+') × '+q[i]]:[])
type Order={id:string,name:string,qty:number[],time:string}
async function api(body:object){const r=await fetch('/api/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});if(!r.ok)throw Error();return r.json()}
export default function Page(){
const [qty,set]=useState(empty),[name,N]=useState(''),[mode,M]=useState('menu'),[filter,F]=useState(0),[busy,B]=useState(false),[msg,E]=useState(''),[orders,O]=useState<Order[]>([])
const id=useRef('')
function go(m:string){M(m);E('');window.scrollTo(0,0)}
async function refresh(){B(true);E('');try{O(await api({key:location.hash.slice(1)}))}catch{E('Could not load orders. Check your private link and retry.')}finally{B(false)}}
useEffect(()=>{if(location.hash.length>1){M('admin');refresh()}},[])
async function removeOrder(o:Order){
if(busy||!window.confirm('Delete the order for '+o.name+' (฿'+total(o.qty)+')?\n'+lines(o.qty).join('\n')+'\nThis cannot be undone.'))return
B(true);E('')
try{O(await api({key:location.hash.slice(1),deleteId:o.id}));E('Order deleted for '+o.name+'.')}
catch{E('Could not confirm deletion. Refresh to check the order.')}
finally{B(false)}
}
async function send(){if(busy||!name.trim()||!count(qty))return;B(true);try{id.current ||= crypto.randomUUID();await api({id:id.current,qty,name});go('done')}catch{E('Could not confirm. Tap send again to retry.')}finally{B(false)}}
const sum=menu.map((_,i)=>orders.reduce((a,o)=>a+o.qty[i],0))
function download(){let rows=[['Name','Time (UTC)','Flavour','Size','Boxes','THB'],...orders.flatMap(o=>menu.flatMap((m,i)=>o.qty[i]?[["'"+o.name,o.time,m.name,m.size,o.qty[i],m.price*o.qty[i]]]:[]))]
let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+rows.map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')],{type:'text/csv'}));a.download='Crumb-Club.csv';a.click()}
return <main><header><Cookie size={29}/>Crumb Club<a href="/menu.jpg" target="_blank" rel="noreferrer">Original menu ↗</a></header>
{mode==='admin'?<><h1>Group orders</h1><button disabled={busy} onClick={refresh}>Refresh</button> <button disabled={busy||!orders.length} onClick={download}>Download CSV</button><p>{busy?'Loading…':msg}</p>
<section><h2>{orders.length} {orders.length===1?"order":"orders"} · {count(sum)} {count(sum)===1?"box":"boxes"} · ฿{total(sum)}</h2>{lines(sum).map(l=><p key={l}>{l}</p>)}{!!orders.length&&<button disabled={busy} onClick={async()=>{try{await navigator.clipboard.writeText([...lines(sum),'Total ฿'+total(sum)].join('\n'));E('Copied without names')}catch{E('Select the summary to copy manually.')}}}>Copy for supplier</button>}</section>
{orders.map(o=><section key={o.id}><h2>{o.name} · ฿{total(o.qty)}</h2>{new Date(o.time).toLocaleString()}{lines(o.qty).map(l=><p key={l}>{l}</p>)}<button disabled={busy} style={{color:'#9b3025',background:'#fbe9e4',minHeight:44}} onClick={()=>removeOrder(o)}>Delete order</button></section>)}</>:mode==='done'?<section><Check/><h1>Order sent!</h1>Thanks, {name}. Your organiser has your choices.{lines(qty).map(l=><p key={l}>{l}</p>)}<h2>Total ฿{total(qty)}</h2><button onClick={()=>location.reload()}>New order</button></section>:<>
{mode==='menu'?<><small>FRIENDS’ GROUP ORDER</small><h1>Pick your treats</h1><p>Macadamia balls with chia seeds & sea salt</p>
<nav>{['All 18','Classics','Filled','More'].map((t,i)=><button key={t} className={filter===i?'':'off'} onClick={()=>F(i)}>{t}</button>)}</nav></>:<><button disabled={busy} onClick={()=>go('menu')}><ArrowLeft size={16}/> Menu</button><h1>Your order</h1><label>Your name<input maxLength={50} autoComplete="name" placeholder="Enter your name" value={name} disabled={busy} onChange={e=>N(e.target.value)}/></label><p>Sent to your group organiser. No payment here.</p></>}
<div className="grid">{names.map((n,i)=>{
if(mode==='menu'?filter&&filter!==(i<7?1:i<14?2:3):!menu.some((m,k)=>m.i===i&&qty[k]))return null
const [x,y]=coords[i],z=86/(i>=7&&i<=12?78:96)
return <article key={n}><div><i style={{backgroundSize:640*z+'px',backgroundPosition:(43-x*z)+'px '+(43-y*z)+'px'}}/><h2>{n}</h2></div>
{menu.map((m,k)=>m.i===i&&(mode==='menu'||qty[k]>0)?<div key={k}><span>{m.size}<b>฿{m.price}</b></span>
<aside className={qty[k]?'active':''}>{[-1,1].map(d=><button key={d} aria-label={(d<0?'Remove ':'Add ')+n+' '+m.size} disabled={busy||(d<0?!qty[k]:qty[k]>=99)} onClick={()=>{set(qty.map((v,j)=>j===k?v+d:v));E('')}}>{d<0?<Minus size={17}/>:<Plus size={17}/>}</button>)}<strong>{qty[k]}</strong></aside></div>:null)}</article>})}</div>
{!count(qty)&&mode==='review'&&<p>Return to the menu to add a box.</p>}
<footer>{msg&&<p>{msg}</p>}<div><ShoppingBag/><span>{count(qty)} {count(qty)===1?'box':'boxes'}<b>฿{total(qty).toLocaleString()}</b></span><button disabled={busy||!count(qty)||(mode==='review'&&!name.trim())} onClick={()=>mode==='menu'?go('review'):send()}>{mode==='menu'?'Review order →':busy?'Sending…':'Send order →'}</button></div></footer></>}</main>}
