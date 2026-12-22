"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type Status = "Pendente" | "Enviado" | "Respondeu" | "Vendeu";
type Customer = { id:string; name:string; phone:string; pet:string; kind:"Cachorro"|"Gato"; product:string; category?:string; lastPurchase:string; cycle:number; status:Status; purchaseId?:string|null; opportunityId?:string|null; message?:string|null; authorized?:boolean; expectedAt?:string|null; priority?:string|null };
const DAY = 86_400_000;

// A data prevista vem do banco (expectedAt, calculada pelo motor).
// Só recalcula pela última compra + ciclo quando não há oportunidade gravada.
function dueDate(c: Customer) { if (c.expectedAt) return new Date(`${c.expectedAt.slice(0, 10)}T12:00:00`); return new Date(new Date(`${c.lastPurchase}T12:00:00`).getTime() + c.cycle * DAY); }
function dayDiff(date: Date) { const today=new Date(); today.setHours(0,0,0,0); date.setHours(0,0,0,0); return Math.round((date.getTime()-today.getTime())/DAY); }
function formatDate(date: Date) { return new Intl.DateTimeFormat("pt-BR",{day:"2-digit",month:"short"}).format(date); }
function defaultMessage(c: Customer) { return `Oi, ${c.name.split(" ")[0]}! A reposição de ${c.product.toLowerCase()} do(a) ${c.pet} está próxima. Quer que eu deixe separado?`; }

