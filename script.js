const menu=document.querySelector('.menu'),links=document.querySelector('.links');
if(menu)menu.addEventListener('click',()=>links.classList.toggle('open'));
document.querySelectorAll('.links a').forEach(a=>a.addEventListener('click',()=>links.classList.remove('open')));

/* Homepage collection galleries + graphical lightbox */
const galleryData={
  weddings:{title:"Weddings",kicker:"THE WEDDING COLLECTION",images:[
    ["assets/wedding-01.jpg","The celebration"],
    ["assets/wedding-02.jpg","The moments"],
    ["assets/wedding-03.jpg","The story"]
  ]},
  preweddings:{title:"Pre-Weddings",kicker:"PRE-WEDDING COLLECTION",images:[
    ["assets/prewedding-01.jpeg","Pre-wedding portrait"],
    ["assets/prewedding-02.jpeg","Pre-wedding portrait"],
    ["assets/prewedding-03.jpeg","Pre-wedding celebration"],
    ["assets/prewedding-04.jpeg","Pre-wedding portrait"],
    ["assets/prewedding-05.jpeg","Pre-wedding portrait"]
  ]},
  babyshoots:{title:"Baby Shoots",kicker:"BABY PHOTOGRAPHY",images:[
    ["https://images.pexels.com/photos/18746670/pexels-photo-18746670.jpeg?auto=compress&cs=tinysrgb&w=1800","Baby girl portrait with soft natural light"],
    ["https://images.pexels.com/photos/18746671/pexels-photo-18746671.jpeg?auto=compress&cs=tinysrgb&w=1800","Smiling baby portrait with a bow"],
    ["https://images.pexels.com/photos/18287869/pexels-photo-18287869.jpeg?auto=compress&cs=tinysrgb&w=1800","Baby portrait with a curious expression"],
    ["https://images.pexels.com/photos/30484169/pexels-photo-30484169.jpeg?auto=compress&cs=tinysrgb&w=1800","Baby boy side profile in warm light"],
    ["https://images.pexels.com/photos/19794727/pexels-photo-19794727.jpeg?auto=compress&cs=tinysrgb&w=1800","Baby portrait with family softly in the background"]
  ]}
};

let activeGallery=[];
let activeIndex=0;

const galleryModal=document.getElementById("galleryModal");
const galleryGrid=document.getElementById("galleryGrid");
const galleryTitle=document.getElementById("galleryTitle");
const galleryKicker=document.getElementById("galleryKicker");
const galleryCount=document.getElementById("galleryCount");

