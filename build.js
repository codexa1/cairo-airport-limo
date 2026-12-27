// Generates static, search-engine-friendly pages: /<lang>/ and /<lang>/<service>/ for every language.
// Run:  node build.js      (reads data.js, i18n.js, site.config.json)
const fs=require('fs'),vm=require('vm');
const cfg=JSON.parse(fs.readFileSync('site.config.json','utf8')),U=cfg.siteUrl.replace(/\/$/,'');
const ctx=vm.createContext({window:{},localStorage:{getItem:()=>null},sessionStorage:{getItem:()=>null},document:{body:{dataset:{p:'index'}}},location:{search:''},URLSearchParams});
vm.runInContext(fs.readFileSync('data.js','utf8').replace('window.DATA=','var DATA='),ctx);
vm.runInContext(fs.readFileSync('i18n.js','utf8'),ctx);
const A=vm.runInContext('({D,LN,T:k=>T(k),X,setLang:l=>{lang=l}})',ctx),D=A.D,LANGS=Object.keys(A.LN);
const SLUG={airport:'airport-transfers',giza:'pyramids-egyptian-museum',dahshur:'dahshur-saqqara-memphis',cairo:'historic-cairo',alex:'alexandria-day-trip',fayoum:'fayoum-wadi-el-rayan',oneway:'one-way-trips',custom:'your-own-trip'};
const ST={
en:{from:'From',wapp:'Price agreed on WhatsApp',others:'Other vehicles available',owner:'Owner: Ahmed Salah',ph:'Phone',wal:'WhatsApp',guide:'Optional licensed guide: the price depends on the language.',wa:'Book on WhatsApp',bf:'Booking form',all:'Our services',cur:'Prices in US dollars.'},
ar:{from:'ابتداءً من',wapp:'السعر بالاتفاق على واتساب',others:'سيارات أخرى متاحة',owner:'المالك: أحمد صلاح',ph:'الهاتف',wal:'واتساب',guide:'مرشد مرخص اختياري: السعر حسب اللغة.',wa:'احجز عبر واتساب',bf:'نموذج الحجز',all:'خدماتنا',cur:'الأسعار بالدولار الأمريكي.'},
fr:{from:'À partir de',wapp:'Prix à convenir sur WhatsApp',others:'Autres véhicules disponibles',owner:'Propriétaire : Ahmed Salah',ph:'Téléphone',wal:'WhatsApp',guide:'Guide agréé en option : le prix dépend de la langue.',wa:'Réserver sur WhatsApp',bf:'Formulaire de réservation',all:'Nos services',cur:'Prix en dollars américains.'},
de:{from:'Ab',wapp:'Preis per WhatsApp vereinbaren',others:'Weitere Fahrzeuge verfügbar',owner:'Inhaber: Ahmed Salah',ph:'Telefon',wal:'WhatsApp',guide:'Lizenzierter Guide optional: Preis je nach Sprache.',wa:'Per WhatsApp buchen',bf:'Buchungsformular',all:'Unsere Services',cur:'Preise in US-Dollar.'},
es:{from:'Desde',wapp:'Precio a acordar por WhatsApp',others:'Otros vehículos disponibles',owner:'Propietario: Ahmed Salah',ph:'Teléfono',wal:'WhatsApp',guide:'Guía autorizado opcional: el precio depende del idioma.',wa:'Reservar por WhatsApp',bf:'Formulario de reserva',all:'Nuestros servicios',cur:'Precios en dólares estadounidenses.'},
it:{from:'Da',wapp:'Prezzo da concordare su WhatsApp',others:'Altri veicoli disponibili',owner:'Proprietario: Ahmed Salah',ph:'Telefono',wal:'WhatsApp',guide:'Guida autorizzata opzionale: il prezzo dipende dalla lingua.',wa:'Prenota su WhatsApp',bf:'Modulo di prenotazione',all:'I nostri servizi',cur:'Prezzi in dollari USA.'},
ru:{from:'От',wapp:'Цена по договорённости в WhatsApp',others:'Другие автомобили',owner:'Владелец: Ахмед Салах',ph:'Телефон',wal:'WhatsApp',guide:'Лицензированный гид по желанию: цена зависит от языка.',wa:'Заказать в WhatsApp',bf:'Форма бронирования',all:'Наши услуги',cur:'Цены в долларах США.'}};
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const jl=o=>'<script type="application/ld+json">'+JSON.stringify(o).replace(/</g,'\\u003c')+'</script>';
const minP=t=>t.groups?Math.min(...t.groups.flatMap(g=>g.items.map(i=>i.price).filter(Boolean))):t.price;
const url=(l,s)=>`${U}/${l}/${s?SLUG[s]+'/':''}`;
const wa=m=>`https://wa.me/${D.wa}?text=${encodeURIComponent(m)}`;
const biz={'@type':'LocalBusiness','@id':U+'/#business',name:D.brand,url:U+'/',telephone:'+'+D.wa,areaServed:{'@type':'Country',name:'Egypt'},priceRange:'$$',founder:{'@type':'Person',name:'Ahmed Salah'}};
if(cfg.facebook)biz.sameAs=[cfg.facebook];if(cfg.mapsUrl)biz.hasMap=cfg.mapsUrl;
if(cfg.address&&cfg.address.streetAddress)biz.address={'@type':'PostalAddress',...cfg.address};
function shell(l,slug,title,desc,body,ld){
  const S=ST[l],alts=LANGS.map(x=>`<link rel="alternate" hreflang="${x}" href="${url(x,slug)}">`).join('')+`<link rel="alternate" hreflang="x-default" href="${slug?url('en',slug):U+'/'}">`;
  return `<!DOCTYPE html>
<html lang="${l}" dir="${l=='ar'?'rtl':'ltr'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${url(l,slug)}">${alts}
<meta name="robots" content="index,follow,max-image-preview:large"><meta name="theme-color" content="#0b0f1f">
<meta property="og:type" content="website"><meta property="og:site_name" content="${esc(D.brand)}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url(l,slug)}"><meta property="og:image" content="${U}/icons/share.png"><meta property="og:locale" content="${l}">
${cfg.googleVerification?`<meta name="google-site-verification" content="${esc(cfg.googleVerification)}">`:''}<link rel="icon" type="image/png" href="${U}/icons/tab-car.png"><link rel="apple-touch-icon" href="${U}/icons/apple-touch-icon-v3.png"><link rel="manifest" href="${U}/manifest.webmanifest"><meta name="apple-mobile-web-app-title" content="Cairo Limo"><link rel="stylesheet" href="${U}/static.css">${ld.map(jl).join('')}</head>
<body><header><div class="w"><a class="logo" href="${url(l)}">${esc(D.brand)}</a><nav class="lg" aria-label="Language">${LANGS.map(x=>`<a href="${url(x,slug)}" hreflang="${x}"${x==l?' aria-current="page"':''}>${esc(A.LN[x])}</a>`).join('')}</nav></div></header>
<main class="w">${body}</main>
<footer><div class="w"><p><b>${esc(D.brand)}</b><br>${esc(S.owner)}</p><p>${esc(S.ph)}: <a href="tel:+${D.wa}"><bdi dir="ltr">${esc(D.phone)}</bdi></a> · ${esc(S.wal)}: <a href="${wa('Hello!')}" rel="noopener"><bdi dir="ltr">${esc(D.phone)}</bdi></a>${(cfg.facebook||D.fb)?` · <a href="${esc(cfg.facebook||D.fb)}" rel="noopener">Facebook</a>`:''}</p><p><a href="${U}/booking.html">${esc(S.bf)}</a></p></div></footer></body></html>`}
const out=(p,h)=>{fs.mkdirSync(p,{recursive:true});fs.writeFileSync(p+'/index.html',h)};
const urls=[];
const SEO={"en": {"t": "Cairo Airport Transfers & Private Day Trips | Cairo Airport Limo", "d": "Private car airport and hotel transfers in Cairo plus private day trips to the Pyramids, Egyptian Museum, Saqqara, Alexandria and Fayoum. Clear prices, book on WhatsApp.", "h": "Cairo Airport Transfers & Private Day Trips in Egypt"}, "ar": {"t": "ليموزين مطار القاهرة وتوصيل الفنادق | Cairo Airport Limo", "d": "ليموزين خاص من وإلى مطار القاهرة والفنادق، ورحلات يومية خاصة: الأهرامات والمتحف المصري وسقارة والإسكندرية والفيوم. أسعار واضحة والحجز مباشرة على واتساب.", "h": "ليموزين مطار القاهرة ورحلات يومية خاصة في مصر"}, "fr": {"t": "Transfert aéroport du Caire & excursions | Cairo Airport Limo", "d": "Transferts privés aéroport et hôtel au Caire et excursions d'une journée : Pyramides, Musée égyptien, Saqqarah, Alexandrie, Fayoum. Prix clairs, réservation sur WhatsApp.", "h": "Transfert aéroport du Caire et excursions privées en Égypte"}, "de": {"t": "Flughafentransfer Kairo & Tagesausflüge | Cairo Airport Limo", "d": "Private Flughafen- und Hoteltransfers in Kairo sowie Tagesausflüge: Pyramiden, Ägyptisches Museum, Sakkara, Alexandria und Fayum. Klare Preise, Buchung per WhatsApp.", "h": "Flughafentransfer Kairo und private Tagesausflüge in Ägypten"}, "es": {"t": "Traslado aeropuerto El Cairo y excursiones | Cairo Airport Limo", "d": "Traslados privados aeropuerto y hotel en El Cairo y excursiones de un día: Pirámides, Museo Egipcio, Saqqara, Alejandría y Fayum. Precios claros, reserva por WhatsApp.", "h": "Traslado aeropuerto de El Cairo y excursiones privadas en Egipto"}, "it": {"t": "Transfer aeroporto del Cairo e escursioni | Cairo Airport Limo", "d": "Transfer privati aeroporto e hotel al Cairo ed escursioni di un giorno: Piramidi, Museo Egizio, Saqqara, Alessandria e Fayyum. Prezzi chiari, prenota su WhatsApp.", "h": "Transfer aeroporto del Cairo ed escursioni private in Egitto"}, "ru": {"t": "Трансфер из аэропорта Каира и экскурсии | Cairo Airport Limo", "d": "Частные трансферы из аэропорта и отелей Каира и экскурсии на день: пирамиды, Египетский музей, Саккара, Александрия, Фаюм. Понятные цены, заказ в WhatsApp.", "h": "Трансфер из аэропорта Каира и частные экскурсии по Египту"}};
const SV={"en": {"airport": "Cairo Airport Transfer to Hotel, Private Car", "giza": "Private Pyramids & Egyptian Museum Tour", "dahshur": "Private Dahshur, Saqqara & Memphis Tour", "cairo": "Private Historic Cairo Day Tour", "alex": "Alexandria Private Day Trip from Cairo", "fayoum": "Fayoum & Wadi El Rayan Private Day Trip", "oneway": "Private Car from Cairo to Luxor & Aswan", "custom": "Plan Your Own Private Trip in Egypt"}, "ar": {"airport": "ليموزين مطار القاهرة وتوصيل خاص للفنادق", "giza": "رحلة الأهرامات والمتحف المصري بسيارة خاصة", "dahshur": "رحلة خاصة دهشور وسقارة وممفيس", "cairo": "جولة القاهرة التاريخية بسيارة خاصة", "alex": "رحلة الإسكندرية يوم واحد من القاهرة", "fayoum": "رحلة الفيوم ووادي الريان من القاهرة", "oneway": "سيارة خاصة من القاهرة إلى الأقصر وأسوان", "custom": "خطط رحلتك الخاصة في مصر بسيارة وسائق"}};
const BS='Cairo Airport Limo';
for(const l of LANGS){
  A.setLang(l);const S=ST[l],T=A.T,X=A.X,act=D.tours.filter(t=>t.on);
  const pr=t=>t.custom?'':t.groups?`${S.from} $${minP(t)}`:`$${t.price}`;
  // home
  const hd=SEO[l].t;
  const hdesc=SEO[l].d;
  out(`${l}`,shell(l,'',hd,hdesc,`<h1>${esc(SEO[l].h)}</h1><p><b>${esc(D.brand)}</b>. ${esc(T('t2'))}</p><h2>${esc(S.all)}</h2><div class="grid">${act.map(t=>`<a href="${url(l,t.id)}"><b>${esc(X(t.title))}</b><small>${esc(pr(t))}</small>${esc(X(t.desc))}</a>`).join('')}</div><div class="btns"><a class="btn" href="${wa('Hello! I would like to ask about your services.')}" rel="noopener">${esc(S.wa)}</a><a class="btn o" href="${U}/booking.html">${esc(S.bf)}</a></div><p>${esc(S.cur)} ${esc(T('n2'))}</p>`,
   [{'@context':'https://schema.org','@graph':[biz,{'@type':'WebSite',name:D.brand,url:U+'/',inLanguage:l}]}]));
  urls.push({slug:'',l});
  for(const t of act){
    const title=`${(SV[l]&&SV[l][t.id])||X(t.title)} | ${BS}`,desc=`${X(t.desc)} ${pr(t)}`.trim().slice(0,300);
    let body=`<h1>${esc(X(t.title))}</h1><p>${esc(X(t.desc))}</p>${pr(t)?`<div class="price">${esc(pr(t))}</div>`:''}`;
    if(t.groups)body+=t.groups.map((g,i)=>`${i==1?`<p>${esc(S.others)}: ${esc(t.groups.slice(1).map(x=>X(x.name)).join(' · '))}</p>`:''}<section class="card"><h2>${esc(X(g.name))}</h2>${g.note?`<p>${esc(X(g.note))}</p>`:''}<ul class="l">${g.items.map(i=>`<li><span>${esc(X(i.name))}</span><b>${i.price?'$'+i.price:esc(S.wapp)}</b></li>`).join('')}</ul></section>`).join('');
    else{const h=(t.hl&&(t.hl[l]||t.hl.en))||[];body+=`<h2>${esc(T('hl'))}</h2><ul class="h">${h.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><p>${esc(T('n2'))} ${esc(S.guide)}</p>`}
    body+=`<div class="btns"><a class="btn" href="${wa('Hello! I would like to book: '+t.title.en)}" rel="noopener">${esc(S.wa)}</a><a class="btn o" href="${U}/booking.html?tour=${t.id}">${esc(S.bf)}</a></div><p><a href="${url(l)}">← ${esc(D.brand)}</a></p>`;
    const offers=t.groups?t.groups.flatMap(g=>g.items.filter(i=>i.price).map(i=>({'@type':'Offer',name:`${X(g.name)}: ${X(i.name)}`,price:i.price,priceCurrency:'USD'}))):(t.price?[{'@type':'Offer',price:t.price,priceCurrency:'USD'}]:[]);
    out(`${l}/${SLUG[t.id]}`,shell(l,t.id,title,desc,body,[{'@context':'https://schema.org','@type':'Service',name:X(t.title),description:X(t.desc),url:url(l,t.id),inLanguage:l,areaServed:'Egypt',provider:{'@id':U+'/#business','@type':'LocalBusiness',name:D.brand},...(offers.length?{offers}:{})},biz?{'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:D.brand,item:url(l)},{'@type':'ListItem',position:2,name:X(t.title),item:url(l,t.id)}]}:null].filter(Boolean)));
    urls.push({slug:t.id,l});
  }
}
// sitemap + robots + CNAME
const alt=s=>LANGS.map(x=>`<xhtml:link rel="alternate" hreflang="${x}" href="${url(x,s)}"/>`).join('');
const roots=['index','tours','about','booking'].map(p=>`<url><loc>${U}/${p=='index'?'':p+'.html'}</loc></url>`).join('');
fs.writeFileSync('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${roots}\n${urls.map(u=>`<url><loc>${url(u.l,u.slug)}</loc>${alt(u.slug)}</url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync('robots.txt',`User-agent: *\nAllow: /\nDisallow: /admin.html\nSitemap: ${U}/sitemap.xml\n`);
if(cfg.customDomain)fs.writeFileSync('CNAME',cfg.customDomain+'\n');
// root pages: switch URLs if the domain changed, add language alternates to the home page
const old=(cfg.prevSiteUrl||U).replace(/\/$/,'');
for(const f of ['index','tours','tour','about','booking']){let h=fs.readFileSync(f+'.html','utf8');
  if(old!==U)h=h.split(old).join(U);
  h=h.replace(/<link rel="alternate" hreflang="[^"]*" href="[^"]*">/g,'').replace(/<meta name="google-site-verification"[^>]*>/g,'');
  if(f=='index')h=h.replace(/(rel="canonical" href=")[^"]*"/,'$1'+U+'/"').replace(/(property="og:url" content=")[^"]*"/,'$1'+U+'/"');
  if(f=='index')h=h.replace(/(<link rel="canonical"[^>]*>)/,'$1'+LANGS.map(x=>`<link rel="alternate" hreflang="${x}" href="${url(x,'')}">`).join('')+`<link rel="alternate" hreflang="x-default" href="${U}/">`);
  if(cfg.googleVerification)h=h.replace('</head>',`<meta name="google-site-verification" content="${esc(cfg.googleVerification)}"></head>`);
  fs.writeFileSync(f+'.html',h)}
cfg.prevSiteUrl=U;fs.writeFileSync('site.config.json',JSON.stringify(cfg,null,2)+'\n');
console.log('pages:',urls.length,'languages:',LANGS.join(','));