export default function Home() {
  const [customers,setCustomers]=useState<Customer[]>([]);
  const [opportunities,setOpportunities]=useState<Customer[]>([]);
  const [results,setResults]=useState<{ opportunityId:string; outcome:string; saleValue:number|null }[]>([]);
  const [view,setView]=useState<"Fila"|"Clientes"|"Resultados"|"Como usar">("Fila");
  const [filter,setFilter]=useState("Todos");
  const [search,setSearch]=useState("");
  const [selected,setSelected]=useState<Customer|null>(null);
  const [draft,setDraft]=useState("");
  const [showAdd,setShowAdd]=useState(false);
  const [editing,setEditing]=useState<Customer|null>(null);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");

  const loadRadar=useCallback(async()=>{setLoading(true);try{const response=await fetch("/api/radar",{cache:"no-store"});const data=await response.json();if(!response.ok)throw new Error(data.error||"Não foi possível carregar os dados.");setCustomers(data.customers??[]);setOpportunities(data.queue??[]);setResults(data.results??[]);setError("");}catch(cause){setError(cause instanceof Error?cause.message:"Não foi possível carregar os dados.");}finally{setLoading(false);}},[]);
  // Carregamento inicial ao abrir o painel: busca os dados uma vez no mount.
  // O lint do React 19 sinaliza setState dentro de effect, mas aqui é intencional
  // e não é um loop — loadRadar só roda quando o componente monta.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(()=>{void loadRadar();},[loadRadar]);

  const queue=useMemo(()=>opportunities.filter(c=>{const matches=(c.name+c.pet+c.product).toLowerCase().includes(search.toLowerCase());const category=filter==="Todos"||c.kind===filter||(filter==="Atrasados"&&dayDiff(dueDate(c))<0);return matches&&category;}).sort((a,b)=>dueDate(a).getTime()-dueDate(b).getTime()),[opportunities,filter,search]);
  const contacted=opportunities.filter(c=>c.status!=="Pendente").length;
  const sold=opportunities.filter(c=>c.status==="Vendeu").length;
  const historicalSales=new Map(results.filter(r=>r.outcome==="Vendeu").map(r=>[r.opportunityId,r]));

  async function update(current:Customer,status:Status){if(!current.opportunityId)return;try{const response=await fetch("/api/radar",{method:"PATCH",headers:{"content-type":"application/json"},body:JSON.stringify({opportunityId:current.opportunityId,status})});if(!response.ok)throw new Error("Não foi possível registrar o resultado.");await loadRadar();}catch{setError("Não foi possível registrar o resultado.");}}
  function openChat(c:Customer){setSelected(c);setDraft(c.message||defaultMessage(c));}
  async function sendWhatsApp(){if(!selected)return;await update(selected,"Enviado");const phone=selected.phone.replace(/\D/g,"");window.open(`https://wa.me/${phone.startsWith("55")?phone:`55${phone}`}?text=${encodeURIComponent(draft)}`,"_blank","noopener,noreferrer");setSelected(null);}
  async function addCustomer(form:Omit<Customer,"id"|"status">){try{const response=await fetch("/api/radar",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({...form,authorized:form.authorized===true})});const data=await response.json();if(!response.ok){setError(data.error||"Não foi possível salvar.");return;}setShowAdd(false);await loadRadar();}catch{setError("Não foi possível salvar. Verifique se o servidor está rodando.");}}
  async function editCustomer(form:Omit<Customer,"status">){const response=await fetch("/api/radar",{method:"PATCH",headers:{"content-type":"application/json"},body:JSON.stringify({...form,customerId:form.id,action:"update_customer"})});const data=await response.json();if(!response.ok){setError(data.error||"Não foi possível atualizar.");return;}setEditing(null);await loadRadar();}

  return <main>
    <aside>
      <div className="brand"><span className="mark">RP</span><div><strong>Radar Pet</strong><small>Recompra assistida</small></div></div>
      <nav>{["Fila","Clientes","Resultados","Como usar"].map((item,i)=><button key={item} className={view===item?"active":""} onClick={()=>setView(item as typeof view)}><span>{["◎","♧","↗","?"][i]}</span>{item}</button>)}</nav>
      <div className="side-note"><span>BASE CONECTADA</span><strong>Dados seguros na nuvem</strong><p>O n8n prepara a fila e a equipe confirma cada contato.</p></div>
      <div className="profile"><span>PS</span><div><strong>Meu Pet Shop</strong><small>Plano piloto</small></div></div>
    </aside>
    <section className="workspace">
      <header><div><p className="eyebrow">RADAR PET · PILOTO ASSISTIDO</p><h1>{view==="Fila"?"Hora de vender de novo.":view}</h1><p>{view==="Fila"?"Clientes no momento certo para uma nova compra.":view==="Clientes"?"Toda a carteira em uma base central.":view==="Resultados"?"Retorno comercial gerado pelo Radar.":"Como painel, banco e n8n trabalham juntos."}</p></div><div className="header-actions"><button className="primary" onClick={()=>setShowAdd(true)}>＋ Novo cliente</button></div></header>
      {error&&<div className="api-alert">{error}</div>}{loading&&<div className="api-loading">Carregando dados do Radar…</div>}
      {view==="Fila"&&!loading&&<>
        <div className="metrics"><article><span className="metric-icon amber">⌁</span><div><small>PARA CONTATAR</small><strong>{opportunities.filter(c=>c.status==="Pendente").length}</strong><em>na fila</em></div></article><article><span className="metric-icon green">✓</span><div><small>CONTATADOS</small><strong>{contacted}</strong><em>neste ciclo</em></div></article><article><span className="metric-icon purple">↗</span><div><small>VENDAS</small><strong>{sold}</strong><em>confirmadas</em></div></article></div>
        <div className="toolbar"><div className="filters">{["Todos","Atrasados","Cachorro","Gato"].map(item=><button className={filter===item?"chosen":""} onClick={()=>setFilter(item)} key={item}>{item}</button>)}</div><label className="search">⌕<input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar cliente, pet ou produto"/></label></div>
        <div className="queue-head"><div><h2>Fila de recompra</h2><span>{queue.length} oportunidades</span></div><p>Ordenado por urgência</p></div>
        <div className="cards">{queue.map(c=>{const days=dayDiff(dueDate(c));return <article className="customer" key={c.opportunityId??c.id}><div className="avatar">{c.pet.slice(0,1)}<span className={c.kind==="Gato"?"cat":"dog"}>{c.kind==="Gato"?"◇":"♧"}</span></div><div className="who"><strong>{c.name}</strong><span>{c.pet} · {c.kind}</span></div><div className="product"><small>ÚLTIMA COMPRA</small><strong>{c.product}</strong><span>{formatDate(new Date(`${c.lastPurchase}T12:00:00`))} · ciclo de {c.cycle} dias</span></div><div className="due"><small>RECOMPRA PREVISTA</small><strong>{days<0?`${Math.abs(days)} dias atrasada`:days===0?"Hoje":`Em ${days} dias`}</strong><span>{formatDate(dueDate(c))}</span>{c.priority&&<span>Prioridade: {c.priority}</span>}</div><span className={`status ${c.status.toLowerCase()}`}>{c.status}</span><button className="whatsapp" onClick={()=>openChat(c)}>✆ <span>Preparar mensagem</span></button></article>})}</div>
        {!queue.length&&<div className="empty-state"><strong>A fila ainda está vazia.</strong><p>Cadastre o primeiro cliente ou aguarde o processamento diário do n8n.</p></div>}
      </>}
      {view==="Clientes"&&<div className="panel"><div className="queue-head"><div><h2>Clientes cadastrados</h2><span>{customers.length} registros</span></div></div><table><thead><tr><th>Cliente</th><th>Pet</th><th>Produto</th><th>Telefone</th><th>Status</th><th></th></tr></thead><tbody>{customers.map(c=><tr key={c.id}><td><strong>{c.name}</strong></td><td>{c.pet} · {c.kind}</td><td>{c.product}</td><td>{c.phone}</td><td><select value={c.status} disabled={!c.opportunityId} title={!c.opportunityId?"O status ficará disponível quando houver uma oportunidade real.":undefined} onChange={e=>void update(c,e.target.value as Status)}>{["Pendente","Enviado","Respondeu","Vendeu"].map(s=><option key={s}>{s}</option>)}</select></td><td><button className="edit-button" onClick={()=>setEditing(c)}>Editar</button></td></tr>)}</tbody></table></div>}
      {view==="Resultados"&&<div className="results"><article><small>OPORTUNIDADES TRABALHADAS</small><strong>{new Set(results.map(r=>r.opportunityId)).size}</strong><p>Oportunidades com pelo menos um resultado registrado no histórico.</p></article><article><small>VENDAS REGISTRADAS</small><strong>{historicalSales.size}</strong><p>Oportunidades com venda registrada no histórico.</p></article><article><small>CONVERSÃO HISTÓRICA</small><strong>{results.length?Math.round(historicalSales.size/new Set(results.map(r=>r.opportunityId)).size*100):0}%</strong><p>Proporção de oportunidades trabalhadas com venda registrada.</p></article></div>}
      {view==="Como usar"&&<div className="guide"><section className="guide-intro"><span>FLUXO INTEGRADO</span><h2>O painel agora usa uma base central.</h2><p>Cadastros e resultados ficam no banco. O n8n consulta essa base, calcula oportunidades e devolve a fila pronta.</p></section><div className="flow"><article><b>1</b><div><strong>Registrar compra</strong><p>A equipe cadastra tutor, pet e produto.</p></div></article><i>→</i><article><b>2</b><div><strong>n8n processar</strong><p>O motor identifica a próxima recompra.</p></div></article><i>→</i><article><b>3</b><div><strong>Equipe converter</strong><p>Contato manual e resultado registrado.</p></div></article></div></div>}
    </section>
    {selected&&<div className="modal-bg" onMouseDown={()=>setSelected(null)}><div className="modal" onMouseDown={e=>e.stopPropagation()}><button className="close" onClick={()=>setSelected(null)}>×</button><span className="modal-icon">✆</span><h2>Mensagem para {selected.name.split(" ")[0]}</h2><p>Revise o texto. O envio só acontece depois da confirmação no WhatsApp.</p><label>MENSAGEM<textarea value={draft} onChange={e=>setDraft(e.target.value)} rows={6}/><small>{draft.length} caracteres</small></label><div className="modal-actions"><button className="secondary" onClick={()=>setSelected(null)}>Cancelar</button><button className="send" onClick={()=>void sendWhatsApp()}>✆ Abrir no WhatsApp</button></div></div></div>}
    {showAdd&&<AddModal onClose={()=>setShowAdd(false)} onAdd={addCustomer}/>}
    {editing&&<EditModal customer={editing} onClose={()=>setEditing(null)} onSave={editCustomer}/>}
  </main>;
}