function ensureLightbox(){
  if(document.getElementById("photoLightbox")) return;
  document.body.insertAdjacentHTML("beforeend",`
    <div class="photo-lightbox" id="photoLightbox" aria-hidden="true">
      <button class="lightbox-close" type="button" aria-label="Close">×</button>
      <button class="lightbox-prev" type="button" aria-label="Previous">‹</button>
      <div class="lightbox-image-wrap">
        <img class="lightbox-image" alt="">
      </div>
      <button class="lightbox-next" type="button" aria-label="Next">›</button>
      <div class="lightbox-caption"><span class="lightbox-text"></span><b class="lightbox-number"></b></div>
    </div>`);
  const lb=document.getElementById("photoLightbox");
  lb.querySelector(".lightbox-close").addEventListener("click",closeLightbox);
  lb.querySelector(".lightbox-prev").addEventListener("click",()=>stepLightbox(-1));
  lb.querySelector(".lightbox-next").addEventListener("click",()=>stepLightbox(1));
  lb.addEventListener("click",e=>{if(e.target===lb)closeLightbox()});
}
function renderLightbox(){
  ensureLightbox();
  const lb=document.getElementById("photoLightbox");
  const [src,caption]=activeGallery[activeIndex];
  lb.querySelector(".lightbox-image").src=src;
  lb.querySelector(".lightbox-image").alt=caption;
  lb.querySelector(".lightbox-text").textContent=caption;
  lb.querySelector(".lightbox-number").textContent=`${String(activeIndex+1).padStart(2,"0")} / ${String(activeGallery.length).padStart(2,"0")}`;
}
function openLightbox(images,index){
  if(!images.length)return;
  activeGallery=images;
  activeIndex=index;
  renderLightbox();
  const lb=document.getElementById("photoLightbox");
  lb.classList.add("open");lb.setAttribute("aria-hidden","false");
}
function closeLightbox(){
  const lb=document.getElementById("photoLightbox");
  if(!lb)return;
  lb.classList.remove("open");lb.setAttribute("aria-hidden","true");
}
function stepLightbox(dir){
  if(!activeGallery.length)return;
  activeIndex=(activeIndex+dir+activeGallery.length)%activeGallery.length;
  renderLightbox();
}
function openGallery(key){
  const d=galleryData[key]; if(!galleryModal||!d)return;
  galleryTitle.textContent=d.title;
  galleryKicker.textContent=d.kicker;
  galleryCount.textContent=`${String(d.images.length).padStart(2,"0")} IMAGES`;
  galleryGrid.innerHTML=d.images.map((x,i)=>`
    <div class="gallery-item" data-lightbox-index="${i}">
      <img src="${x[0]}" alt="${x[1]}" loading="lazy">
    </div>`).join("");
  galleryModal.classList.add("open");
  galleryModal.setAttribute("aria-hidden","false");
  document.body.classList.add("modal-open");
}
function closeGallery(){
  if(!galleryModal)return;
  galleryModal.classList.remove("open");
  galleryModal.setAttribute("aria-hidden","true");
  document.body.classList.remove("modal-open");
}
document.querySelectorAll(".collection-card[data-gallery]").forEach(c=>{
  c.addEventListener("click",()=>openGallery(c.dataset.gallery));
});
document.querySelectorAll("[data-close-gallery]").forEach(e=>e.addEventListener("click",closeGallery));
if(galleryGrid){
  galleryGrid.addEventListener("click",e=>{
    const item=e.target.closest(".gallery-item");
    if(!item)return;
    const key=galleryTitle.textContent.toLowerCase().replace("pre-weddings","preweddings").replace(" ","");
    const data=galleryData[key]||galleryData.weddings;
    openLightbox(data.images,Number(item.dataset.lightboxIndex));
  });
}
document.addEventListener("keydown",e=>{
  if(e.key==="Escape"){
    const lb=document.getElementById("photoLightbox");
    if(lb&&lb.classList.contains("open"))closeLightbox();
    else closeGallery();
  }
  if(e.key==="ArrowLeft")stepLightbox(-1);
  if(e.key==="ArrowRight")stepLightbox(1);
});




/* Vivaha Vibes — final automatic hero slideshow */
(function(){
  const hero=document.getElementById("homeHero");
  if(!hero)return;
  const slides=[...hero.querySelectorAll(".hero-slide")];
  if(slides.length<2)return;
  const hold=3600;
  let index=0;
  slides.forEach((slide,i)=>{
    const img=slide.querySelector("img");
    if(i>0 && img){ const pre=new Image(); pre.src=img.src; }
  });
  function next(){
    slides[index].classList.remove("active");
    index=(index+1)%slides.length;
    slides[index].classList.add("active");
    window.setTimeout(next,hold);
  }
  window.setTimeout(next,hold);
})();



/* V34 — Stories cinematic popup player */
document.addEventListener("DOMContentLoaded", function () {
  const modal = document.getElementById("storyVideoModal");
  const frame = document.getElementById("storyVideoFrame");
  const frameWrap = document.getElementById("storyVideoFrameWrap");
  const localNote = document.getElementById("storyVideoLocalNote");
  const loading = document.getElementById("storyVideoLoading");
  const external = document.getElementById("storyVideoExternal");

  if (!modal || !frame || !frameWrap) return;

  let activeVideo = "";

  function closeFilm() {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    frame.src = "";
    document.body.classList.remove("video-modal-open");
    activeVideo = "";
    if (localNote) localNote.style.display = "none";
    if (loading) loading.style.display = "flex";
  }

  function openFilm(id) {
    if (!id) return;
    activeVideo = id;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("video-modal-open");

    const youtubeUrl = "https://www.youtube.com/watch?v=" + encodeURIComponent(id);
    if (external) external.href = youtubeUrl;

    /*
      YouTube Error 153 occurs when an iframe request has no valid HTTP
      Referer/origin. A local file opened as file:// has no normal web origin.
      On localhost/deployed HTTP, use the embedded player. For file:// preview,
      show a clean fallback instead of the raw YouTube error screen.
    */
    if (window.location.protocol === "file:") {
      frame.src = "";
      if (loading) loading.style.display = "none";
      if (localNote) localNote.style.display = "flex";
      return;
    }

    const origin = window.location.origin;
    frame.src =
      "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(id) +
      "?autoplay=1&rel=0&modestbranding=1&playsinline=1&enablejsapi=1&origin=" +
      encodeURIComponent(origin);

    if (loading) loading.style.display = "flex";
    frame.onload = function () {
      if (loading) loading.style.display = "none";
    };
  }

  document.querySelectorAll(".film-popup-trigger[data-video]").forEach(function (button) {
    button.addEventListener("click", function () {
      openFilm(button.getAttribute("data-video"));
    });
  });

  modal.querySelectorAll("[data-close-video]").forEach(function (el) {
    el.addEventListener("click", closeFilm);
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && modal.classList.contains("is-open")) {
      closeFilm();
    }
  });
});


