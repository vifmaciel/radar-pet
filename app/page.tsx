"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Customer = {
  id: number; name: string; phone: string; pet: string; kind: "Cachorro" | "Gato";
  product: string; lastPurchase: string; cycle: number; status: "Pendente" | "Enviado" | "Respondeu" | "Vendeu";
};

const DAY = 86400000;
const initial: Customer[] = [
  { id: 1, name: "Ana Paula", phone: "11987654321", pet: "Mingau", kind: "Gato", product: "Areia higiênica 12 kg", lastPurchase: "2026-06-16", cycle: 30, status: "Pendente" },
  { id: 2, name: "Ricardo Lima", phone: "11966554433", pet: "Thor", kind: "Cachorro", product: "Ração premium 15 kg", lastPurchase: "2026-06-20", cycle: 25, status: "Pendente" },
  { id: 3, name: "Marina Costa", phone: "11999887766", pet: "Lola", kind: "Cachorro", product: "Antipulgas", lastPurchase: "2026-05-13", cycle: 60, status: "Respondeu" },
  { id: 4, name: "João Santos", phone: "11955443322", pet: "Nina", kind: "Gato", product: "Sachês — caixa com 12", lastPurchase: "2026-07-01", cycle: 15, status: "Vendeu" },
  { id: 5, name: "Beatriz Alves", phone: "11944332211", pet: "Zeca", kind: "Cachorro", product: "Banho e tosa", lastPurchase: "2026-06-18", cycle: 28, status: "Enviado" },
];

const templates = [
  "Oi, {nome}! Tudo bem? Já faz um tempinho que você levou {produto} para {pet}. Ainda tem em casa ou quer que eu deixe outro separado para você?",
  "Olá, {nome}! Passando para lembrar que pode estar chegando a hora de repor {produto} do(a) {pet}. Posso separar para você?",
  "Oi, {nome}! Como está o(a) {pet}? Vi aqui que a reposição de {produto} está próxima. Quer aproveitar e já reservar?",
];

