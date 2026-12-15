/* LINEARK home-screen app. Opened from the home screen it goes straight into the dashboard;
   opened in a browser it shows how to add it. It installs with the LINEARK icon; Night City is picked later in the dashboard (Me → Profile → App icon). */
(function () {
  var EXEC = (window.LK_EXEC || '').trim(), ok = /^https:\/\/script\.google\.com\/[\w.\/-]*\/s\/[\w-]+\/exec$/.test(EXEC);   /* any Apps Script web app link: /macros/s/…, /a/macros/<domain>/s/… or /a/<domain>/macros/s/… */
  var skin = document.documentElement.getAttribute('data-icon') === 'nc' ? 'nightcity' : 'lineark', ua = navigator.userAgent;
  if (skin === 'nightcity') { document.body.className = 'nc'; document.querySelectorAll('img[src*="lineark-512"]').forEach(function (i) { i.src = i.src.replace('lineark-512', 'nightcity-512'); }); }
  var ios = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var android = /Android/i.test(ua), mobile = ios || android || /Mobile/i.test(ua);
  var standalone = window.matchMedia('(display-mode: standalone)').matches || window.matchMedia('(display-mode: fullscreen)').matches || navigator.standalone === true;
  var $ = function (id) { return document.getElementById(id); };
  /* outside accounts (Gmail etc.): their invite link opens this page with ?guest=…; the app keeps it and passes it on every time,
     so Google's monthly key change never locks them out. Company accounts keep the company-only sign-in. */
  var st = function (k, v) { try { if (v === undefined) return localStorage.getItem(k) || ''; if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} return ''; };
  var gm = /[?&]guest=([A-Za-z0-9]{30,})/.exec(location.search); if (gm) { st('lk-guest', gm[1]); st('lk-acct', 'guest'); }
  var tok = st('lk-guest'), guest = st('lk-acct') === 'guest' && !!tok;
  var domain = (/\/a\/(?:macros\/)?([^/]+)\//.exec(EXEC) || [])[1] || '';
  var PLAIN = EXEC.replace(/\/a\/macros\/[^/]+\/s\//, '/macros/s/').replace(/\/a\/[^/]+\/macros\//, '/macros/');   /* any Google account can sign in here */
  var base = function () { return guest ? PLAIN : EXEC; };
  var url = function (mode) { return base() + '?app=' + mode + '&skin=' + (skin === 'nightcity' ? 'nc' : 'lk') + (guest ? '&guest=' + tok : ''); };
  var webUrl = function () { return base() + (guest ? '?guest=' + tok : ''); };
  /* iPhone keeps a home-screen app's storage apart from Safari's: for a guest, the app starts from this exact address (with the invite) */
  if (gm && ios) { var ml = document.querySelector('link[rel="manifest"]'); if (ml) ml.parentNode.removeChild(ml); }
  function setIcon(k) { try { localStorage.setItem('lk-icon', k); } catch (e) {}
    var nc = k === 'nc', l = document.querySelector('link[rel="manifest"]'); if (l) l.href = nc ? 'manifest-nc.webmanifest' : 'manifest.webmanifest';
    var a = document.querySelector('link[rel="apple-touch-icon"]'); if (a) a.href = 'icons/' + (nc ? 'nightcity' : 'lineark') + '-apple-180.png'; }
  if ('serviceWorker' in navigator) navigator.serviceWorker.register(document.body.dataset.up + 'sw.js').catch(function () {});

  // ---- opened from the home screen: into the dashboard
  if (standalone) {
    $('launch').hidden = false;
    if (!ok) { $('launch-msg').textContent = 'The dashboard address isn’t set yet. Ask Jeremy.'; return; }
    if (ios) { location.replace(url('ios')); return; }   // iPhone/iPad: Google sign-in only works when the dashboard is the page itself
    // Android: the dashboard inside the app window (no browser bar). If it can't load here (not signed in to Google yet), offer to open it directly.
    var f = document.createElement('iframe'); f.className = 'app'; f.src = url('android'); f.allow = 'clipboard-read; clipboard-write; fullscreen; geolocation'; f.title = 'LINEARK';
    var ready = false; window.addEventListener('message', function (e) { var o = String(e.origin || '');
      if (!(/\.googleusercontent\.com$/.test(o) || o === 'https://script.google.com') || !e.data) return;
      if (e.data.lk === 'ready') { ready = true; $('launch').hidden = true; }
      if (e.data.lk === 'icon' && /^(nc|lk)$/.test(e.data.v)) { setIcon(e.data.v); try { e.source.postMessage({ lk: 'icon-ok', v: e.data.v }, e.origin); } catch (x) {} } });
    document.body.appendChild(f);
    setTimeout(function () { if (ready) return; $('launch-msg').textContent = 'Still loading. If it doesn’t open, sign in to Google in Chrome first, or open it directly.'; var b = $('launch-go'); b.hidden = false; b.onclick = function () { location.href = url('android'); }; }, 14000);
    return;
  }

  // ---- opened in a browser: how to add it
  if (gm && ok && !mobile) { location.replace(webUrl()); return; }   /* a guest's invite on a computer: straight into the dashboard */
  $('install').hidden = false;
  var web = $('open-web'); if (ok) web.href = webUrl(); else web.parentNode.hidden = true;
  /* which kind of account signs in on this phone */
  var acc = document.createElement('p'); acc.className = 'note center acct'; web.parentNode.parentNode.insertBefore(acc, web.parentNode);
  function drawAcct() { acc.innerHTML = guest ? 'Signing in with <b>your own email</b> (from your invite link).' + (domain ? ' <a href="#" id="acct-sw">Use a @' + domain + ' account instead</a>' : '')
      : (domain ? 'Sign in with your <b>@' + domain + '</b> Google account. Outside email? Open the invite link you were sent, on this device.' : '');
    var sw = $('acct-sw'); if (sw) sw.onclick = function (e) { e.preventDefault(); st('lk-acct', null); st('lk-guest', null); guest = false; tok = ''; web.href = webUrl(); drawAcct(); }; }
  drawAcct();
  var steps = $('steps'), deferred = null;
  var ic = function (t) { return '<span class="ico">' + t + '</span>'; };
  function draw() {
    var h = '<h2>Add it to your home screen</h2>';
    if (ios) {
      var safari = !/CriOS|FxiOS|EdgiOS/.test(ua);
      h += '<ol>' + (safari ? '' : '<li>For the smoothest setup, open this page in <b>Safari</b>.</li>') +
        '<li>Tap ' + ic('<svg width="15" height="18" viewBox="0 0 15 18" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M7.5 1v11M3.5 5l4-4 4 4M2 8.5H1V17h13V8.5h-1"/></svg>') + ' <b>Share</b> (bottom of the screen, or top right on iPad).</li>' +
        '<li>Scroll down and tap <b>Add to Home Screen</b>.</li><li>Tap <b>Add</b>. Open LINEARK from your home screen and sign in to Google once.</li></ol>';
    } else if (android) {
      h += deferred ? '<button class="btn" id="inst">Install LINEARK</button><p class="note">Adds the app to your home screen and app drawer.</p>' :
        '<ol><li>Tap ' + ic('⋮') + ' at the top right of Chrome.</li><li>Tap <b>Add to Home screen</b> (or <b>Install app</b>).</li><li>Tap <b>Install</b>. Make sure you’re signed in to Google in Chrome with ' + (guest ? 'the Google account for your email' : 'your work account') + '.</li></ol>';
    } else {
      h += '<p class="note" style="margin-top:0">Open this page on your phone: scan the code with the camera.</p><div class="qr" id="qr"></div>' +
        '<p class="note">On a computer, Chrome and Edge can install it too: click the install icon in the address bar.</p>' + (deferred ? '<button class="btn" id="inst">Install on this computer</button>' : '');
    }
    steps.innerHTML = h.replace(/<li>([\s\S]*?)<\/li>/g, '<li><span>$1</span></li>');
    var b = $('inst'); if (b) b.onclick = function () { deferred.prompt(); deferred.userChoice.then(function () { deferred = null; draw(); }); };
    var q = $('qr'); if (q) qr(q, location.href.split('#')[0].split('?')[0]);
  }
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; draw(); });
  window.addEventListener('appinstalled', function () { steps.innerHTML = '<h2>Installed</h2><p class="note" style="margin-top:0">Open LINEARK from your home screen.</p>'; });
  draw();

  // QR code for desktop visitors (small library from cdnjs; skipped if it can't load)
  function qr(el, text) { var s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js';
    s.onload = function () { try { new window.QRCode(el, { text: text, width: 180, height: 180, correctLevel: window.QRCode.CorrectLevel.M }); } catch (e) { el.hidden = true; } };
    s.onerror = function () { el.innerHTML = '<p class="note">' + text + '</p>'; }; document.head.appendChild(s); }
})();
