/* A tiny glowing wire-frame hummingbird that sits on a cloud, then flies to the next. */
(function () {
  var box = document.querySelector('.stairs');
  if (!box) return;
  var clouds = [].slice.call(box.children);
  var bird = document.createElement('div');
  bird.className = 'hbird';
  bird.setAttribute('aria-hidden', 'true');
  bird.innerHTML =
    '<svg viewBox="0 0 200 160" fill="none" stroke="#d4ff3f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">' +
    '<defs><radialGradient id="hbGlow" cx="55%" cy="35%" r="70%"><stop offset="0" stop-color="#eaff6a" stop-opacity=".95"/><stop offset=".55" stop-color="#5cf03c" stop-opacity=".85"/><stop offset="1" stop-color="#0b7a2c" stop-opacity=".9"/></radialGradient></defs>' +
    '<g class="wing far" opacity=".6"><path d="M112 78C104 50 92 30 74 16C76 40 84 66 100 88Z" fill="url(#hbGlow)"/><path d="M106 82L76 20M104 84L80 36M103 86L85 52" stroke-width="2"/></g>' +
    /* tail */
    '<path d="M82 112L36 150L48 150L24 156L76 100Z" fill="url(#hbGlow)"/><path d="M80 108L32 152M78 104L40 134" stroke-width="2"/>' +
    /* body and head */
    '<path d="M74 104C84 86 104 72 126 62C130 42 156 36 166 52L170 58C168 70 160 74 154 80C152 102 134 120 106 122C90 122 74 116 74 104Z" fill="url(#hbGlow)"/>' +
    '<path d="M80 104L106 88L126 62L142 76L154 80L130 92L106 88L112 112L130 92L142 76L166 52L146 50L142 76M80 104L112 112M126 62L130 92" stroke-width="1.3" opacity=".75"/>' +
    '<g fill="#fff" stroke="none"><circle cx="80" cy="104" r="2.6"/><circle cx="106" cy="88" r="2.6"/><circle cx="126" cy="62" r="2.6"/><circle cx="142" cy="76" r="2.6"/><circle cx="130" cy="92" r="2.6"/><circle cx="112" cy="112" r="2.6"/><circle cx="146" cy="50" r="2.6"/></g>' +
    /* beak, eye, feet */
    '<path d="M168 55L199 50L169 61Z" fill="#f2ffb0"/>' +
    '<circle cx="153" cy="55" r="5" fill="#052b0f"/><circle cx="155" cy="53" r="1.6" fill="#fff" stroke="none"/>' +
    '<path d="M100 121L98 128M114 121L114 128M93 128H103M109 128H119" stroke-width="3"/>' +
    '<g class="wing near"><path d="M122 80C106 46 76 18 24 6C36 38 62 72 100 100Z" fill="url(#hbGlow)"/><path d="M116 84L28 9M112 88L36 26M108 92L47 43M105 95L60 60M103 98L76 75" stroke-width="2"/></g>' +
    '</svg>';
  box.appendChild(bird);

  // perch: the upper left shoulder of each cloud, where the feet rest
  function spot(i) {
    var c = clouds[i];
    return { x: c.offsetLeft + c.offsetWidth * 0.13, y: c.offsetTop + c.offsetHeight * 0.3 };
  }
  var SIT = 2600, FLY = 1500, facing = 1;
  function draw(x, y, tilt) {
    var w = bird.offsetWidth, h = bird.offsetHeight;
    bird.style.transform = 'translate3d(' + (x - w * 0.52) + 'px,' + (y - h * 0.8) + 'px,0) perspective(300px) rotateY(' + (facing > 0 ? 0 : 180) + 'deg) rotate(' + tilt + 'deg)';
  }
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) {
    var p = spot(0); bird.classList.add('sit'); draw(p.x, p.y, 0); bird.style.opacity = 1; return;
  }
  var start = null;
  function frame(now) {
    if (start === null) start = now;
    var t = now - start, leg = Math.floor(t / (SIT + FLY)), k = t % (SIT + FLY);
    var from = spot(leg % clouds.length), to = spot((leg + 1) % clouds.length);
    // ride the cloud's own gentle float while sitting
    var lift = function (i) { return parseFloat((getComputedStyle(clouds[i]).translate.split(' ')[1]) || 0); };
    bird.classList.toggle('sit', k < SIT);
    if (k < SIT) {
      facing = 1;
      draw(from.x, from.y + lift(leg % clouds.length), 0);
    } else {
      var u = (k - SIT) / FLY, e = u * u * (3 - 2 * u), arc = Math.sin(Math.PI * e);
      facing = to.x >= from.x ? 1 : -1;
      draw(from.x + (to.x - from.x) * e - arc * 24, from.y + (to.y - from.y) * e - arc * 38, -14 * Math.cos(Math.PI * e) * arc);
    }
    requestAnimationFrame(frame);
  }
  // wait for the clouds to land first
  setTimeout(function () { bird.style.opacity = 1; requestAnimationFrame(frame); }, 2600);
})();
