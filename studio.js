const screens = Array.from(document.querySelectorAll('main > section'));
const missions = screens.filter(screen => /^m\d{2}$/.test(screen.id));
function route() {
  const screen = screens.find(item => item.id === location.hash.slice(1)) || screens[0];
  for (const item of screens) {
    if (item !== screen && !item.hidden) {
      item.querySelectorAll('video').forEach(video => video.pause());
    }
    item.hidden = item !== screen;
  }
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
