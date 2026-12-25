const paths={
 filter:"M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm6 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z",
 book:"M12 6v15m0-15Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1Z",
 tickCircle:"M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Zm-15 0 3.5 3.5L17 9",
 layers:"m3 8 9-5 9 5-9 5-9-5Zm0 5 9 5 9-5M3 17l9 5 9-5",
 lock:'M6 10h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Zm1-1V7a5 5 0 1 1 10 0v2m-5 6v2',
 open:'M6 10h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Zm1-1V7a5 5 0 0 1 9.8-1m-4.8 9v2',
 eye:'M2 12s3-7 10-7 10 7 10 7-3 7-10 7S2 12 2 12Zm13 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
 print:'M6 8V3h12v5M6 17H3V9h18v8h-3M6 14h12v7H6zM16 11h1',
 reset:'M3 11a9 9 0 1 1 3 8m-3-8 6-1M3 11V4',
 shield:'M12 2 3.5 5.5v6c0 5.2 4.3 8.7 8.5 10.5 4.2-1.8 8.5-5.3 8.5-10.5v-6L12 2Zm0 5v9m-4-4.5h8',
 search:'M19 10.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0Zm-2.3 6L22 22',
 down:'m6 9 6 6 6-6',up:'m6 15 6-6 6 6',right:'m9 6 6 6-6 6',left:'m15 6-6 6 6 6',
 pin:'M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 1 1 16 0Zm-5 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
 steps:'M3 21v-5h4v5H3Zm7 0V9h4v12h-4Zm7 0V3h4v18h-4Z',
 mark:'M5 4a1.5 1.5 0 0 1 1.5-1.5h11A1.5 1.5 0 0 1 19 4v17.5l-7-4.7-7 4.7Z',
 calendar:'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7q0-2 2-2ZM7 2v6m10-6v6M3 10h18M9 15l2 2 4-4',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM9 9a3 3 0 1 1 4.5 2.6Q12 12.5 12 14m0 3v.1',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v6l4 2',
 menu:'M3 5h18M3 12h18M3 19h18',x:'M5 5l14 14M19 5 5 19',
 download:'M12 2v13m-5-5 5 5 5-5M3 15v4q0 2 2 2h14q2 0 2-2v-4',
 list:'M8 5h13M8 12h13M8 19h13M3 5h.1M3 12h.1M3 19h.1',
 grid:'M3 3h7v7H3Zm11 0h7v7h-7ZM3 14h7v7H3Zm11 0h7v7h-7Z',
 sort:'M4 5h16M4 12h12M4 19h7',
 doc:'M5 2h9l5 5v15H5ZM14 2v6h5M9 12h6m-6 5h6',
 wallet:'M3 7q0-3 3-3h12v4M3 7v11q0 2 2 2h14q2 0 2-2V8H6Q3 8 3 6Zm18 5h-5v4h5',
 bubble:'M4 3h16q2 0 2 2v11q0 2-2 2h-9l-6 4v-4H4q-2 0-2-2V5q0-2 2-2Zm3 5h10M7 13h6',
 supply:'M2.5 7 12 2l9.5 5v10L12 22l-9.5-5V7ZM12 12v10m0-10 9.5-5M12 12 2.5 7M7 4.7l10 5.1v4.8',
 shelter:'M2 20V5m0 12h20v3m-18-7h18v4m0-4v-2q0-2-2-2h-8v4M6 10a2.2 2.2 0 1 0 .01 0',
 toilet:'M6 5a1.6 1.6 0 1 1 0-3.2A1.6 1.6 0 1 1 6 5ZM3 15V9q0-1 1-1h4q1 0 1 1v6M5 15v7m2-7v7M18 5a1.6 1.6 0 1 1 0-3.2A1.6 1.6 0 1 1 18 5Zm-4 11 2-8h4l2 8h-8Zm3 0v6m2-6v6',
 power:'M14 2 4 14h7l-1 8 10-13h-7Z',
 operations:'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2ZM11 18h2M9 9h6m-3-3v6',
 check:'m4 12 5 5L20 6',link:'M12 4H5q-2 0-2 2v13q0 2 2 2h13q2 0 2-2v-6M15 3h6v6m0-6L10 14',
 copy:'M9 8h12v13H9ZM5 16H3V3h12v2',compare:'M3 4h7v16H3Zm11 0h7v16h-7Z',
 flag:'M5 22V3M5 4c4-4 10 4 15 0v10c-5 4-11-4-15 0',mail:'M2 5h20v14H2ZM2 6l10 7L22 6',
 home:'M3 8 12 2l9 6H3ZM5 11v7m5-7v7m4-7v7m5-7v7M2 21h20',edit:'M4 16 17 3l4 4L8 20l-5 1 1-5Zm10-10 4 4',plus:'M12 4v16M4 12h16'
};
function icon(k){return `<svg class="ic ic-${k}" viewBox="0 0 24 24" aria-hidden="true" focusable="false" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.85" fill="none"><path d="${paths[k]||paths.doc}"/></svg>`}
const drawings={
all:`<path d="m8 17 24-8 24 8 23-8v42l-23 8-24-8-24 8Z" fill="#b1d8ff"/><path d="M32 9v42l24 8V17Z" fill="#f5faff"/><path d="M11 49 25 24l13 13 19-9 10 10 10-12" stroke="#487fbb" stroke-dasharray="4 3"/><path d="M34 20a14 14 0 1 1 28 0q0 9-14 24-14-15-14-24Z" fill="#ffac30" stroke="#ae5d0a"/><circle cx="48" cy="20" r="5.5" fill="#fff" stroke="#b1670d"/>`,
supply:`<path d="M15 26 46 9l29 15v23L43 61 15 48Z" fill="#ebf6ff"/><path d="M12 24 43 6l31 10 5 10-35 4-14-10-17 12Z" fill="#75b5fb"/><path d="M13 29 31 17l16 10v32L13 48Z" fill="#fff"/><path d="M47 27 76 19v24L47 59Z" fill="#accff3"/><path d="M10 27 29 12 49 25v7L30 19 10 34Z" fill="#2879d8"/><path d="M19 50V31l20 6v19" fill="#a5d6ff"/><path d="m23 38 12 4m-12 2 12 4m18-15 15-5M53 39l15-5"/><g stroke="#a06425" stroke-width="1.4"><path d="m56 41 13-5 13 5v15l-13 6-13-6Z" fill="#ffc665"/><path d="m56 41 13 5 13-5m-13 5v15m-6-23 13 6v6"/></g>`,
shelter:`<path d="M13 16v33m0-9 40 18 26-11M13 29l25-10 41 14v14L53 58 13 41Z" fill="#a6d5fd"/><path d="M13 29 53 45l26-12M53 45v17m26-29v19"/><path d="M23 33 45 22l32 11-23 11Z" fill="#5b9deb"/><path d="m16 22 17-7 14 5q4 2 1 6l-17 6-15-6q-3-1 0-4Z" fill="white"/><path d="m19 25 12 4 18-7M53 41v4l26-11"/><path d="M59 8h19v16H59Z" fill="#ffb941" stroke="#c06a26"/><path d="M65 16h7m-3.5-3.5v7" stroke="#fff" stroke-width="3"/>`,
power:`<path d="M28 17v-5q0-5 5-5h23q5 0 5 5v5h-7v-4H35v5Z" fill="#537eb1"/><path d="M14 22 31 15h41l7 7v27l-14 9H19l-5-5Z" fill="#a9d3ff"/><rect x="12" y="21" width="55" height="38" rx="6" fill="#fff"/><path d="m66 24 11-5M71 30l4-2m-4 7 4-2m-4 7 4-2m-4 7 4-2"/><rect x="19" y="28" width="22" height="11" rx="2" fill="#58a6ec"/><path d="M22 33h12M19 46h19m-19 5h19"/><path d="m55 26-10 16h7l-3 11 13-17h-8Z" fill="#ffc256" stroke="#cb7917" stroke-width="1.4"/>`,
toilet:`<rect x="13" y="10" width="42" height="39" rx="4" fill="#fff"/><path d="M15 14h38M21 49V21h23v28M56 21h13q3 0 5 4l7 13v12H55Z" fill="#83c1ff"/><path d="M62 27h7l6 10H62Z" fill="#fff"/><path d="M12 46h45v7H12ZM60 43h4" fill="#226dd3"/><circle cx="27" cy="53" r="7" fill="#416793"/><circle cx="68" cy="53" r="7" fill="#416793"/><circle cx="27" cy="53" r="3" fill="#fff"/><circle cx="68" cy="53" r="3" fill="#fff"/><path d="M34 25q-12 14 0 14t0-14Z" fill="#f8fcff" stroke-width="1.4"/><rect x="61" y="16" width="7" height="5" rx="2" fill="#ffa31b" stroke="#c46c19"/>`,
operations:`<path d="M7 46 36 13l39 34Z" fill="#94c7ff"/><path d="m10 44 23-2 13 9-35 4Z" fill="#cee6ff"/><path d="M16 52 34 16l-3 32Z" fill="#fff"/><path d="M15 54h26M35 13l-4-5m5 6 4-8"/><rect x="43" y="7" width="32" height="54" rx="5" fill="#3479cd"/><rect x="46" y="10" width="26" height="45" rx="3" fill="#fff"/><path d="M54 14h10M58 58h2" stroke-width="2"/><path d="M51 37h16m-16 5h16m-16 5h10" stroke="#80b5f4" stroke-width="2.3"/><circle cx="59" cy="26" r="7" stroke="none" fill="#ff9d32"/><path d="M56 26h6m-3-3v6" stroke="#fff" stroke-width="2"/>`
};
function illustration(k){return `<svg class="drawing" aria-hidden="true" fill="none" viewBox="0 0 90 70"><ellipse cx="45" cy="38" rx="39" ry="29" fill="#edf6ff"/><ellipse cx="44" cy="57" rx="39" ry="6" fill="#cfe6fe"/><g fill="none" stroke="#2362a8" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${drawings[k]}</g></svg>`}
document.querySelectorAll('[data-ico]').forEach(el=>el.outerHTML=icon(el.dataset.ico));