function dueDate(c: Customer) { return new Date(new Date(c.lastPurchase + "T12:00:00").getTime() + c.cycle * DAY); }
function dayDiff(date: Date) { const today = new Date(); today.setHours(0,0,0,0); date.setHours(0,0,0,0); return Math.round((date.getTime()-today.getTime())/DAY); }
function formatDate(d: Date) { return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short" }).format(d); }
function message(c: Customer, template = templates[0]) { return template.replace("{nome}", c.name.split(" ")[0]).replace("{produto}", c.product.toLowerCase()).replace("{pet}", c.pet); }

export default function Home() {
  const [customers, setCustomers] = useState<Customer[]>(initial);
  const [view, setView] = useState<"Fila" | "Clientes" | "Resultados" | "Como usar">("Fila");
  const [filter, setFilter] = useState("Todos");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Customer | null>(null);
  const [draft, setDraft] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => { const saved = localStorage.getItem("carteira-ativa-data"); if (saved) setCustomers(JSON.parse(saved)); }, []);
  useEffect(() => { localStorage.setItem("carteira-ativa-data", JSON.stringify(customers)); }, [customers]);

  const queue = useMemo(() => customers.filter(c => {
    const q = (c.name + c.pet + c.product).toLowerCase().includes(search.toLowerCase());
    const f = filter === "Todos" || c.kind === filter || (filter === "Atrasados" && dayDiff(dueDate(c)) < 0);
    return q && f;
  }).sort((a,b) => dueDate(a).getTime()-dueDate(b).getTime()), [customers, filter, search]);
  const sold = customers.filter(c => c.status === "Vendeu").length;
  const contacted = customers.filter(c => c.status !== "Pendente").length;

  function update(id: number, status: Customer["status"]) { setCustomers(list => list.map(c => c.id === id ? {...c, status} : c)); }
  function openChat(c: Customer) { setSelected(c); setDraft(message(c)); }
  function sendWhatsApp() {
    if (!selected) return;
    update(selected.id, "Enviado");
    window.open(`https://wa.me/55${selected.phone.replace(/\D/g, "")}?text=${encodeURIComponent(draft)}`, "_blank", "noopener,noreferrer");
    setSelected(null);
  }
  function importCsv(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const lines = String(reader.result).split(/\r?\n/).filter(Boolean).slice(1);
      const parsed = lines.map((line, i) => { const [name,phone,pet,kind,product,lastPurchase,cycle] = line.split(/[;,]/).map(x=>x.trim()); return { id: Date.now()+i, name, phone, pet, kind: kind === "Gato" ? "Gato" : "Cachorro", product, lastPurchase, cycle: Number(cycle)||30, status: "Pendente" } as Customer; }).filter(c=>c.name&&c.phone);
      setCustomers(x=>[...x,...parsed]);
    }; reader.readAsText(file); e.target.value="";
  }
  function exportCsv() {
    const header = "nome;telefone;pet;animal;produto;ultima_compra;ciclo_dias;status";
    const rows = customers.map(c => [c.name,c.phone,c.pet,c.kind,c.product,c.lastPurchase,c.cycle,c.status].join(";"));
    const blob = new Blob(["\uFEFF" + [header,...rows].join("\n")], {type:"text/csv;charset=utf-8"});
    const url = URL.createObjectURL(blob); const a = document.createElement("a");
    a.href=url; a.download="carteira-ativa.csv"; a.click(); URL.revokeObjectURL(url);
  }

  return <main>
    <aside>
      <div className="brand"><span className="mark">CA</span><div><strong>Carteira Ativa</strong><small>Pet shop</small></div></div>
      <nav>{["Fila","Clientes","Resultados","Como usar"].map((x,i)=><button key={x} className={view===x?"active":""} onClick={()=>setView(x as typeof view)}><span>{["◎","♧","↗","?"][i]}</span>{x}</button>)}</nav>
      <div className="side-note"><span>SEM API</span><strong>Envio seguro e manual</strong><p>Você revisa cada mensagem antes de abrir o WhatsApp.</p></div>
      <div className="profile"><span>PS</span><div><strong>Meu Pet Shop</strong><small>Plano piloto</small></div><button>•••</button></div>
    </aside>

    <section className="workspace">
      <header><div><p className="eyebrow">CARTEIRA ATIVA · PILOTO SEM API</p><h1>{view === "Fila" ? "Hora de vender de novo." : view}</h1><p>{view === "Fila" ? "Clientes no momento certo para uma nova compra." : view === "Clientes" ? "Toda a sua carteira em um só lugar." : view === "Resultados" ? "Acompanhe o retorno da sua carteira." : "Entenda o papel deste painel e do n8n."}</p></div><div className="header-actions"><input ref={fileRef} hidden type="file" accept=".csv" onChange={importCsv}/><button className="secondary" onClick={()=>fileRef.current?.click()}>↑ Importar CSV</button><button className="primary" onClick={()=>setShowAdd(true)}>＋ Novo cliente</button></div></header>

      {view === "Fila" && <>
        <div className="metrics"><article><span className="metric-icon amber">⌁</span><div><small>PARA CONTATAR</small><strong>{customers.filter(c=>c.status==="Pendente").length}</strong><em>clientes na fila</em></div></article><article><span className="metric-icon green">✓</span><div><small>CONTATADOS</small><strong>{contacted}</strong><em>neste ciclo</em></div></article><article><span className="metric-icon purple">↗</span><div><small>VENDAS</small><strong>{sold}</strong><em>confirmadas</em></div></article></div>
        <div className="toolbar"><div className="filters">{["Todos","Atrasados","Cachorro","Gato"].map(x=><button className={filter===x?"chosen":""} onClick={()=>setFilter(x)} key={x}>{x}</button>)}</div><label className="search">⌕<input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar cliente, pet ou produto"/></label></div>
        <div className="queue-head"><div><h2>Fila de recompra</h2><span>{queue.length} oportunidades</span></div><p>Ordenado por urgência</p></div>
        <div className="cards">{queue.map(c=>{const days=dayDiff(dueDate(c)); return <article className="customer" key={c.id}>
          <div className="avatar">{c.pet.slice(0,1)}<span className={c.kind==="Gato"?"cat":"dog"}>{c.kind==="Gato"?"♢":"♧"}</span></div>
          <div className="who"><strong>{c.name}</strong><span>{c.pet} · {c.kind}</span></div>
          <div className="product"><small>ÚLTIMA COMPRA</small><strong>{c.product}</strong><span>{formatDate(new Date(c.lastPurchase+"T12:00:00"))} · ciclo de {c.cycle} dias</span></div>
          <div className="due"><small>RECOMPRA PREVISTA</small><strong>{days < 0 ? `${Math.abs(days)} dias atrasada` : days === 0 ? "Hoje" : `Em ${days} dias`}</strong><span>{formatDate(dueDate(c))}</span></div>
          <span className={`status ${c.status.toLowerCase()}`}>{c.status}</span>
          <button className="whatsapp" onClick={()=>openChat(c)}>✆ <span>Preparar mensagem</span></button>
        </article>})}</div>
      </>}

      {view === "Clientes" && <div className="panel"><div className="queue-head"><div><h2>Clientes cadastrados</h2><span>{customers.length} registros</span></div></div><table><thead><tr><th>Cliente</th><th>Pet</th><th>Produto</th><th>Telefone</th><th>Status</th></tr></thead><tbody>{customers.map(c=><tr key={c.id}><td><strong>{c.name}</strong></td><td>{c.pet} · {c.kind}</td><td>{c.product}</td><td>{c.phone}</td><td><select value={c.status} onChange={e=>update(c.id,e.target.value as Customer["status"])}>{["Pendente","Enviado","Respondeu","Vendeu"].map(s=><option key={s}>{s}</option>)}</select></td></tr>)}</tbody></table></div>}
      {view === "Resultados" && <div className="results"><article><small>TAXA DE CONTATO</small><strong>{customers.length ? Math.round(contacted/customers.length*100) : 0}%</strong><div className="bar"><i style={{width:`${customers.length ? contacted/customers.length*100 : 0}%`}}/></div><p>{contacted} de {customers.length} clientes trabalhados.</p></article><article><small>CONVERSÃO IDENTIFICADA</small><strong>{contacted ? Math.round(sold/contacted*100) : 0}%</strong><div className="bar purplebar"><i style={{width:`${contacted ? sold/contacted*100 : 0}%`}}/></div><p>{sold} vendas marcadas pela equipe.</p></article></div>}
      {view === "Como usar" && <div className="guide">
        <section className="guide-intro"><span>O QUE VOCÊ RECEBEU</span><h2>Um painel para validar o serviço, não uma automação pronta do n8n.</h2><p>Cadastre compras, veja quem deve recomprar e abra a mensagem pronta no WhatsApp. Nesta versão, os dados ficam somente neste navegador.</p></section>
        <div className="flow"><article><b>1</b><div><strong>Registrar compras</strong><p>Cadastre manualmente ou importe uma planilha CSV.</p></div></article><i>→</i><article><b>2</b><div><strong>Priorizar clientes</strong><p>O painel calcula a recompra usando a data e o ciclo.</p></div></article><i>→</i><article><b>3</b><div><strong>Enviar com segurança</strong><p>Revise e abra a conversa; o funcionário confirma o envio.</p></div></article></div>
        <section className="n8n-card"><div><span>ONDE ENTRA O N8N</span><h3>Use o n8n para preparar a fila, não para disparar WhatsApp agora.</h3><p>Na operação real, o Google Sheets pode ser a base central. Uma vez por dia, o n8n lê as linhas, calcula quem chegou à data de recompra e atualiza uma aba chamada <b>Fila de hoje</b>. O pet shop continua enviando manualmente.</p></div><ol><li><b>Schedule Trigger</b><small>Executar diariamente às 8h</small></li><li><b>Google Sheets — Read Rows</b><small>Ler clientes e últimas compras</small></li><li><b>Code ou Filter</b><small>Selecionar recompra prevista ≤ hoje</small></li><li><b>Google Sheets — Append/Update</b><small>Montar a aba “Fila de hoje”</small></li></ol></section>
        <div className="guide-actions"><button className="secondary" onClick={exportCsv}>↓ Exportar dados em CSV</button><button className="primary" onClick={()=>setView("Fila")}>Começar pela fila</button></div>
      </div>}
    </section>

    {selected && <div className="modal-bg" onMouseDown={()=>setSelected(null)}><div className="modal" onMouseDown={e=>e.stopPropagation()}><button className="close" onClick={()=>setSelected(null)}>×</button><span className="modal-icon">✆</span><h2>Mensagem para {selected.name.split(" ")[0]}</h2><p>Revise o texto. O envio só acontece depois que você confirmar no WhatsApp.</p><label>MODELO DE MENSAGEM<select onChange={e=>setDraft(message(selected,templates[Number(e.target.value)]))}>{templates.map((_,i)=><option value={i} key={i}>Modelo {i+1}</option>)}</select></label><label>MENSAGEM<textarea value={draft} onChange={e=>setDraft(e.target.value)} rows={6}/><small>{draft.length} caracteres</small></label><div className="modal-actions"><button className="secondary" onClick={()=>setSelected(null)}>Cancelar</button><button className="send" onClick={sendWhatsApp}>✆ Abrir no WhatsApp</button></div><em>Nenhuma mensagem é enviada automaticamente.</em></div></div>}
    {showAdd && <AddModal onClose={()=>setShowAdd(false)} onAdd={c=>{setCustomers(x=>[...x,{...c,id:Date.now(),status:"Pendente"}]);setShowAdd(false)}}/>}
  </main>;
}

