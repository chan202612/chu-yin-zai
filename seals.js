(() => {
  const SEALS = [
    { id: "lek", name: "叻", kind: "text" },
    { id: "square", name: "方方", kind: "mascot" },
    { id: "circle", name: "圓圓", kind: "mascot" },
    { id: "triangle", name: "尖尖", kind: "mascot" },
    { id: "star", name: "閃閃", kind: "mascot" },
    { id: "heart", name: "心心", kind: "mascot" },
  ];

  const LEGACY_SEAL = {
    bath: "square",
    veggie: "circle",
  };

  let sealUid = 0;

  function roughFilter(uid) {
    return `
      <defs>
        <filter id="rough-${uid}" x="-14%" y="-14%" width="128%" height="128%">
          <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="2" result="n"/>
          <feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" xChannelSelector="R" yChannelSelector="G"/>
        </filter>
      </defs>
    `;
  }

  function eyes(cx1, cx2, cy, rx = 7.2, ry = 8.2) {
    const pupilY = cy - ry * 0.4;
    const pr = Math.min(rx, ry) * 0.46;
    return `
      <ellipse cx="${cx1}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#fff"/>
      <ellipse cx="${cx2}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#fff"/>
      <circle cx="${cx1}" cy="${pupilY}" r="${pr}" fill="#1b1309"/>
      <circle cx="${cx2}" cy="${pupilY}" r="${pr}" fill="#1b1309"/>
    `;
  }

  // 方方：綠
  function squareSvg(uid) {
    return `
      <svg viewBox="0 0 64 64" width="64" height="64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        ${roughFilter(uid)}
        <g filter="url(#rough-${uid})">
          <path fill="#18ac61" d="
            M12 12 C14 8 22 7 32 8 C42 7 50 9 52 13
            C56 16 57 24 56 32 C57 42 55 50 51 53
            C46 57 38 57 32 56 C22 57 15 55 12 51
            C8 46 7 38 8 32 C7 22 9 15 12 12Z"/>
        </g>
        ${eyes(23, 41, 33)}
      </svg>
    `;
  }

  // 圓圓：黃
  function circleSvg(uid) {
    return `
      <svg viewBox="0 0 64 64" width="64" height="64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        ${roughFilter(uid)}
        <g filter="url(#rough-${uid})">
          <path fill="#ffda1c" d="
            M32 6 C42 6 52 12 56 22 C60 32 58 44 50 52
            C42 58 28 60 18 54 C8 48 4 36 8 24
            C12 12 22 6 32 6Z"/>
        </g>
        ${eyes(23, 41, 32)}
      </svg>
    `;
  }

  // 尖尖：珊瑚橙三角形
  function triangleSvg(uid) {
    return `
      <svg viewBox="0 0 64 64" width="64" height="64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        ${roughFilter(uid)}
        <g filter="url(#rough-${uid})">
          <path fill="#ff7a45" d="
            M32 6
            C36 8 40 14 44 22
            C50 34 56 46 54 52
            C52 56 40 58 32 57
            C24 58 12 56 10 52
            C8 46 14 34 20 22
            C24 14 28 8 32 6Z"/>
        </g>
        ${eyes(23, 41, 40, 6.6, 7.4)}
      </svg>
    `;
  }

  // 閃閃：天空藍・肥潤五角星
  function starSvg(uid) {
    return `
      <svg viewBox="0 0 64 64" width="64" height="64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        ${roughFilter(uid)}
        <g filter="url(#rough-${uid})">
          <path fill="#4db7ff" d="
            M32 6
            C33.5 6 35 16 36.5 22
            C42 20 51 18 54 20
            C56.5 22 51 30 47.5 34
            C51.5 39 56 48 54 51
            C51.5 53.5 41 49.5 36.5 47
            C35 53 33.5 58 32 58
            C30.5 58 29 53 27.5 47
            C23 49.5 12.5 53.5 10 51
            C8 48 12.5 39 16.5 34
            C13 30 7.5 22 10 20
            C13 18 22 20 27.5 22
            C29 16 30.5 6 32 6Z"/>
        </g>
        ${eyes(23.5, 40.5, 32, 6.5, 7.2)}
      </svg>
    `;
  }

  // 心心：粉紅・圓潤肥心
  function heartSvg(uid) {
    return `
      <svg viewBox="0 0 64 64" width="64" height="64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        ${roughFilter(uid)}
        <g filter="url(#rough-${uid})">
          <path fill="#ff5e8a" d="
            M32 58
            C24 52 8 40 7 26
            C6 14 16 6 26 8
            C30 9 32 14 32 18
            C32 14 34 9 38 8
            C48 6 58 14 57 26
            C56 40 40 52 32 58Z"/>
        </g>
        ${eyes(22, 42, 27, 7, 7.8)}
      </svg>
    `;
  }

  const SVG_BUILDERS = {
    square: squareSvg,
    circle: circleSvg,
    triangle: triangleSvg,
    star: starSvg,
    heart: heartSvg,
  };

  function resolveSealId(id) {
    const mapped = LEGACY_SEAL[id] || id;
    return SEALS.some((s) => s.id === mapped) ? mapped : "lek";
  }

  function getSeal(id) {
    const resolved = resolveSealId(id);
    return SEALS.find((s) => s.id === resolved) || SEALS[0];
  }

  function sealMarkup(id, { className = "" } = {}) {
    const seal = getSeal(id);
    const classes = ["seal-face", `seal-face--${seal.id}`, className]
      .filter(Boolean)
      .join(" ");

    if (seal.kind === "text") {
      return `<span class="${classes} seal-face--text">叻</span>`;
    }

    const uid = `s${++sealUid}`;
    const builder = SVG_BUILDERS[seal.id];
    return `<span class="${classes} seal-face--mascot">${builder ? builder(uid) : ""}</span>`;
  }

  function mountSeal(el, id) {
    if (!el) return;
    el.innerHTML = sealMarkup(id);
  }

  window.ChuYinSeals = {
    SEALS,
    getSeal,
    resolveSealId,
    sealMarkup,
    mountSeal,
  };
})();
