'use client';

import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import catalogue from '../lib/catalogue.json';
import selections from '../lib/selections.json';
import weeklyHits from '../lib/weekly-hits.json';
import { buildIndex, codes, search, suggest, selectGroup, songKey } from '../lib/search.mjs';
import { Icon, Microphone } from './Icons';
import { artistImage } from '../lib/artists.mjs';
import { favoriteKey, restoreFavorites } from '../lib/favorites.mjs';
import { songUrl } from '../lib/song-links.mjs';
import { PAGE_PARTNERS } from '../lib/promo.mjs';
import { scheduleNoResults, scheduleSuccessfulSearch, trackCodeCopied, trackSongCodeView, trackEvent } from '../lib/analytics.mjs';

const index = buildIndex(catalogue);
const groups = { hit: selectGroup(catalogue,weeklyHits.hit.length?weeklyHits.hit:selections.hit) };

function Artwork({ song, detailed=false }) {
  const artist = artistImage(song.artist);
  const [failed,setFailed] = useState(false);
  useEffect(()=>setFailed(false),[artist?.src]);
  return <span className={`${detailed?'detail-art':'artist-avatar'}${artist&&!failed?' real-artist-photo':''}`} aria-hidden="true">{artist&&!failed?<img className="artist-image" src={artist.src} alt="" loading={detailed?'eager':'lazy'} onError={()=>setFailed(true)}/>: '♫'}</span>;
}
function PhotoCredit({ song }) {
  const artist = artistImage(song.artist);
  if (!artist || artist.providedByUser) return null;
  return <p className="photo-credit">Зураг: <a href={artist.source} target="_blank" rel="noreferrer">{artist.author}</a> · {artist.licenseUrl?<a href={artist.licenseUrl} target="_blank" rel="noreferrer">{artist.license}</a>:artist.license}</p>;
}
function Banner({ detailed=false }) {
  const ref=useRef(null);
  const placement=detailed?'song_detail':'home';
  const partner=PAGE_PARTNERS[placement];
  const tracking=partner?{banner_id:partner.id,banner_placement:placement,banner_kind:'partner'}:{banner_id:detailed?'house-favorites':'house-advertise',banner_placement:placement,banner_kind:'house'};
  useEffect(()=>{
    const element=ref.current;
    if(!element||!('IntersectionObserver' in window))return;
    let timer, sent=false;
    const cancel=()=>{clearTimeout(timer);timer=null;};
    let visible=false;
    const start=()=>{
      cancel();
      if(visible&&!sent&&document.visibilityState==='visible')timer=setTimeout(()=>{
        if(!visible||document.visibilityState!=='visible')return;
        sent=true;trackEvent('banner_impression',tracking);
      },1000);
    };
    const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting&&entries[0].intersectionRatio>=0.5;start();},{threshold:[0,0.5]});
    observer.observe(element);document.addEventListener('visibilitychange',start);
    return ()=>{cancel();observer.disconnect();document.removeEventListener('visibilitychange',start);};
  },[detailed]);
  const onClick=()=>trackEvent('banner_click',tracking);
  if(partner) return <aside ref={ref} className={`partner-banner partner-banner-${placement}`} aria-label="Сурталчилгаа">
    <img src={partner.image} width={partner.width} height={partner.height} alt={partner.alt} loading={detailed?'eager':'lazy'}/>
    {partner.links.map(({target,href,external,label,hotspot})=><a key={target} className="partner-hotspot" href={href} aria-label={label}
      {...(external?{target:'_blank',rel:'noopener noreferrer'}:{})}
      style={{left:`${hotspot.left}%`,top:`${hotspot.top}%`,width:`${hotspot.width}%`,height:`${hotspot.height}%`}}
      onClick={()=>trackEvent('banner_click',{...tracking,banner_target:target})}/>)}
  </aside>;
  return <aside ref={ref} className={`house-banner${detailed?' house-banner-favorites':''}`} aria-label={detailed?'Хадгалсан дуунуудын тухай':'Сурталчилгаа байршуулах'}>
    <span className="house-banner-label">{detailed?'ДУРТАЙ ДУУНУУД':'ХАМТРАН АЖИЛЛАХ'}</span>
    <h2>{detailed?'Дуртай дуугаа хадгалаарай':'Танай брэнд энд байрших боломжтой'}</h2>
    <p>{detailed?'Зүрхэн дээр дараад дараагийн удаа хурдан олоорой.':'Караоке хэрэглэгчдэд сурталчилгаагаа хүргээрэй.'}</p>
    {detailed?<Link className="house-banner-link" href="/favorites" onClick={onClick}>Хадгалсан дуунууд <Icon name="arrow-right"/></Link>:<a className="house-banner-link" href="tel:99551199" onClick={onClick}>Холбоо барих <Icon name="arrow-right"/></a>}
  </aside>;
}
function Codes({ song, copy, detailed=false }) {
  return <div className="code-grid">{['code2','code1'].map((field,i)=><div className={`code-box${field==='code2'?' ky':''}`} key={field}><span className="code-label">Код {i+1}</span>{codes(song,field).length?codes(song,field).map(code=><button className="copy-button" type="button" key={code} aria-label={`Код ${i+1} ${code} хуулах`} onClick={()=>copy(String(code), song, field)}><span className="code-value">{code}</span></button>):<span className="missing-code">Байхгүй</span>}</div>)}</div>;
}
function SongCard({ song, rank, saved, toggle, open, copy }) {
  function openFromCard(event) {
    if (event.target.closest('button, a')) return;
    open(song);
  }
  return <article className="song-card" onClick={openFromCard}>{rank&&<span className="home-rank">{rank}</span>}<div className="song-heading"><Artwork song={song}/><div className="song-info"><h3><a className="song-title" href={songUrl(song)} onClick={event=>{if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;event.preventDefault();open(song);}} aria-label={`${song.title}, ${song.artist} — дэлгэрэнгүй харах`}>{song.title}</a></h3><p className="song-artist" aria-label={`Дуучин: ${song.artist}`}>{song.artist}</p></div></div>{!rank&&<button className="view-code-button" type="button" onClick={()=>open(song)} aria-label={`${song.title} — код харах`}>Код харах <Icon name="arrow"/></button>}<button className="favorite-button" aria-pressed={saved} aria-label={saved?'Дуртай дуунаас хасах':'Дуртай дуунд хадгалах'} onClick={()=>toggle(song)}><Icon name="heart"/></button></article>;
}

