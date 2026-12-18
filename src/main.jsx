import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { stats, services, support, rates, team, cases, clients, faq } from "./data";
import { ContactDialog, ContactForm, useContact, useDialogRoute } from "./contact";
import "./style.css";
function Header() {
  const [mobile, setMobile] = useState(false);
  const [submenu, setSubmenu] = useState(false);
  const header = useRef(null);
  const menuButton = useRef(null);
  const adminButton = useRef(null);

  useEffect(() => {
    function onOutsideClick(event) {
      if (!header.current.contains(event.target)) close();
    }
    const desktop = matchMedia("(min-width: 900px)");
    desktop.addEventListener("change", close);
    document.addEventListener("pointerdown", onOutsideClick);
    return () => {
      desktop.removeEventListener("change", close);
      document.removeEventListener("pointerdown", onOutsideClick);
    };
  }, []);

  function close() {
    setMobile(false);
    setSubmenu(false);
  }
  return <header ref={header} className="wrap" onKeyDown={e => {
    if (e.key !== "Escape") return;
    if (submenu) {
      setSubmenu(false);
      adminButton.current.focus();
    } else if (mobile) {
      close();
      menuButton.current.focus();
    }
  }}>
    <a className="brand" href="#top" onClick={close}><img src="./img/drupal-coder.svg" alt="Drupal-coder"/></a>
    <button ref={menuButton} className="burger" aria-controls="menu" aria-expanded={mobile} onClick={() => { setMobile(!mobile); setSubmenu(false); }}>Меню ☰</button>
    <nav id="menu" className={mobile ? "open" : ""} aria-label="Основное меню">
      <a href="#services" onClick={close}>Поддержка Drupal</a>
      <div className="dropdown" onPointerEnter={e => { if (e.pointerType === "mouse" && innerWidth >= 900) setSubmenu(true); }}
        onPointerLeave={() => { if (innerWidth >= 900) setSubmenu(false); }}
        onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setSubmenu(false); }}>
        <button ref={adminButton} aria-controls="admin-menu" aria-expanded={submenu} onClick={() => setSubmenu(!submenu)}>Администрирование ⌄</button>
        <div id="admin-menu" className={submenu ? "submenu open" : "submenu"}>
          {["Миграция", "Аудит безопасности", "Оптимизация скорости"].map((label, i) =>
            <a key={label} href={"#service-" + [5,4,6][i]} onClick={close}>{label}</a>)}
        </div>
      </div>
      {[["service-7","Продвижение"], ["team","О нас"], ["cases","Проекты"], ["contacts","Контакты"]].map(([id,label]) =>
        <a key={id} href={"#" + id} onClick={close}>{label}</a>)}
    </nav>
  </header>;
}

function Hero() {
  return <div className="cover" id="top">
    <video src="./img/video.mp4" autoPlay muted loop playsInline aria-hidden="true"/>
    <Header/>
    <div className="wrap hero">
      <div><h1>Поддержка<br/>сайтов на Drupal</h1>
        <p>Сопровождение сайтов на CMS Drupal разных версий и сложности.</p>
        <a className="button" href="#rates">Тарифы</a>
      </div>
      <div className="stats">{stats.map(([value,label]) => <div key={value}><strong>{value}{value === "№ 1" && <img className="cup" src="./img/cup.png" alt=""/>}</strong>{label}</div>)}</div>
    </div>
  </div>;
}

function Clients() {
  const [page, setPage] = useState(0);
  return <section className="wrap"><h2>С нами работают</h2>
    <div className="clients" aria-live="polite">{clients.slice(page * 4, page * 4 + 4).map(([name, file]) => <div key={file}><img src={"./img/" + file} alt={name} loading="lazy"/></div>)}</div>
    <div className="controls"><button aria-label="Предыдущие клиенты" onClick={() => setPage(1 - page)}>‹</button>
      {page + 1} / 2 <button aria-label="Следующие клиенты" onClick={() => setPage(1 - page)}>›</button></div>
  </section>;
}

