import React,{useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {years,skills,principles,type Lang,type Copy} from './data';
import {Atlas,atlasDetail,atlasNodes} from './Atlas';
import './style.css';
import CookieConsent from './components/CookieConsent';
import { trackGoal } from './analytics';

const drive='https://drive.google.com/drive/folders/1TxH3iERDYGSgCqJCoWEayKAO2nfzQPRz?usp=sharing';
const navigation:[string,Copy][]=[['about',['Обо мне','About']],['atlas',['Карта связей','Connections']],['work',['Проекты','Projects']],['skills',['Компетенции','Skills']],['contact',['Контакты','Contact']]];
const levels:Copy[]=[['Самостоятельно','Independent'],['С ревью','With review'],['Осваиваю','Learning']];
function App(){
 const [lang,setLang]=useState<Lang>('ru');const [active,setActive]=useState('about');const [menu,setMenu]=useState(false);const [selected,setSelected]=useState('me');const [year,setYear]=useState(3);const [project,setProject]=useState<number|null>(0);const [skill,setSkill]=useState(0);const [principle,setPrinciple]=useState(0);
 const l=lang==='ru'?0:1;const tr=(a:Copy)=>a[l];const detail=atlasDetail(selected);
 useEffect(()=>{document.documentElement.lang=lang;document.title=tr(['SUDEENEESS — Валерия Плескова','SUDEENEESS — Valeria Pleskova'])},[lang]);
 useEffect(()=>{const scroll=()=>{let a='about';for(const [id] of navigation)if(document.getElementById(id)!.getBoundingClientRect().top<=innerHeight*.32)a=id;setActive(a)};scroll();window.addEventListener('scroll',scroll,{passive:true});return()=>window.removeEventListener('scroll',scroll)},[]);
 const chooseYear=(i:number)=>{setYear(i);setProject(0)};
 const contacts=[{name:'Email',value:'sudeeneessjob@yandex.ru',href:'mailto:sudeeneessjob@yandex.ru'},{name:'Telegram',value:'@Sudeeneess',href:'https://t.me/Sudeeneess'},{name:'GitHub',value:'Sudeeneess',href:'https://github.com/Sudeeneess'},{name:'Google Drive',value:tr(['Проекты и документация','Projects and documentation']),href:drive}];
 return <>
 <a className="skip" href="#about">{tr(['К содержанию','Skip to content'])}</a>
 <header className="header"><div className="header-inner"><a href="#about" className="wordmark">SUDEENEESS<span>.</span></a><nav className={menu?'open':''} aria-label={tr(['Навигация','Navigation'])}>{navigation.map(([id,label])=><a href={'#'+id} key={id} className={active===id?'active':''} aria-current={active===id?'location':undefined} onClick={()=>setMenu(false)}>{tr(label)}</a>)}</nav><div className="lang"><button onClick={()=>{
  if(lang!=='ru'){
    trackGoal('language_switch',{language:'ru'});
    setLang('ru');
  }
}} aria-pressed={l===0}>RU</button><button onClick={()=>{
  if(lang!=='en'){
    trackGoal('language_switch',{language:'en'});
    setLang('en');
  }
}}aria-pressed={l===1}>EN</button></div><button className="menu" aria-label={tr(['Меню','Menu'])} aria-expanded={menu} onClick={()=>setMenu(!menu)}>{menu?'×':'☰'}</button></div></header>
 <main>
 <section className="hero wrap" id="about">
  <div className="hero-top"><span className="available"><i/>{tr(['Открыта к работе','Open to work'])}</span><span>{tr(['Новый Уренгой, Россия','Novy Urengoy, Russia'])}</span></div>
  <div className="hero-grid">
   <div className="hero-text"><h1>{tr(['Валерия','Valeria'])}<br/>{tr(['Плескова','Pleskova'])}</h1><p className="hero-lead">{tr(['Мне интересно, как устроены системы — и как сделать их лучше.','I’m interested in how systems work — and how to make them better.'])}</p><p className="hero-desc">{tr(['Изучаю системный анализ, исследую продукты, проектирую решения и проверяю идеи на практике. Сейчас завершаю обучение и развиваю WORKSPACE — проект личного цифрового пространства.','I study systems analysis, research products, design solutions and test ideas in practice. I’m finishing my studies and developing WORKSPACE, a personal digital environment.'])}</p><div className="hero-actions"><a className="primary" href="#work">{tr(['Смотреть проекты','Explore projects'])}<span>↘</span></a><a className="text-link" href="#contact">{tr(['Связаться','Get in touch'])} ↗</a></div></div>
   <div className="hero-image"><img src={import.meta.env.BASE_URL+'portrait.webp'} alt={tr(['Портрет Валерии Плесковой','Portrait of Valeria Pleskova'])}/></div>
  </div>

 </section>
 <section className="atlas-section" id="atlas"><div className="wrap">
  <div className="section-heading atlas-heading"><h2>{tr(['Всё связано','Everything connects'])}</h2><p>{tr(['Проекты и компетенции не существуют отдельно друг от друга. Выбери узел, чтобы увидеть его связи.','Projects and skills don’t exist in isolation. Select a node to explore its connections.'])}</p></div>
  <div className="atlas-layout"><Atlas lang={lang} selected={selected} onSelect={setSelected}/><aside className="atlas-detail" aria-live="polite">

    <h3>{tr(detail.node.name)}</h3>
    <p>{detail.skill?tr(detail.skill.description):detail.project?tr(detail.project.description):tr(['Мой профессиональный профиль складывается из опыта, исследований, продуктов и технологий. Эта карта показывает тематические связи между выбранными проектами и группами компетенций.','My professional profile brings together experience, research, products and technology. This map shows thematic connections between selected projects and skill groups.'])}</p>
    <div className="related-label">{tr(['Связанные направления','Connected areas'])}</div><div className="related">{detail.related.map(n=><button key={n.id} onClick={()=>setSelected(n.id)}>{tr(n.name)} <span>↗</span></button>)}</div>
    {detail.skill&&<a href="#skills" className="atlas-link" onClick={()=>setSkill(detail.node.index)}>{tr(['Смотреть компетенции','View capabilities'])} ↘</a>}
    {detail.project&&<a href="#work" className="atlas-link" onClick={()=>{const y=years.findIndex(v=>v.projects.includes(detail.project!));setYear(y);setProject(years[y].projects.indexOf(detail.project!))}}>{tr(['Открыть в архиве','Open in archive'])} ↘</a>}
  </aside></div>

  <div className="atlas-mobile-select"><label htmlFor="atlas-select">{tr(['Выбрать узел','Select a node'])}</label><select id="atlas-select" value={selected} onChange={e=>setSelected(e.target.value)}>{atlasNodes.map(n=><option key={n.id} value={n.id}>{tr(n.name)}</option>)}</select></div>
 </div></section>
 <section id="work" className="wrap work section">
  <div className="section-heading"><h2>{tr(['Архив проектов','Project archive'])}</h2><a href={drive} className="text-link" target="_blank" rel="noopener noreferrer">{tr(['Материалы и документация','Materials and documentation'])} ↗</a></div>
  <article className="featured"><div className="featured-copy"><div className="feature-status"><i/>{tr(['В работе · исследование и проектирование','In progress · research and design'])}</div><h3>WORKSPACE</h3><p>{tr(['Единое личное цифровое пространство: вместо переключения между инструментами — контекст проектов, актуальные задачи и связанная информация.','A unified personal digital environment: replace context switching between tools with project context, current tasks and connected information.'])}</p><a href="#archive-list" className="text-link" onClick={()=>chooseYear(3)}>{tr(['Подробнее о проекте','More about the project'])} ↘</a></div><div className="feature-diagram"><div className="flow-in"><span>{tr(['Документы','Documents'])}</span><span>{tr(['Задачи','Tasks'])}</span><span>{tr(['Календарь','Calendar'])}</span></div><div className="flow-line"><i/><i/><i/></div><div className="flow-hub"><span>WORKSPACE</span><small>{tr(['Контекст проекта','Project context'])}</small></div><div className="flow-out"><span>{tr(['Сводка','Overview'])}</span><span>{tr(['Динамический план','Dynamic plan'])}</span></div></div></article>
  <div className="archive" id="archive-list"><div className="year-list" role="group" aria-label={tr(['Период','Period'])}>{years.map((y,i)=><button key={y.year} className={year===i?'chosen':''} aria-pressed={year===i} onClick={()=>chooseYear(i)}>{y.year}<span>{year===i?'→':'↗'}</span></button>)}</div><div className="archive-body"><p className="archive-summary">{tr(years[year].summary)}</p>{years[year].projects.map((p,i)=><article key={p.name[1]} className={'project '+(project===i?'expanded':'')}><button className="project-title" aria-expanded={project===i} onClick={()=>{
  if(project!==i){
    trackGoal('project_open',{
      project:p.name[1]
    });
  }
  setProject(project===i?null:i);
}}><span><strong>{tr(p.name)}</strong><small>{tr(p.status)}</small></span><span className="plus">{project===i?'−':'+'}</span></button>{project===i&&<div className="project-content"><p>{tr(p.description)}</p><ul>{p.tags.map(t=><li key={t[1]}>{tr(t)}</li>)}</ul>{p.link&&<a href={p.link} target="_blank" rel="noopener noreferrer" onClick={()=>trackGoal('github_click')} className="text-link">GitHub ↗</a>}</div>}</article>)}</div></div>
 </section>
 <section id="skills" className="wrap section competence"><div className="section-heading"><h2>{tr(['Что я умею','What I can do'])}</h2></div><div className="competence-layout"><div className="skill-tabs" role="group" aria-label={tr(['Категории навыков','Skill categories'])}>{skills.map((s,i)=><button key={s.name[1]} aria-pressed={skill===i} className={skill===i?'chosen':''} onClick={()=>setSkill(i)}>{tr(s.name)}<span>↗</span></button>)}</div><div className="skill-panel" aria-live="polite"><h3>{tr(skills[skill].name)}</h3><p>{tr(skills[skill].description)}</p><ul>{skills[skill].items.map(([ru,en,level])=><li key={ru}><span>{l===0?ru:en}</span><span className={'level level-'+level}>{tr(levels[level])}</span></li>)}</ul><p className="skill-note">{tr(['С ревью — выполняю задачу, но мне нужна экспертная проверка.','With review — I can do the task, with expert validation.'])}</p></div></div></section>
 <section className="thinking section"><div className="wrap"><div className="section-heading"><h2>{tr(['Как я думаю','How I think'])}</h2><p>{tr(['Мои принципы работы с задачами, людьми и решениями.','My principles for tasks, people and decisions.'])}</p></div><div className="thinking-layout"><div className="principle-list">{principles.map((p,i)=><button key={i} aria-pressed={principle===i} className={principle===i?'chosen':''} onClick={()=>setPrinciple(i)}>{tr(p.name)}<span>↗</span></button>)}</div><div className="principle-content" aria-live="polite"><h3>{tr(principles[principle].short)}</h3><p>{tr(principles[principle].detail)}</p></div></div></div></section>
 <section className="wrap section now" id="now"><div className="section-heading"><h2>{tr(['Что дальше','What’s next'])}</h2><p>{tr(['Завершаю обучение по программированию, изучаю системный анализ и развиваю WORKSPACE.','I’m finishing programming studies, learning systems analysis and developing WORKSPACE.'])}</p></div><div className="now-grid"><div><h3>{tr(['Работа','Work'])}</h3><p>{tr(['Готова начать работу сейчас. Интересны продуктовая деятельность, системный и бизнес-анализ, внедрение ИИ, автоматизация и цифровизация.','Available to start now. Interested in product work, systems and business analysis, AI implementation, automation and digital transformation.'])}</p><p>{tr(['Новый Уренгой · офис, гибрид или удалённо. Рассматриваю другие города при предоставлении жилья или компенсации аренды.','Novy Urengoy · office, hybrid or remote. Other cities are an option with housing or rent compensation.'])}</p></div><div><h3>{tr(['Развитие','Growth'])}</h3><p>{tr(['Хочу развиваться на пересечении технологий, аналитики и продуктов, постепенно переходя к более сложным задачам. В долгосрочной перспективе мне интересно создавать среду, где люди могут реализовывать собственные идеи.','I want to grow at the intersection of technology, analytics and products, taking on increasingly complex challenges. Long-term, I’m interested in creating an environment where people can realise their own ideas.'])}</p></div></div></section>
 <footer id="contact"><div className="wrap"><div className="contact-head"><h2>{tr(['Связаться со мной','Get in touch'])}</h2><p>{tr(['Открыта к работе, профессиональному общению и совместным проектам.','Open to work, professional conversations and collaborative projects.'])}</p></div><a
  className="primary"
  href={import.meta.env.BASE_URL + 'Valeria_Pleskova_Resume.pdf'}
  download="Valeria_Pleskova_Resume.pdf"
  onClick={() => trackGoal('resume_download')}
>
  {tr(['Скачать резюме (PDF)', 'Download CV (PDF)'])}
  <span>↓</span>
</a><div className="contact-list">{contacts.map(c=><a key={c.name} href={c.href}
  onClick={()=>{
    if(c.name==='Telegram') trackGoal('telegram_click');
    if(c.name==='GitHub') trackGoal('github_click');
  }}target={c.name==='Email'?undefined:'_blank'} rel={c.name==='Email'?undefined:'noopener noreferrer'}><span>{c.name==='Email'?tr(['Почта','Email']):c.name}</span><strong>{c.value}</strong><span>↗</span></a>)}</div><div className="footer-bottom"><strong>SUDEENEESS<span>.</span></strong><span>© 2026 {tr(['Валерия Плескова','Valeria Pleskova'])}</span><a href={import.meta.env.BASE_URL+(lang==='ru'?'privacy.html':'privacy-en.html')}>{tr(['Конфиденциальность','Privacy'])}</a><a href="#about">{tr(['Наверх','Back to top'])} ↑</a></div></div></footer>
</main>
<CookieConsent lang={lang} />
</>
}
createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>);
