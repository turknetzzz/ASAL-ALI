(function () {
  "use strict";

  // Local browser time: 17 December 2026 at 00:00.
  // This is intentionally independent of jQuery and the decorative heart animation.
  var startDate = new Date(2026, 11, 17, 0, 0, 0);

  function persian(value) {
    return String(value).replace(/\d/g, function (digit) {
      return "۰۱۲۳۴۵۶۷۸۹"[digit];
    });
  }

  function updateCounter() {
    var now = new Date();
    var diff = now.getTime() - startDate.getTime();
    var note = document.getElementById("counterNote");
    var ids = ["days", "hours", "minutes", "seconds"];

    if (diff < 0) {
      ids.forEach(function (id) {
        var node = document.getElementById(id);
        if (node) node.textContent = "۰۰";
      });
      if (note) note.textContent = "شمارش معکوس تا شروع یک آشنایی قشنگ...";
      return;
    }

    var totalSeconds = Math.floor(diff / 1000);
    var days = Math.floor(totalSeconds / 86400);
    var hours = Math.floor((totalSeconds % 86400) / 3600);
    var minutes = Math.floor((totalSeconds % 3600) / 60);
    var seconds = totalSeconds % 60;

    var values = [days, hours, minutes, seconds];
    values.forEach(function (value, index) {
      var node = document.getElementById(ids[index]);
      if (node) node.textContent = persian(index === 0 ? value : String(value).padStart(2, "0"));
    });

    if (note) note.textContent = "هر ثانیه، یک خاطره‌ی تازه... ❤️";
  }


  function setupFlowerHeart() {
    var canvas = document.getElementById("flowerHeart");
    if (!canvas) return;
    var ctx = canvas.getContext("2d");
    var points = [];
    var colors = ["#f4b4c5", "#e88ba9", "#d75b82", "#f6d5bd", "#c98ab2", "#e9c58f", "#fff0df"];
    var width = 0, height = 0, dpr = 1, started = 0;

    function heartPoint(t) {
      // Classic heart curve, scaled to leave breathing room around the timer.
      var x = 16 * Math.pow(Math.sin(t), 3);
      var y = -(13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t));
      return { x: width / 2 + x * Math.min(width / 38, height / 35),
               y: height / 2 + y * Math.min(width / 38, height / 35) };
    }
    function makePoints() {
      points = [];
      var count = 112;
      for (var i = 0; i < count; i++) {
        var p = heartPoint((Math.PI * 2 * i) / count);
        points.push({x:p.x, y:p.y, color:colors[Math.floor(Math.random()*colors.length)],
          size:3.4 + Math.random()*2.2, rotation:Math.random()*Math.PI*2,
          petals:8 + Math.floor(Math.random()*4), delay:i*24});
      }
    }
    function flower(p, progress) {
      var ctx2 = ctx, scale = Math.max(.15, Math.min(1, progress));
      ctx2.save();
      ctx2.translate(p.x,p.y);
      ctx2.rotate(p.rotation);
      ctx2.scale(scale,scale);
      ctx2.lineWidth = .7;
      ctx2.strokeStyle = "rgba(91,48,59,.42)";
      ctx2.fillStyle = p.color;
      for (var k=0;k<p.petals;k++) {
        ctx2.rotate((Math.PI*2)/p.petals);
        ctx2.beginPath();
        ctx2.ellipse(0,-p.size*.95,p.size*.42,p.size*.95,0,0,Math.PI*2);
        ctx2.fill(); ctx2.stroke();
      }
      ctx2.beginPath(); ctx2.arc(0,0,p.size*.24,0,Math.PI*2);
      ctx2.fillStyle="#d6a35c"; ctx2.fill();
      ctx2.restore();
    }
    function resize() {
      var rect=canvas.getBoundingClientRect();
      width=rect.width; height=rect.height;
      dpr=Math.min(window.devicePixelRatio||1,2);
      canvas.width=Math.round(width*dpr); canvas.height=Math.round(height*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);
      makePoints(); started=performance.now(); draw(started);
    }
    function draw(now) {
      ctx.clearRect(0,0,width,height);
      var elapsed=now-started;
      points.forEach(function(p) {
        var amount=(elapsed-p.delay)/430;
        if(amount>0) flower(p,Math.min(1,amount));
      });
      if(elapsed < points.length*24+500) requestAnimationFrame(draw);
      else {
        // Gentle breathing shimmer after the heart has fully blossomed.
        ctx.save(); ctx.globalAlpha=.10+.04*Math.sin(now/650);
        points.forEach(function(p){flower(p,1);}); ctx.restore();
        requestAnimationFrame(function(t){
          ctx.clearRect(0,0,width,height);
          ctx.save(); ctx.globalAlpha=.94+.06*Math.sin(t/800);
          points.forEach(function(p){flower(p,1);}); ctx.restore();
          requestAnimationFrame(drawIdle);
        });
      }
    }
    function drawIdle(t) {
      ctx.clearRect(0,0,width,height);
      ctx.save(); ctx.globalAlpha=.94+.06*Math.sin(t/800);
      points.forEach(function(p){flower(p,1);}); ctx.restore();
      requestAnimationFrame(drawIdle);
    }
    if ("ResizeObserver" in window) {
      var observer = new ResizeObserver(resize); observer.observe(canvas);
    } else { window.addEventListener("resize", resize); }
    resize();
  }

  function setupSecretPhoto() {
    var openButton = document.getElementById("secretHeart");
    var closeButton = document.getElementById("closePhoto");
    var modal = document.getElementById("photoModal");
    if (!openButton || !closeButton || !modal) return;

    function openModal() {
      modal.classList.add("is-open");
      modal.setAttribute("aria-hidden", "false");
      document.body.classList.add("modal-open");
      closeButton.focus();
    }
    function closeModal() {
      modal.classList.remove("is-open");
      modal.setAttribute("aria-hidden", "true");
      document.body.classList.remove("modal-open");
      openButton.focus();
    }

    openButton.addEventListener("click", openModal);
    closeButton.addEventListener("click", closeModal);
    modal.addEventListener("click", function (event) {
      if (event.target === modal) closeModal();
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && modal.classList.contains("is-open")) closeModal();
    });
  }

  function setupMusic() {
    var button = document.getElementById("playMusic");
    var song = document.getElementById("mySong");
    var label = document.getElementById("musicLabel");
    if (!button || !song || !label) return;

    button.addEventListener("click", function () {
      if (song.paused) {
        song.play().then(function () {
          label.textContent = "توقف موسیقی";
        }).catch(function () {
          label.textContent = "موسیقی در دسترس نیست";
        });
      } else {
        song.pause();
        label.textContent = "پخش موسیقی";
      }
    });
    song.addEventListener("ended", function () {
      label.textContent = "پخش موسیقی";
    });
  }

  function init() {
    updateCounter();
    window.setInterval(updateCounter, 1000);
    setupFlowerHeart();
    setupSecretPhoto();
    setupMusic();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
}());
