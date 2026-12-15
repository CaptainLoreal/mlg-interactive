/* Digital Lab: video player for files on our own server.
 *
 * Markup: <a class="dl-video" data-video data-title="..." href="assets/video/NAME.mp4">
 * Nothing of the video loads before the click. No third party is involved.
 * When the video ends the poster comes back. Without JavaScript the link
 * simply opens the file. New videos: run scripts/mp4_faststart.py first.
 */
(function () {
  var DE = document.documentElement.lang.slice(0, 2) === 'de';
  var T = DE
    ? { play: 'Abspielen', pause: 'Pause', mute: 'Ton aus', unmute: 'Ton an', full: 'Vollbild', seek: 'Position im Video' }
    : { play: 'Play', pause: 'Pause', mute: 'Mute', unmute: 'Unmute', full: 'Full screen', seek: 'Position in video' };
  var ICON = {
    play: '<path d="M8 5.5v13L18.5 12z" fill="currentColor"/>',
    pause: '<path d="M8 6v12M16 6v12"/>',
    sound: '<path d="M4 9.5v5h3.5L12 18.500V5.500L7.500 9.500z" fill="currentColor"/><path d="M15.500 9a4.200 4.200 0 010 6M18 6.500a7.800 7.800 0 010 11"/>',
    muted: '<path d="M4 9.5v5h3.5L12 18.500V5.500L7.500 9.500z" fill="currentColor"/><path d="M16 9.500l5 5M21 9.500l-5 5"/>',
    full: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>'
  };
  function setIcon(b, name, label) {
    b.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[name] + '</svg>';
    b.setAttribute('aria-label', label);
  }
  function button(name, label) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'dl-bar__btn';
    setIcon(b, name, label);
    return b;
  }
  function clock(s) { s = Math.floor(s || 0); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }

  function open(a) {
    var wrap = document.createElement('div'), box = document.createElement('div'), v = document.createElement('video');
    wrap.className = 'dl-player';
    box.className = 'dl-video';
    v.playsInline = true;
    v.preload = 'auto';
    v.setAttribute('aria-label', a.dataset.title);
    v.src = a.href;
    box.appendChild(v);

    var bar = document.createElement('div');
    bar.className = 'dl-bar';
    var play = button('pause', T.pause), sound = button('sound', T.mute), full = button('full', T.full);
    var seek = document.createElement('input');
    seek.type = 'range'; seek.min = 0; seek.max = 1000; seek.value = 0;
    seek.className = 'dl-bar__seek';
    seek.setAttribute('aria-label', T.seek);
    var time = document.createElement('span');
    time.className = 'dl-bar__time';
    time.textContent = '0:00';
    [play, seek, time, sound, full].forEach(function (el) { bar.appendChild(el); });
    wrap.appendChild(box);
    wrap.appendChild(bar);
    a.replaceWith(wrap);

    function inFull() { return document.fullscreenElement || document.webkitFullscreenElement; }
    function leaveFull() { (document.exitFullscreen || document.webkitExitFullscreen).call(document); }
    function paint() {
      var d = v.duration || 0;
      seek.value = d ? v.currentTime / d * 1000 : 0;
      seek.style.setProperty('--p', seek.value / 10 + '%');
      time.textContent = clock(v.currentTime) + ' / ' + clock(d);
      seek.setAttribute('aria-valuetext', time.textContent);
    }
    function toggle() { if (v.paused) v.play(); else v.pause(); }
    play.addEventListener('click', toggle);
    v.addEventListener('click', toggle);
    v.addEventListener('play', function () {
      setIcon(play, 'pause', T.pause);
      document.querySelectorAll('.dl-player video').forEach(function (o) { if (o !== v) o.pause(); });   // one at a time
    });
    v.addEventListener('pause', function () { setIcon(play, 'play', T.play); });
    v.addEventListener('timeupdate', paint);
    v.addEventListener('loadedmetadata', paint);
    v.addEventListener('ended', function () {
      if (inFull()) leaveFull();
      if (v.webkitDisplayingFullscreen) v.webkitExitFullscreen();
      wrap.replaceWith(a);
    });
    v.addEventListener('error', function () { location.href = a.href; });
    seek.addEventListener('input', function () {
      if (v.duration) { v.currentTime = seek.value / 1000 * v.duration; paint(); }
    });
    sound.addEventListener('click', function () {
      v.muted = !v.muted;
      setIcon(sound, v.muted ? 'muted' : 'sound', v.muted ? T.unmute : T.mute);
    });
    full.addEventListener('click', function () {
      var go = wrap.requestFullscreen || wrap.webkitRequestFullscreen;
      if (inFull()) leaveFull();
      else if (go) go.call(wrap);
      else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen();   // iPhone
    });
    var started = v.play();
    if (started) started.catch(function () {});   // refused: the play button still works
    play.focus({ preventScroll: true });
  }

  document.querySelectorAll('a.dl-video[data-video]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;   // let "open in new tab" work
      e.preventDefault();
      open(a);
    });
  });
})();