function EditModal({customer,onClose,onSave}:{customer:Customer;onClose:()=>void;onSave:(form:Omit<Customer,"status">)=>Promise<void>}){
  const [form,setForm]=useState({...customer,category:customer.category||"Outros",authorized:customer.authorized!==false});
  return <div className="modal-bg"><form className="modal compact" onSubmit={e=>{e.preventDefault();void onSave(form);}}><button type="button" className="close" onClick={onClose}>×</button><h2>Editar cadastro</h2><p>Altere os dados do cliente e da compra mais recente.</p><div className="grid">{[["Nome do cliente","name","text"],["WhatsApp","phone","tel"],["Nome do pet","pet","text"],["Produto ou serviço","product","text"],["Data da compra","lastPurchase","date"],["Ciclo em dias","cycle","number"]].map(([label,key,type])=><label key={key}>{label}<input required type={type} value={String(form[key as keyof typeof form]??"")} onChange={e=>setForm({...form,[key]:type==="number"?Number(e.target.value):e.target.value})}/></label>)}<label>Animal<select value={form.kind} onChange={e=>setForm({...form,kind:e.target.value as "Cachorro"|"Gato"})}><option>Cachorro</option><option>Gato</option></select></label><label>Categoria<select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{["Ração","Areia","Antipulgas","Sachês","Banho e tosa","Outros"].map(c=><option key={c}>{c}</option>)}</select></label></div><label className="consent"><input type="checkbox" checked={form.authorized} onChange={e=>setForm({...form,authorized:e.target.checked})}/> Cliente autorizou contato de recompra pelo WhatsApp.</label><div className="modal-actions"><button type="button" className="secondary" onClick={onClose}>Cancelar</button><button className="primary">Salvar alterações</button></div></form></div>;
}

