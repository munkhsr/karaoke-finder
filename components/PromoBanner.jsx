'use client';

import { useEffect, useRef } from 'react';
import { Icon } from './Icons';
import { trackEvent } from '../lib/analytics.mjs';
import { POPUP_PARTNER as partner } from '../lib/promo.mjs';

// Opens the popup on the homepage. Set to false to turn it off.
const PROMO_ENABLED = false;

export default function PromoBanner() {
  const dialog = useRef(null);
  useEffect(() => {
    const open=event=>{
      if (dialog.current && !dialog.current.open) {
        dialog.current.showModal();
        dialog.current.focus({ preventScroll:true });
        if (partner) trackEvent('banner_impression',{banner_id:partner.id,banner_placement:'popup',banner_kind:'partner'});
      }
    };
    window.addEventListener('karaoke-promo-open',open);
    // The root layout mounts this once per full page load, so the popup opens
    // when the homepage is loaded or refreshed, not on in-app navigation.
    if (PROMO_ENABLED && window.location.pathname === '/') open();
    return () => {window.removeEventListener('karaoke-promo-open',open);dialog.current?.close();};
  }, []);
  const closeOnBackdrop=event=>{
    if(event.target!==dialog.current) return;
    const bounds=dialog.current.getBoundingClientRect();
    if(event.clientX<bounds.left||event.clientX>bounds.right||event.clientY<bounds.top||event.clientY>bounds.bottom) dialog.current.close();
  };
  const close=<button className="promo-close" type="button" aria-label="Баннер хаах" onClick={()=>dialog.current.close()}><Icon name="close"/></button>;
  if (partner) {
    const {left,top,width,height}=partner.hotspot;
    return <dialog className="promo-banner promo-image" ref={dialog} tabIndex={-1} aria-label="Сурталчилгаа" onClick={closeOnBackdrop}>
      {close}
      <div className="promo-frame">
        <img src={partner.image} width={partner.width} height={partner.height} alt={partner.alt}/>
        <a className="promo-hotspot" href={`tel:${partner.tel}`} aria-label={partner.telLabel} style={{left:`${left}%`,top:`${top}%`,width:`${width}%`,height:`${height}%`}}
          onClick={()=>trackEvent('banner_click',{banner_id:partner.id,banner_placement:'popup',banner_kind:'partner'})}/>
      </div>
    </dialog>;
  }
  return <dialog className="promo-banner" ref={dialog} tabIndex={-1} aria-labelledby="bannerTitle" onClick={closeOnBackdrop}>
    {close}
    <span className="promo-slot-badge">ЗАР</span>
    <h2 id="bannerTitle">Танай бүтээгдэхүүн<br/>энд</h2>
    <p>Караоке дуулахаар код хайж буй хэрэглэгчдэд брэнд, бүтээгдэхүүнээ хүргээрэй.</p>
    <a className="promo-contact" href="tel:99551199" onClick={()=>trackEvent('banner_click',{banner_id:'house-advertise',banner_placement:'popup',banner_kind:'house'})}><Icon name="phone"/> Холбоо барих · 9955 1199</a>
  </dialog>;
}