/* V130 — visual scroll progress only */
document.addEventListener("DOMContentLoaded",function(){
  const bar=document.createElement("div");
  bar.className="vv-scroll-progress";
  document.body.appendChild(bar);

  let ticking=false;
  function updateProgress(){
    ticking=false;
    const root=document.documentElement;
    const max=root.scrollHeight-root.clientHeight;
    const pct=max>0 ? Math.min(100,Math.max(0,(root.scrollTop/max)*100)) : 0;
    bar.style.setProperty("--vv-scroll-progress",pct+"%");
  }
  window.addEventListener("scroll",function(){
    if(!ticking){
      ticking=true;
      requestAnimationFrame(updateProgress);
    }
  },{passive:true});
  updateProgress();
});

/* V130 — bidirectional section fades.
   Only opacity changes; scrolling itself stays completely native. */
document.addEventListener("DOMContentLoaded",function(){
  if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  if(!("IntersectionObserver" in window))return;
  const items=document.querySelectorAll(
    ".vv-stories-intro,.vv-about-intro,.vv-about-story,.vv-about-team,"+
    ".vv-portfolio-intro,.vv-portfolio-event,.vv-portfolio-closing,"+
    ".section,.contact-v17-main,.booking-page,.photo-collections"
  );
  items.forEach(function(el){el.classList.add("vv-clean-fade")});
  const io=new IntersectionObserver(function(entries){
    entries.forEach(function(entry){
      entry.target.classList.toggle("vv-clean-visible",entry.isIntersecting);
    });
  },{
    threshold:.08,
    rootMargin:"-5% 0px -5% 0px"
  });
  items.forEach(function(el){io.observe(el)});
});

/* V131 — real bidirectional fade. Visual only: no wheel/touch/scroll
   interception and no scroll-position changes. */
document.addEventListener("DOMContentLoaded",function(){
  if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  if(!("IntersectionObserver" in window))return;

  const selectors=[
    "main .section",
    "main .photo-section-head",
    "main .photo-collections > *",
    "main .vv-stories-intro",
    "main .vv-about-intro",
    "main .vv-about-story",
    "main .vv-about-team",
    "main .vv-about-principles",
    "main .vv-portfolio-intro",
    "main .vv-portfolio-event",
    "main .vv-portfolio-event-head",
    "main .vv-event-grid .portfolio-shot",
    "main .vv-portfolio-closing",
    "main .contact-v17-main > *",
    "main .booking-page > *",
    "main .booking-layout > *"
  ];

  const set=new Set();
  selectors.forEach(function(selector){
    document.querySelectorAll(selector).forEach(function(el){
      /* Never fade the homepage hero, nav, or fixed UI. */
      if(el.closest(".hero-slideshow") || el.closest(".nav"))return;
      set.add(el);
    });
  });

  const items=Array.from(set);
  items.forEach(function(el){
    el.classList.add("vv-v131-fade");
  });

  const io=new IntersectionObserver(function(entries){
    entries.forEach(function(entry){
      entry.target.classList.toggle("vv-v131-visible",entry.isIntersecting);
    });
  },{
    threshold:0.02,
    rootMargin:"-2% 0px -2% 0px"
  });

  items.forEach(function(el){io.observe(el)});
});



/* V134 — one site-wide visual observer.
   It never listens to wheel/touch/scroll and never changes scroll position.
   Every meaningful visual element gets the same slow bidirectional fade,
   including footer logos, images, text, buttons and captions. */