export default function KaraokeApp({ group=null, initialSong=null }) {
  const router=useRouter();
  const viewHistory=useRef(false);
  const [query,setQuery]=useState('');
  // Typing stays responsive; results follow at lower priority on slow phones.
  const searchQuery=useDeferredValue(query);
  const [allSongs,setAllSongs]=useState(false);
  useEffect(()=>{const term=new URLSearchParams(window.location.search).get('q');if(term)setQuery(term);},[]);
  const [limit,setLimit]=useState(40);
  const [favorites,setFavorites]=useState([]);
  const [selected,setSelected]=useState(initialSong);
  const trackedDetail=useRef(null);
  const detailOrigin=useRef('/');
  const [toast,setToast]=useState('');
  const [toastId,setToastId]=useState(0);
  const dialog=useRef(null), menu=useRef(null), input=useRef(null), toastTimer=useRef(null);
  const home=!group&&!searchQuery.trim();
  const results=useMemo(()=>{
    const source=!allSongs&&group==='favorites'?catalogue.filter(song=>favorites.includes(favoriteKey(song))):group&&!allSongs?groups[group]:home?groups.hit:catalogue;
    return search(source,index,searchQuery);
  },[group,home,searchQuery,favorites,allSongs]);
  const suggestions=useMemo(()=>{
    if(results.length||!searchQuery.trim())return [];
    const source=!allSongs&&group==='favorites'?catalogue.filter(song=>favorites.includes(favoriteKey(song))):group&&!allSongs?groups[group]:catalogue;
    return suggest(source,index,searchQuery);
  },[results.length,searchQuery,group,favorites,allSongs]);
  const visible=home?4:limit;

  useEffect(()=>{
    // A missing result in favorites or a curated list may still exist elsewhere.
    const count=results.length || (group && searchQuery.trim() ? search(catalogue,index,searchQuery).length : 0);
    const cancelMissing = scheduleNoResults(searchQuery,count,allSongs?'all':group||'all');
    const cancelSuccess = scheduleSuccessfulSearch(searchQuery,count,allSongs?'all':group||'all');
    return () => { cancelMissing(); cancelSuccess(); };
  },[searchQuery,results.length,group,allSongs]);

  useEffect(()=>{
    let keyboardVisible=false;
    let keyboardClosedAt=0;
    const viewport=window.visualViewport;
    function trackKeyboard() {
      const visible=document.activeElement===input.current && !!viewport && window.innerHeight-viewport.height>120;
      if(keyboardVisible&&!visible)keyboardClosedAt=Date.now();
      keyboardVisible=visible;
    }
    viewport?.addEventListener('resize',trackKeyboard);
    function returnHome() {
      if (!viewHistory.current) return;
      const focused=document.activeElement===input.current;
      if(!dialog.current?.open && focused && (keyboardVisible || Date.now()-keyboardClosedAt<300 || (!viewport&&window.matchMedia('(pointer: coarse)').matches))) {
        input.current.blur();
        keyboardVisible=false;keyboardClosedAt=0;
        window.history.pushState({...window.history.state,karaokeView:true},'',window.location.href);
        return;
      }
      viewHistory.current=false;
      setSelected(null);
      if(dialog.current?.open)dialog.current.close();
      setQuery('');setLimit(40);
      input.current?.blur();
      if(group||window.location.pathname.startsWith('/songs/'))router.replace('/');
    }
    window.addEventListener('popstate',returnHome);
    return ()=>{window.removeEventListener('popstate',returnHome);viewport?.removeEventListener('resize',trackKeyboard);};
  },[group,router]);
  useEffect(()=>{
    if(!initialSong)return;
    const url=songUrl(initialSong);
    window.history.replaceState({...window.history.state},'','/');
    window.history.pushState({...window.history.state,karaokeView:true},'',url);
    viewHistory.current=true;
    if(dialog.current?.open)dialog.current.close();
    dialog.current?.showModal();
    setSelected(initialSong);
  },[initialSong]);
  useEffect(()=>{
    if(!selected){trackedDetail.current=null;return;}
    if(dialog.current?.open&&trackedDetail.current!==selected){
      trackedDetail.current=selected;
      trackSongCodeView(selected,query,allSongs?'all':group||'all');
    }
  },[selected,query,group,allSongs]);
  function rememberView() {
    if(viewHistory.current)return;
    window.history.pushState({...window.history.state,karaokeView:true},'',window.location.href);
    viewHistory.current=true;
  }

  useEffect(()=>{
    try { const saved=JSON.parse(localStorage.getItem('karaoke-favorites')||'[]'); setFavorites(restoreFavorites(saved,catalogue)); } catch {}
    const close=e=>{ if(menu.current&&!menu.current.contains(e.target))menu.current.open=false; };
    const escape=e=>{ if(e.key==='Escape'&&menu.current?.open){menu.current.open=false;menu.current.querySelector('summary').focus();} };
    document.addEventListener('click',close);document.addEventListener('keydown',escape);
    return ()=>{document.removeEventListener('click',close);document.removeEventListener('keydown',escape);clearTimeout(toastTimer.current);};
  },[]);
  function openDetail(song) {
    detailOrigin.current=window.location.pathname.startsWith('/songs/')?'/':window.location.pathname;
    rememberView();
    window.history.replaceState({...window.history.state},'',songUrl(song));
    setSelected(song);
    if (dialog.current && !dialog.current.open) dialog.current.showModal();
  }
  function closeDetail() {
    window.history.replaceState({...window.history.state},'',detailOrigin.current);
    setSelected(null);
    if (dialog.current?.open) dialog.current.close();
  }
  function toggle(song){
    const key=favoriteKey(song);
    const saved=favorites.includes(key);
    const next=saved?favorites.filter(value=>value!==key):[...favorites,key];
    setFavorites(next);
    try{localStorage.setItem('karaoke-favorites',JSON.stringify(next));}catch{}
    notify(saved?'Хадгалсан дуунаас хаслаа':'Дуртай дуунд хадгаллаа');
  }
  function notify(message){setToast(message);setToastId(id=>id+1);clearTimeout(toastTimer.current);toastTimer.current=setTimeout(()=>setToast(''),2600);}
  async function copy(code, song, field){
    try{
      if(navigator.clipboard&&window.isSecureContext)await navigator.clipboard.writeText(code);
      else{const focus=document.activeElement;const textarea=document.createElement('textarea');textarea.value=code;textarea.style.cssText='position:fixed;left:-9999px;top:0';(dialog.current.open?dialog.current:document.body).append(textarea);textarea.select();let ok;try{ok=document.execCommand('copy');}finally{textarea.remove();focus?.focus();}if(!ok)throw new Error('Clipboard unavailable');}
      notify(`${code} · Хуулагдсан`);
      trackCodeCopied(song, code, field);
    }catch{notify('Хуулж чадсангүй. Кодоо гараар оруулна уу.');}
  }
  function changeQuery(value){if(value.trim())rememberView();setQuery(value);setLimit(40);}
  function clear(){changeQuery('');input.current.focus();}

  return <div className={`karaoke-app${home?' home-view':' is-searching'}`} data-song-group={group||''}>
    <header className="site-header">
      {!home&&<Link className="header-back" href="/" onClick={()=>{changeQuery('' );}} aria-label="Нүүр хуудас"><Icon name="back"/></Link>}
      <Link className="nav-brand" href="/" onClick={()=>{changeQuery('' );}}><span className="brand-icon"><Microphone/></span><span><strong><span className="brand-gradient">KARAOKE</span> HUB</strong><small className="brand-tagline"><span>Дуугаа хай</span><Icon name="arrow-right"/><span>Кодоо ол</span><Icon name="arrow-right"/><span>Дуул</span></small></span></Link>
      <details className="site-menu" ref={menu}>
        <summary aria-label="Үндсэн цэс"><Icon name="menu"/></summary>
        <nav className="menu-panel" aria-label="Үндсэн цэс">
          {[
            { href:'/', label:'Нүүр хуудас', icon:<Icon name="home"/>, active:!group, tone:'home' },
            { href:'/hit-songs', label:'Хит дуунууд', icon:<Icon name="fire"/>, active:group==='hit', tone:'hit' },
            { href:'/favorites', label:'Дуртай дуунууд', icon:<Icon name="heart"/>, active:group==='favorites', tone:'new' },
          ].map(item=><Link key={item.href} href={item.href} aria-current={item.active?'page':undefined} onClick={()=>{menu.current.open=false;if(item.href==='/'){changeQuery('');}}}>
            <span className={`menu-icon menu-icon-${item.tone}`} aria-hidden="true">{item.icon}</span>
            <span>{item.label}</span><Icon name="arrow" className="menu-arrow"/>
          </Link>)}
        <button type="button" className="menu-install" onClick={()=>{menu.current.open=false;window.dispatchEvent(new Event('karaoke-install-open'));}}><span className="menu-icon menu-icon-new" aria-hidden="true">↓</span><span>Апп суулгах</span><Icon name="arrow" className="menu-arrow"/></button></nav>
      </details>
    </header>
    <main className="container">
      {home&&<section className="hero" aria-labelledby="pageTitle"><div className="hero-copy"><h1 id="pageTitle">Дуртай дуугаа<br/>хурдан олоорой <span className="title-mic" aria-hidden="true">🎤</span></h1></div></section>}
      {group!=='hit'&&<div className="search-area"><div className="search-box"><Icon name="search" className="search-icon"/><input ref={input} type="search" value={query} onChange={e=>changeQuery(e.target.value)} placeholder={allSongs?'Дуу эсвэл дуучны нэрээр хайна уу…':group==='favorites'?'Хадгалсан дуу хайх…':group==='hit'?'Хит дуу хайх…':'Дуу эсвэл дуучны нэрээр хайна уу…'} aria-label="Дуу, дуучин эсвэл код хайх" aria-describedby="searchHint" autoComplete="off" enterKeyHint="search" spellCheck={false}/>{query&&<button type="button" onClick={clear} aria-label="Хайлтыг цэвэрлэх"><Icon name="close"/></button>}</div><p id="searchHint" className="search-hint">Кирилл болон латин үсгээр хайж болно.</p></div>}
      {home&&<Banner/>}
      <section className="results-section" aria-labelledby="resultsTitle"><div className="results-header"><h2 id="resultsTitle">{group==='favorites'?'Дуртай дуунууд':searchQuery.trim()?'Хайлтын үр дүн':<><Icon name="crown" className="popular-icon"/>Хит дуунууд</>}</h2>{home?<Link className="see-all" href="/hit-songs"><span>Бүгдийг харах</span><Icon name="arrow"/></Link>:<span role="status" aria-live="polite">{results.length.toLocaleString('mn')} дуу</span>}</div>
        <div className="song-results">{results.slice(0,visible).map((song,i)=><SongCard key={songKey(song)} song={song} rank={home?i+1:null} saved={favorites.includes(favoriteKey(song))} toggle={toggle} open={openDetail} copy={copy}/>)}{!results.length&&<div className="empty-state"><strong>{group==='favorites'&&!favorites.length?'Хадгалсан дуу алга':group&&!allSongs?'Энэ жагсаалтад олдсонгүй':'Илэрц олдсонгүй'}</strong>{group==='favorites'&&!favorites.length?'Дууны зүрхэн дээр дараад энд хадгалаарай.':'Дууны нэр, дуучин эсвэл кодоо өөрөөр бичиж үзээрэй.'}{group&&!allSongs&&searchQuery.trim()&&<button className="load-more" onClick={()=>{setAllSongs(true);setLimit(40);input.current?.focus();}}>Бүх дуунаас хайх</button>}</div>}</div>
        {!!suggestions.length&&<section aria-labelledby="suggestionsTitle"><h3 id="suggestionsTitle">Ойролцоо нэртэй дуунууд</h3><p className="search-hint">Та эдгээр дууг хайсан уу?</p><div className="song-results">{suggestions.map(song=><SongCard key={songKey(song)} song={song} saved={favorites.includes(favoriteKey(song))} toggle={toggle} open={openDetail} copy={copy}/>)}</div></section>}
        {!home&&results.length>limit&&<button className="load-more" onClick={()=>setLimit(n=>n+40)}>Илүү олон дуу харах ({Math.min(40,results.length-limit)}) ↓</button>}
      </section>
    </main>
    <footer className="site-footer"><div className="footer-main"><Link href="/" className="footer-brand"><span className="footer-logo"><Microphone/></span><span><strong>KARAOKE HUB</strong><small>Дуугаа хай → Кодоо ол → Дуул</small></span></Link><a className="footer-contact" href="tel:99551199"><Icon name="phone"/><span><small>Холбоо барих</small><strong>9955 1199</strong></span><Icon name="arrow"/></a></div><nav className="footer-links" aria-label="Доод хэсгийн холбоос"><Link href="/hit-songs">Хит дуунууд</Link><Link href="/favorites">Дуртай дуунууд</Link></nav><div className="footer-bottom"><span>© {new Date().getFullYear()} Karaoke Hub</span><Link href="/image-credits">Зургийн эх сурвалж</Link></div></footer>
    <dialog ref={dialog} open={initialSong?true:undefined} aria-labelledby="detailTitle" onClose={()=>{if(!dialog.current?.open)setSelected(null);}} onCancel={event=>{event.preventDefault();closeDetail();}} onClick={e=>{if(e.target===dialog.current){const b=dialog.current.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closeDetail();}}}><button className="detail-close" onClick={closeDetail} aria-label="Дэлгэрэнгүйг хаах"><Icon name="arrow-left"/> Буцах</button>{selected&&<><div className="detail-summary"><Artwork song={selected} detailed/><div className="detail-heading"><h2 id="detailTitle">{selected.title}</h2><p className="detail-artist">{selected.artist}</p></div></div><Codes song={selected} copy={copy} detailed/><button type="button" className="detail-save" aria-pressed={favorites.includes(favoriteKey(selected))} onClick={()=>toggle(selected)}><Icon name="heart"/>{favorites.includes(favoriteKey(selected))?'Хадгалсан':'Хадгалах'}</button><PhotoCredit song={selected}/>{selected.language&&<dl className="detail-meta"><div><dt>Хэл</dt><dd>{selected.language}</dd></div></dl>}<Banner detailed/></>}<div key={`detail-${toastId}`} className="detail-toast copy-notice" role="status" aria-live="polite" hidden={!toast}><Icon name={toast.includes('Хадгалсан')||toast.includes('хадгаллаа')?'heart':toast.includes('Хуулагдсан')?'check':'close'}/><span>{toast}</span></div></dialog>
    <div key={`page-${toastId}`} className="toast copy-notice" role="status" aria-live="polite" hidden={!toast||!!selected}><Icon name={toast.includes('Хадгалсан')||toast.includes('хадгаллаа')?'heart':toast.includes('Хуулагдсан')?'check':'close'}/><span>{toast}</span></div>
  </div>;
}