function AddModal({onClose,onAdd}:{onClose:()=>void;onAdd:(form:Omit<Customer,"id"|"status">)=>Promise<void>}){
  const [form,setForm]=useState({name:"",phone:"",pet:"",kind:"Cachorro" as "Cachorro"|"Gato",product:"",category:"Ração",lastPurchase:new Date().toISOString().slice(0,10),cycle:30,authorized:false});
  return <div className="modal-bg"><form className="modal compact" onSubmit={e=>{e.preventDefault();void onAdd(form);}}><button type="button" className="close" onClick={onClose}>×</button><h2>Novo cliente e compra</h2><p>O registro será salvo na base central do pet shop.</p><div className="grid">{[["Nome do cliente","name","text"],["WhatsApp","phone","tel"],["Nome do pet","pet","text"],["Produto ou serviço","product","text"],["Data da compra","lastPurchase","date"],["Ciclo em dias","cycle","number"]].map(([label,key,type])=><label key={key}>{label}<input required type={type} value={String(form[key as keyof typeof form])} onChange={e=>setForm({...form,[key]:type==="number"?Number(e.target.value):e.target.value})}/></label>)}<label>Animal<select value={form.kind} onChange={e=>setForm({...form,kind:e.target.value as "Cachorro"|"Gato"})}><option>Cachorro</option><option>Gato</option></select></label><label>Categoria<select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{["Ração","Areia","Antipulgas","Sachês","Banho e tosa","Outros"].map(c=><option key={c}>{c}</option>)}</select></label></div><label className="consent"><input type="checkbox" checked={form.authorized} onChange={e=>setForm({...form,authorized:e.target.checked})}/> Cliente autorizou contato de recompra pelo WhatsApp.</label><div className="modal-actions"><button type="button" className="secondary" onClick={onClose}>Cancelar</button><button className="primary">Salvar cliente</button></div></form></div>;
}
