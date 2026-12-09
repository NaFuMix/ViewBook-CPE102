
(function(){
var P='cpe102-ig:';
function g(k){try{return localStorage.getItem(P+k)}catch(e){return null}}
function s(k,v){try{localStorage.setItem(P+k,v);return true}catch(e){return false}}
var tt=document.getElementById('toast'),tm;
function toast(m){tt.textContent=m;tt.hidden=false;clearTimeout(tm);tm=setTimeout(function(){tt.hidden=true},4200)}
document.querySelectorAll('.ph').forEach(function(el,i){
 var cap=el.getAttribute('data-c')||'',id='img'+i;
 el.insertAdjacentHTML('afterbegin','<input type="file" accept="image/*" aria-label="เลือกรูป '+cap+'"><span class="t"><b>+</b>คลิกหรือลากรูปมาวาง<small>'+cap+'</small></span>');
 function show(src){var im=el.querySelector('img');if(!im){im=document.createElement('img');im.alt=cap;el.appendChild(im)}im.src=src;el.classList.add('has')}
 var v=g(id);if(v)show(v);
 function load(f){
  if(!f||!/^image\//.test(f.type))return;
  var r=new FileReader();
  r.onload=function(){var im=new Image();im.onload=function(){
   var k=Math.min(1,1300/Math.max(im.width,im.height)),c=document.createElement('canvas');
   c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);
   c.getContext('2d').drawImage(im,0,0,c.width,c.height);
   var d=c.toDataURL('image/jpeg',.78);show(d);
   if(!s(id,d))toast('ใส่รูปได้ แต่พื้นที่จำของเบราว์เซอร์เต็ม รูปนี้จะหายเมื่อรีเฟรช');
  };im.src=r.result};
  r.readAsDataURL(f);
 }
 el.querySelector('input').addEventListener('change',function(e){load(e.target.files[0])});
 el.addEventListener('dragover',function(e){e.preventDefault();el.classList.add('drag')});
 el.addEventListener('dragleave',function(){el.classList.remove('drag')});
 el.addEventListener('drop',function(e){e.preventDefault();el.classList.remove('drag');load(e.dataTransfer&&e.dataTransfer.files[0])});
});
document.querySelectorAll('[contenteditable]').forEach(function(el,i){
 var id='txt'+i,v=g(id);if(v)el.textContent=v;
 el.addEventListener('input',function(){s(id,el.textContent)});
 el.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();el.blur()}});
 el.addEventListener('paste',function(e){e.preventDefault();var t=(e.clipboardData||window.clipboardData).getData('text').replace(/\s+/g,' ').trim();document.execCommand('insertText',false,t)});
});
})();

const screens = Array.from(document.querySelectorAll('main > section'));
const missions = screens.filter(screen => /^m\d{2}$/.test(screen.id));
function route() {
  const screen = screens.find(item => item.id === location.hash.slice(1)) || screens[0];
  for (const item of screens) item.hidden = item !== screen;
  const index = missions.indexOf(screen);
  document.querySelector('#pager').hidden = index < 0;
  if (index >= 0) {
    const back = document.querySelector('#back'), forward = document.querySelector('#forward');
    back.href = index ? '#' + missions[index-1].id : '#map';
    forward.href = index + 1 < missions.length ? '#' + missions[index+1].id : '#map';
    back.textContent = index ? '← ก่อนหน้า' : '← สารบัญ';
    forward.textContent = index === missions.length-1 ? 'จบ Mission ✓' : 'ถัดไป →';
  }
  document.querySelectorAll('.mastbar a').forEach(a => {
    if (a.hash === '#' + (index >= 0 ? 'map' : screen.id)) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  window.scrollTo({top:0,behavior:'instant'});
  window.dispatchEvent(new Event('resize'));
}
addEventListener('hashchange',route);
route();