document.addEventListener("DOMContentLoaded",function(){
  if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  if(!("IntersectionObserver" in window))return;

  const selectors=[
    /* typography */
    "main h1","main h2","main h3","main h4",
    "main p","main .kicker","main em","main strong","main small",
    /* controls and links */
    "main a","main button","main .btn",
    /* imagery */
    "main img","main picture","main video",
    /* visual cards / blocks */
    "main .card","main .photo-card","main .collection-card",
    "main .portfolio-shot","main .film-card","main .service-card",
    "main .team-card","main .story-card",
    /* sections and editorial groups */
    "main > section",
    "main .section-title","main .section-copy",
    /* footer — explicitly included */
    "footer h1","footer h2","footer h3","footer h4",
    "footer p","footer span","footer small","footer strong",
    "footer a","footer button","footer img","footer svg",
    "footer .vv-footer-main > *",
    "footer .vv-footer-column > *",
    "footer .vv-footer-bottom > *",
    /* other page-level content */
    "main .vv-portfolio-intro",
    "main .vv-portfolio-event",
    "main .vv-portfolio-event-head",
    "main .vv-portfolio-closing",
    "main .vv-stories-intro",
    "main .vv-about-intro",
    "main .vv-about-story",
    "main .vv-about-team",
    "main .vv-about-principles"
  ];

  const set=new Set();
  selectors.forEach(function(selector){
    document.querySelectorAll(selector).forEach(function(el){
      /* Do not animate fixed navigation or modal backdrops. */
      if(el.closest(".nav"))return;
      if(el.classList.contains("gallery-backdrop"))return;
      set.add(el);
    });
  });

  const items=Array.from(set);

  items.forEach(function(el){
    el.classList.remove("vv-home-fade","vv-home-visible",
                        "vv-v131-fade","vv-v131-visible",
                        "vv-clean-fade","vv-clean-visible");
    el.classList.add("vv-site-fade");

    /* Anything initially visible in the first viewport should render
       immediately so there is no startup flash. */
    const r=el.getBoundingClientRect();
    if(r.top < window.innerHeight && r.bottom > 0){
      el.classList.add("vv-site-initial","vv-site-visible");
    }
  });

  const io=new IntersectionObserver(function(entries){
    entries.forEach(function(entry){
      entry.target.classList.toggle("vv-site-visible",entry.isIntersecting);
      entry.target.classList.remove("vv-site-initial");
    });
  },{
    threshold:0.035,
    rootMargin:"-4% 0px -4% 0px"
  });

  items.forEach(function(el){io.observe(el)});
});

/* V136 — fade using the site's real HTML structure.
   This site intentionally has sections directly under <body>, not <main>.
   Every meaningful child gets a bidirectional fade; hero photos remain
   untouched, while hero text/CTA and footer content participate. */
document.addEventListener("DOMContentLoaded",function(){
  if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  if(!("IntersectionObserver" in window))return;

  const set=new Set();
  const add=el=>{
    if(!el)return;
    if(el.closest(".nav"))return;
    if(el.closest(".gallery-modal"))return;
    if(el.classList.contains("hero-slides"))return;
    if(el.classList.contains("hero-slide"))return;
    if(el.querySelector(".hero-slide") && el.classList.contains("hero-slideshow"))return;
    set.add(el);
  };

  /* Homepage hero: text and controls, never the photograph. */
  document.querySelectorAll(
    ".hero-slideshow .hero-content > *, .hero-slideshow .hero-content"
  ).forEach(add);

  /* Every page-level section and its meaningful direct/near-direct content. */
  document.querySelectorAll("body > section:not(.hero-slideshow)").forEach(section=>{
    add(section);
    section.querySelectorAll(
      ":scope > *, :scope > * > *, :scope > * > * > *"
    ).forEach(add);
  });

  /* Footer — explicitly every content element, including logo/images/text. */
  document.querySelectorAll("footer, footer *").forEach(el=>{
    if(el.tagName==="IMG" || el.tagName==="A" || el.tagName==="P" ||
       el.tagName==="SPAN" || /^H[1-6]$/.test(el.tagName) ||
       el.tagName==="DIV" || el.tagName==="SVG"){
      add(el);
    }
  });

  /* Other standalone page content not wrapped in sections. */
  document.querySelectorAll("body > .page-section, body > .section, body > .content-section")
    .forEach(add);

  const items=Array.from(set);
  items.forEach(el=>el.classList.add("vv-v136-fade"));

  const io=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      entry.target.classList.toggle("vv-v136-visible",entry.isIntersecting);
    });
  },{
    threshold:0.01,
    rootMargin:"0px"
  });

  items.forEach(el=>io.observe(el));
});