function App() {
  const form = useContact();
  const dialog = useDialogRoute();
  return <><Hero/><main>
    <section className="wrap" id="services"><h2 className="left">13 лет совершенствуем<br/>компетенции в Drupal</h2>
      <p>Разработка модулей, расширение функций сайтов и обновление дизайна.</p>
      <div className="services">{services.map((label, i) => <article id={"service-" + i} key={label}><img className="icon" src={"./img/competency-" + (i + 1) + ".svg"} alt=""/><p>{label}</p></article>)}</div>
    </section>
    <section className="wrap" id="support"><h2>Поддержка<br/>от Drupal-coder</h2>
      <div className="cards">{support.map(([title,body], i) => <article key={title} style={{backgroundImage: "url(./img/support" + (i + 1) + ".svg)"}}><small>{String(i + 1).padStart(2, "0")}.</small><h3>{title}</h3><p>{body}</p></article>)}</div>
    </section>
    <section className="dark"><div className="wrap expertise"><img className="laptop" src="./img/laptop.png" alt="" loading="lazy"/><div><h2>Экспертиза в Drupal,<br/>опыт 14 лет</h2><ul><li>Контроль версий и резервные копии</li><li>Тестирование изменений</li><li>Разработка модулей Drupal</li><li>Поддержка Drupal 5, 6, 7 и 8</li></ul></div></div></section>
    <section className="wrap" id="rates"><h2>Тарифы</h2>
      <div className="rates">{rates.map(([title,items]) => <article key={title}><h3>{title}</h3><ul>{items.map(item => <li key={item}>{item}</li>)}</ul>
        <button className="button" onClick={dialog.show}>Свяжитесь с нами</button></article>)}</div>
    </section>
    <section className="wrap"><h2 className="left">Примеры задач</h2><div className="three">
      {[["от 1 ч","Настройка события Google Analytics в интернет-магазине"],["от 20 ч","Разработка мобильной версии сайта"],["от 8 ч","Интеграция модуля оплаты"]].map(([time,task], i) => <article key={task}><img className="icon" src={"./img/competency-" + (20 + i) + ".svg"} alt=""/><h3>{time}</h3><p>{task}</p></article>)}
    </div></section>
    <section className="wrap" id="team"><h2>Команда</h2><div className="three">{team.map(([name,role,file]) => <article key={name}><img className="portrait" src={"./img/" + file} alt="" loading="lazy"/><h3>{name}</h3><p>{role}</p></article>)}</div></section>
    <section className="wrap" id="cases"><h2>Последние кейсы</h2><div className="cases">{cases.map(([date,title]) => <article key={title}><h3>{title}</h3>{date && <small>{date}</small>}</article>)}</div></section>
    <section className="wrap"><h2>Отзывы</h2><div className="review"><img className="review-logo" src="./img/logo_0.png" alt="Си Эль парфюм" loading="lazy"/><p>В отзыве о работе над cielparfum.com отмечены исправление поиска и меню, обновление дизайна и помощь с новыми функциями сайта.</p><small>По отзыву Натальи Сушковой, руководителя отдела веб-проектов</small></div></section>
    <Clients/>
    <section className="wrap faq"><h2>FAQ</h2>{faq.map(([q,a],i) => <details key={q} open={i === 0}><summary>{q}</summary><p>{a}</p></details>)}</section>
  </main>
  <footer id="contacts"><div className="wrap contact"><div><h2>Оставить заявку на поддержку сайта</h2><p>Срочно нужна поддержка сайта? Опишите задачу и укажите, как с вами связаться</p></div><ContactForm form={form}/></div><div className="wrap note">Учебная вёрстка по макету Drupal-coder</div></footer>
  <ContactDialog route={dialog} form={form}/></>;
}

createRoot(document.getElementById("root")).render(<App/>);

