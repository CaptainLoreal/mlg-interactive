/* Digital Lab: click-to-load YouTube player with our own controls.
 *
 * Markup: <a class="dl-video dl-video--noted" data-yt="ID" data-title="..."
 *            aria-describedby="NOTE_ID" href="https://youtu.be/ID">
 * Nothing is requested from YouTube before the click. YouTube's control bar is
 * switched off (controls=0); what its player still shows on hover or pause
 * (title, logo) must not be covered, per YouTube's terms. Our bar therefore
 * sits below the picture, never on top of it. When the video ends the poster
 * comes back, so YouTube's end screen with suggestions never shows.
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
  var api;
  function loadApi() {
    return api || (api = new Promise(function (ok, fail) {
      window.onYouTubeIframeAPIReady = function () { ok(window.YT); };
      var s = document.createElement('script');
      s.src = 'https://www.youtube.com/iframe_api';
      s.onerror = fail;
      document.head.appendChild(s);
    }));
  }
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
    var note = document.getElementById(a.getAttribute('aria-describedby'));
    var wrap = document.createElement('div'), box = document.createElement('div'), slot = document.createElement('div');
    wrap.className = 'dl-player';
    box.className = 'dl-video';
    box.appendChild(slot);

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
    [play, seek, time, sound].forEach(function (el) { bar.appendChild(el); });
    if (wrap.requestFullscreen || wrap.webkitRequestFullscreen) bar.appendChild(full);
    wrap.appendChild(box);
    wrap.appendChild(bar);
    a.replaceWith(wrap);
    if (note) note.hidden = true;

    var player, timer, dragging = false, muted = false;
    function close() {
      clearInterval(timer);
      if (document.fullscreenElement === wrap) document.exitFullscreen();
      wrap.replaceWith(a);
      if (note) note.hidden = false;
      if (player && player.destroy) player.destroy();
    }
    function paint() {
      if (!player || !player.getDuration) return;
      var d = player.getDuration(), t = dragging ? seek.value / 1000 * d : player.getCurrentTime();
      if (!dragging && d) seek.value = t / d * 1000;
      seek.style.setProperty('--p', seek.value / 10 + '%');
      seek.setAttribute('aria-valuetext', clock(t) + ' / ' + clock(d));
      time.textContent = clock(t) + ' / ' + clock(d);
    }
    play.addEventListener('click', function () {
      if (!player || !player.getPlayerState) return;
      if (player.getPlayerState() === 1) player.pauseVideo(); else player.playVideo();
    });
    sound.addEventListener('click', function () {
      if (!player || !player.mute) return;
      muted = !muted;
      if (muted) player.mute(); else player.unMute();
      setIcon(sound, muted ? 'muted' : 'sound', muted ? T.unmute : T.mute);
    });
    full.addEventListener('click', function () {
      if (document.fullscreenElement || document.webkitFullscreenElement) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      else (wrap.requestFullscreen || wrap.webkitRequestFullscreen).call(wrap);
    });
    seek.addEventListener('input', function () { dragging = true; paint(); });
    seek.addEventListener('change', function () {
      if (player && player.seekTo) player.seekTo(seek.value / 1000 * player.getDuration(), true);
      dragging = false;
    });

    loadApi().then(function (YT) {
      player = new YT.Player(slot, {
        host: 'https://www.youtube-nocookie.com',
        videoId: a.dataset.yt,
        playerVars: { autoplay: 1, controls: 0, rel: 0, iv_load_policy: 3, fs: 0, origin: location.origin },
        events: {
          onReady: function () {
            player.getIframe().title = a.dataset.title;
            player.playVideo();
            timer = setInterval(paint, 250);
            play.focus({ preventScroll: true });
          },
          onStateChange: function (e) {
            if (e.data === 0) return close();
            var on = e.data === 1 || e.data === 3;
            setIcon(play, on ? 'pause' : 'play', on ? T.pause : T.play);
          }
        }
      });
    }, function () { location.href = a.href; });
  }

  document.querySelectorAll('a.dl-video[data-yt]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;   // let "open in new tab" work
      e.preventDefault();
      open(a);
    });
  });
})();
