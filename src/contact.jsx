import React, {useEffect,useRef,useState} from "react";

const empty = {name:"",email:"",phone:"",message:"",consent:false};
const draftKey = "relief.contact.v1";
function readDraft() {
  try {
    const saved = JSON.parse(localStorage.getItem(draftKey)) || {};
    return Object.fromEntries(Object.entries(empty).map(([key,value]) =>
      [key,typeof saved[key] === typeof value ? saved[key] : value]));
  } catch { return {...empty}; }
}
export function useContact() {
  const [values,setValues] = useState(readDraft);
  const [status,setStatus] = useState("idle");
  const sending = useRef(false);
  useEffect(() => {
    try { localStorage.setItem(draftKey,JSON.stringify(values)); } catch { /* Storage may be unavailable. */ }
  },[values]);
  function change(key,value) {
    setValues(previous => ({...previous,[key]:value}));
    if (!sending.current) setStatus("idle");
  }
  async function submit(event) {
    event.preventDefault();
    if (sending.current) return;
    sending.current = true;
    setStatus("sending");
    try {
      const url = import.meta.env.VITE_FORM_ENDPOINT || "https://formcarry.com/s/FJ_8HEpSg3U";
      const response = await fetch(url,{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(values),signal:AbortSignal.timeout(20000)});
      if (!response.ok) throw new Error("Request failed");
      const result = await response.json();
      if (result.status !== "success" && result.code !== 200) throw new Error("Submission rejected");
      setValues({...empty});
      setStatus("success");
    } catch { setStatus("error"); }
    finally { sending.current = false; }
  }
  return {values,status,change,submit};
}
export function ContactForm({form}) {
  const {values,status,change,submit} = form;
  return <form onSubmit={submit}>
    <fieldset disabled={status === "sending"}>
      <label>Ваше имя<input name="name" autoComplete="name" placeholder="Имя" required maxLength="100" value={values.name} onChange={e=>change("name",e.target.value)}/></label>
      <div className="pair"><label>Почта<input name="email" type="email" autoComplete="email" placeholder="mail@example.ru" required value={values.email} onChange={e=>change("email",e.target.value)}/></label>
      <label>Телефон <small>(необязательно)</small><input name="phone" type="tel" autoComplete="tel" placeholder="+7" value={values.phone} onChange={e=>change("phone",e.target.value)}/></label></div>
      <label>Задача<textarea name="message" required maxLength="5000" rows="3" placeholder="Чем мы можем помочь?" value={values.message} onChange={e=>change("message",e.target.value)}/></label>
      <label className="check"><input name="consent" type="checkbox" required checked={values.consent} onChange={e=>change("consent",e.target.checked)}/>Согласен на обработку введённых данных для ответа на заявку.</label>
      <button className="button" type="submit">{status==="sending" && <i className="spin"/>}{status === "sending" ? "Отправляем…" : "Отправить заявку"}</button>
    </fieldset>
    <div role="status">{status==="success" && "Заявка отправлена. Спасибо за обращение!"}{status==="error" && "Не удалось отправить заявку. Проверьте соединение и попробуйте ещё раз."}</div>
  </form>;
}
function requested() { return new URLSearchParams(location.search).get("contact")==="1"; }
export function useDialogRoute() {
  const [open,setOpen] = useState(requested);
  useEffect(()=>{
    const sync=()=>setOpen(requested());
    window.addEventListener("popstate",sync);
    return ()=>window.removeEventListener("popstate",sync);
  },[]);
  function show() {
    if(requested()) return;
    const url=new URL(location.href);
    url.searchParams.set("contact","1");
    history.pushState({...history.state,reliefContact:true},"",url);
    setOpen(true);
  }
  function hide() {
    if(!requested()) return;
    if(history.state?.reliefContact) history.back();
    else {
      const url=new URL(location.href);
      url.searchParams.delete("contact");
      history.replaceState(history.state,"",url);
      setOpen(false);
    }
  }
  return {open,show,hide};
}
export function ContactDialog({route,form}) {
  const ref=useRef(null);
  const progress=useRef(0);
  useEffect(()=>{
    const dialog=ref.current;
    if(!route.open && !dialog.open) return;
    if(route.open && !dialog.open) dialog.showModal();
    document.body.classList.add("locked");
    const start=performance.now(), from=progress.current, to=Number(route.open);
    const duration=matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 220;
    let frame;
    function draw(time) {
      const fraction=duration ? Math.min(1,(time-start)/duration) : 1;
      progress.current=from+(to-from)*(1-(1-fraction)**3);
      dialog.style.opacity=String(progress.current);
      dialog.style.transform="translateY("+((1-progress.current)*18)+"px)";
      if(fraction<1) frame=requestAnimationFrame(draw);
      else if(!to) {dialog.close();document.body.classList.remove("locked");}
    }
    frame=requestAnimationFrame(draw);
    return ()=>{cancelAnimationFrame(frame); document.body.classList.remove("locked");};
  },[route.open]);
  return <dialog ref={ref} aria-labelledby="dialog-title" onCancel={e=>{e.preventDefault();route.hide();}} onClick={e=>{if(e.target===ref.current){const r=ref.current.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) route.hide();}}}>
    <button className="close" type="button" aria-label="Закрыть форму" onClick={route.hide}>×</button>
    <h2 id="dialog-title">Заявка на поддержку</h2><ContactForm form={form}/>
  </dialog>;
}