function AddModal({onClose,onAdd}:{onClose:()=>void;onAdd:(c:Omit<Customer,"id"|"status">)=>void}) {
  const [form,setForm]=useState({name:"",phone:"",pet:"",kind:"Cachorro" as "Cachorro"|"Gato",product:"",lastPurchase:new Date().toISOString().slice(0,10),cycle:30});
  return <div className="modal-bg"><form className="modal compact" onSubmit={e=>{e.preventDefault();onAdd(form)}}><button type="button" className="close" onClick={onClose}>×</button><h2>Novo cliente</h2><p>Cadastre a última compra para calcular a próxima oportunidade.</p><div className="grid">{[["Nome do cliente","name","text"],["WhatsApp","phone","tel"],["Nome do pet","pet","text"],["Produto ou serviço","product","text"],["Data da compra","lastPurchase","date"],["Ciclo em dias","cycle","number"]].map(([label,key,type])=><label key={key}>{label}<input required type={type} value={String(form[key as keyof typeof form])} onChange={e=>setForm({...form,[key]:type==="number"?Number(e.target.value):e.target.value})}/></label>)}<label>Animal<select value={form.kind} onChange={e=>setForm({...form,kind:e.target.value as "Cachorro"|"Gato"})}><option>Cachorro</option><option>Gato</option></select></label></div><div className="modal-actions"><button type="button" className="secondary" onClick={onClose}>Cancelar</button><button className="primary">Salvar cliente</button></div></form></div>
}
