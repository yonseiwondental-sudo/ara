/* 메인 영상 3장면 슬라이드 */
(function(){
  var hero=document.querySelector('.hero');if(!hero)return;
  var slides=[].slice.call(hero.querySelectorAll('.hero__slide'));
  var copies=[].slice.call(hero.querySelectorAll('.hero__copy'));
  var dots=[].slice.call(hero.querySelectorAll('.hero__dots button'));
  var btn=hero.querySelector('.hero__toggle');
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cur=0,paused=reduce,visible=true,timer=null,MIN=6000;
  function vid(i){return slides[i].querySelector('video');}
  function clear(){if(timer){clearTimeout(timer);timer=null;}}
  function setBtn(){btn.dataset.state=paused?'paused':'playing';btn.setAttribute('aria-label',paused?'배경 영상 재생':'배경 영상 정지');hero.classList.toggle('is-paused',paused);}
  function playCur(){
    clear();var v=vid(cur);
    slides.forEach(function(s,i){if(i!==cur){var o=vid(i);try{o.pause();}catch(e){}}});
    if(paused||!visible)return;
    v.onended=function(){go(cur+1);};
    var bar=dots[cur].firstChild,setDur=function(){if(v.duration&&isFinite(v.duration))bar.style.animationDuration=v.duration+'s';};setDur();v.onloadedmetadata=setDur;
    safePlay(v);
    timer=setTimeout(function(){go(cur+1);},12000); /* 영상이 막혀도 넘어가도록 */
  }
  function safePlay(v){try{var p=v.play();if(p&&p.catch)p.catch(function(){});}catch(e){}}
  function go(n){
    n=(n+slides.length)%slides.length;
    if(n!==cur){
      var nv=vid(n);try{nv.currentTime=0;}catch(e){}
      slides[cur].classList.remove('is-on');copies[cur].classList.remove('is-on');copies[cur].setAttribute('aria-hidden','true');
      dots[cur].classList.remove('is-on');dots[cur].setAttribute('aria-selected','false');
      cur=n;
    }
    slides[cur].classList.add('is-on');copies[cur].classList.add('is-on');copies[cur].removeAttribute('aria-hidden');
    dots.forEach(function(d){d.firstChild&&d.firstChild.style&&(d.firstChild.style.animation='none');});
    dots[cur].classList.add('is-on');dots[cur].setAttribute('aria-selected','true');
    void dots[cur].offsetWidth;dots[cur].firstChild.style.animation='';
    playCur();
  }
  dots.forEach(function(d,i){d.addEventListener('click',function(){go(i);});});
  btn.addEventListener('click',function(){paused=!paused;setBtn();if(paused){clear();try{vid(cur).pause();}catch(e){}}else playCur();});
  /* 모바일 좌우 스와이프 */
  var sx=null,sy=0;
  hero.addEventListener('touchstart',function(e){var t=e.touches[0];sx=t.clientX;sy=t.clientY;},{passive:true});
  hero.addEventListener('touchend',function(e){if(sx===null)return;var t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;sx=null;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)go(cur+(dx<0?1:-1));},{passive:true});
  hero.addEventListener('keydown',function(e){if(e.target.closest&&e.target.closest('.hero__dots')){if(e.key==='ArrowRight'){go(cur+1);dots[cur].focus();}if(e.key==='ArrowLeft'){go(cur-1);dots[cur].focus();}}});
  if('IntersectionObserver' in window){new IntersectionObserver(function(en){visible=en[0].isIntersecting;if(visible)playCur();else{clear();try{vid(cur).pause();}catch(e){}}},{threshold:.15}).observe(hero);}
  document.addEventListener('visibilitychange',function(){visible=!document.hidden;if(visible)playCur();else clear();});
  setBtn();go(0);
})();
