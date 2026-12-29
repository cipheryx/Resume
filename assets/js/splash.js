// Boot-sequence splash: terminal handshake log, then the name decodes.
// Plays once per tab session. Skippable with Esc or the button. Respects reduced-motion.
(function () {
  const KEY = "splash-seen-v2";
  const DEBUG = /[?&]splash=(replay|freeze)/.exec(location.search);
  if (!DEBUG && sessionStorage.getItem(KEY)) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    sessionStorage.setItem(KEY, "1");
    return;
  }
  if (!DEBUG) sessionStorage.setItem(KEY, "1");

  const NAME = "ELDOR NABIJONOV";
  const TAGLINE = "Offensive security researcher";
  const LINES = [
    { text: "> resolve cipheryx.dev \u2192 10.42.0.17", tail: " \u2713", tailClass: "ok" },
    { text: "> handshake tls1.3 \u00b7 x25519:aes-256-gcm", tail: " \u2713", tailClass: "ok" },
    { text: "> cert sha256 9f:a1:7c:\u2026:0e", tail: " verified", tailClass: "ok" },
    { text: "> session established", tail: "", tailClass: "" },
    {
      text: "> identify role=",
      pill: "offensive_security_researcher",
      tailText: " org=cipheryx clearance=public",
    },
  ];
  const SCRAMBLE = "01@#$%&*+-<>?/\\|ABCDEF".split("");

  const root = document.createElement("div");
  root.className = "splash";
  root.setAttribute("aria-hidden", "true");
  root.innerHTML = `
    <div class="splash-grid"></div>
    <div class="splash-scan"></div>
    <div class="splash-stage">
      <ol class="splash-boot"></ol>
      <h1 class="splash-name" aria-label="${NAME}"></h1>
      <p class="splash-sub"><span class="splash-sub-text"></span><b class="splash-sub-caret"></b></p>
    </div>
    <button class="splash-skip" type="button">skip <kbd>esc</kbd></button>
  `;
  document.body.appendChild(root);
  document.documentElement.classList.add("splash-locked");

  const bootEl = root.querySelector(".splash-boot");
  const nameEl = root.querySelector(".splash-name");
  const subEl = root.querySelector(".splash-sub-text");
  const subCaret = root.querySelector(".splash-sub-caret");
  const skipBtn = root.querySelector(".splash-skip");

  // Build name letters as individual spans
  const letters = [...NAME].map((ch) => {
    const s = document.createElement("span");
    if (ch === " ") {
      s.className = "splash-name-gap";
      s.textContent = "\u00a0";
    } else {
      s.className = "splash-name-ch";
      s.textContent = "\u00a0";
      s.dataset.target = ch;
    }
    nameEl.appendChild(s);
    return s;
  });

  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  // Type a string into an element, char by char
  async function typeInto(el, text, perChar) {
    for (const ch of text) {
      el.textContent += ch;
      await wait(perChar);
    }
  }

  // Build and type one log line, then settle its tail
  async function typeLine(def) {
    const li = document.createElement("li");
    bootEl.appendChild(li);
    const body = document.createElement("span");
    body.className = "splash-boot-body";
    li.appendChild(body);
    await typeInto(body, def.text, 14);

    if (def.pill) {
      const pill = document.createElement("mark");
      pill.className = "splash-pill";
      pill.textContent = def.pill;
      li.appendChild(pill);
      await wait(120);
      if (def.tailText) {
        const tail = document.createElement("span");
        tail.className = "splash-boot-tail";
        li.appendChild(tail);
        await typeInto(tail, def.tailText, 12);
      }
    } else if (def.tail) {
      const tail = document.createElement("b");
      tail.className = `splash-boot-tail is-${def.tailClass || ""}`;
      li.appendChild(tail);
      await wait(90);
      await typeInto(tail, def.tail, 20);
    }
  }

  // Blinking cursor at end of log while the name resolves
  function cursor(el) {
    const c = document.createElement("span");
    c.className = "splash-cursor";
    el.appendChild(c);
    return () => c.remove();
  }

  // Scramble reveal for one letter
  function revealLetter(span) {
    return new Promise((resolve) => {
      const target = span.dataset.target;
      if (!target) return resolve();
      span.classList.add("is-scramble");
      let ticks = 0;
      const total = 8;
      const int = setInterval(() => {
        ticks++;
        if (ticks >= total) {
          clearInterval(int);
          span.textContent = target;
          span.classList.remove("is-scramble");
          span.classList.add("is-locked");
          setTimeout(() => span.classList.remove("is-locked"), 280);
          resolve();
        } else {
          span.textContent = SCRAMBLE[(Math.random() * SCRAMBLE.length) | 0];
        }
      }, 22);
    });
  }

  let ended = false;
  const done = () => {
    if (ended) return;
    ended = true;
    root.classList.add("is-out");
    document.documentElement.classList.remove("splash-locked");
    setTimeout(() => root.remove(), 600);
    document.removeEventListener("keydown", onKey);
  };
  const onKey = (e) => {
    if (e.key === "Escape") done();
  };
  skipBtn.addEventListener("click", done);
  document.addEventListener("keydown", onKey);

  // ─── sequence ───
  (async () => {
    await wait(180);
    // Type all boot lines with a small gap between each start
    for (let i = 0; i < LINES.length; i++) {
      typeLine(LINES[i]); // run concurrently so later lines don't wait on earlier tail-typing
      await wait(i < 3 ? 330 : 360);
      if (ended) return;
    }
    await wait(180);
    if (ended) return;
    const killCursor = cursor(bootEl.lastElementChild || bootEl);

    // Name reveal, per-letter, with slight overlap
    const promises = [];
    for (let i = 0; i < letters.length; i++) {
      promises.push(revealLetter(letters[i]));
      await wait(48);
      if (ended) return;
    }
    await Promise.all(promises);
    killCursor();
    if (ended) return;

    // Tagline types in
    await wait(120);
    subCaret.classList.add("is-on");
    for (const ch of TAGLINE) {
      subEl.textContent += ch;
      await wait(18);
      if (ended) return;
    }
    await wait(140);
    subCaret.classList.remove("is-on");

    // Hold, then fade
    await wait(700);
    if (DEBUG && DEBUG[1] === "freeze") return;
    done();
  })();

  // Absolute safety net: never stay longer than 5s
  if (!(DEBUG && DEBUG[1] === "freeze")) setTimeout(done, 5000);
})();
