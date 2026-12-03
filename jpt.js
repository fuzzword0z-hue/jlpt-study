// ===== 📙 JPT 실전 코스 =====
// 목표: 2/21(1차) · 5월(2차) JPT 600점 — N2로 쌓은 실력을 JPT 형식(청해 Part 1~4 · 독해 Part 5~8)에 맞춰 연습
// 문제: Part 1·3·4·6은 jpt-data.js, Part 2·5·7·8은 N2 데이터(청해 즉시응답·어휘·문법·독해)를 JPT 형식으로 만들어 냄
// 기록(백업 파일에 함께 들어감):
//   j:exam1 · j:exam2 = 시험일 ('YYYY-MM-DD') · jq:문항키 = 'o' | 'x' (마지막 결과)
//   jt:날짜:할일 = 1 (오늘 할 일 끝냄) · jm:시각 = 모의고사 결과 { d, kind, L:[맞힘,문항], R:[맞힘,문항], parts:{1:[맞힘,문항],…} }
const JPT_TABS = ['jpt', 'jprac', 'jmock', 'jrec', 'jrun'];
const JPT_EXAM1 = '2027-02-21';   // 1차 (419회) — 2/21(일)
const JPT_PARTS = [
  { p: 1, sec: 'L', icon: '🖼️', name: '사진묘사', ja: '写真描写', n: 20, note: '사진 대신 장면 설명을 보고, 네 문장을 듣고 맞는 것을 골라요 (보기는 소리로만)' },
  { p: 2, sec: 'L', icon: '💬', name: '질의응답', ja: '応答', n: 30, note: '한마디를 듣고 알맞은 대답을 골라요 (보기도 소리로만)' },
  { p: 3, sec: 'L', icon: '🗣️', name: '회화문', ja: '会話文', n: 30, note: '짧은 대화를 듣고, 지면의 질문·보기에서 골라요' },
  { p: 4, sec: 'L', icon: '📢', name: '설명문', ja: '説明文', n: 20, note: '안내 방송·뉴스·설명 하나를 듣고 질문 3개' },
  { p: 5, sec: 'R', icon: '🔤', name: '정답찾기', ja: '正答探し', n: 20, note: '한자 읽기 · 표기 · 같은 뜻 · 알맞은 쓰임' },
  { p: 6, sec: 'R', icon: '✂️', name: '오문정정', ja: '誤文訂正', n: 20, note: '밑줄 (A)~(D) 중 틀린 곳 하나' },
  { p: 7, sec: 'R', icon: '🧩', name: '공란메우기', ja: '空欄補充', n: 30, note: '빈칸에 알맞은 문형·말' },
  { p: 8, sec: 'R', icon: '📰', name: '독해', ja: '読解', n: 30, note: '짧은 글·안내문을 읽고 답해요' }
];
const JPT_ABC = ['A', 'B', 'C', 'D'];
// 모의고사 구성: 파트별 문항 수 (Part 4·8은 지문 단위로 채움) · 독해 제한 시간(분)
const JPT_MOCKS = {
  mini: { name: '미니 모의고사', icon: '🧪', parts: { 1: 3, 2: 6, 3: 6, 4: 3, 5: 4, 6: 4, 7: 6, 8: 6 }, rmin: 12, about: '약 25분 · 38문항' },
  half: { name: '하프 모의고사', icon: '🏁', parts: { 1: 10, 2: 15, 3: 15, 4: 9, 5: 10, 6: 10, 7: 15, 8: 15 }, rmin: 25, about: '약 50분 · 99문항 (실제 시험의 절반)' },
  full: { name: '실전 모의고사', icon: '🏆', parts: { 1: 20, 2: 30, 3: 30, 4: 18, 5: 20, 6: 20, 7: 30, 8: 30 }, rmin: 50, about: '약 100분 · 198문항 (실제 시험 분량)' }
};
// 오늘 할 일 세트: [파트, 문항 수]
const JPT_SETS = {
  taste: { name: 'JPT 맛보기', icon: '🍡', parts: [[6, 10], [2, 10]], min: 10, sub: '오문정정 10 · 질의응답 10' },
  listen: { name: '청해 세트', icon: '🎧', parts: [[1, 5], [2, 10], [3, 5], [4, 3]], min: 15, sub: '사진묘사 5 · 질의응답 10 · 회화문 5 · 설명문 1지문' },
  read: { name: '독해 세트', icon: '📖', parts: [[5, 10], [6, 10], [7, 10]], min: 15, sub: '정답찾기 10 · 오문정정 10 · 공란메우기 10 (한 문항 30초 안에)' },
  p8: { name: '독해 2지문', icon: '📰', parts: [[8, 6]], min: 10, sub: '시간 재며 짧은 글 두세 편' },
  wrong: { name: '틀린 문제 다시', icon: '🔁', parts: 'wrong', min: 15, sub: '최근에 틀린 문제 20개' }
};

// ---------- 날짜·시험일 ----------
function jptExam(n) { const v = stampV('j:exam' + n); return typeof v === 'string' && v ? v : (n === 1 ? JPT_EXAM1 : ''); }
function setJptExam(n, v) { setStamp('j:exam' + n, v || ''); persist(); renderJptToday(); }
function jptDleft(ds) { return Math.round((dateObj(ds) - dateObj(todayStr())) / 86400000); }
function jptNextExam(ds) { const e1 = jptExam(1), e2 = jptExam(2); return ds <= e1 ? { n: 1, d: e1 } : e2 && ds <= e2 ? { n: 2, d: e2 } : null; }
// 구간: warm(N2 마무리·맛보기) → sprint(1차 직전 5주) → exam → n1(N1과 병행) → sprint(2차 직전 2주) → exam → after
function jptPhase(ds) {
  const e1 = jptExam(1), e2 = jptExam(2);
  if (ds < addDays(e1, -34)) return { k: 'warm', label: 'N2 마무리 · JPT 맛보기', until: addDays(e1, -35), note: '하루 10분 JPT 맛보기 — 형식에 익숙해지기. 토요일은 미니 모의고사로 지금 점수를 재 봐요.' };
  if (ds < e1) return { k: 'sprint', n: 1, label: '1차 직전 5주 · 실전', until: addDays(e1, -1), note: '평일: 청해 세트 + 독해 세트 + 독해 2지문 (약 40분). 토요일: 하프 모의고사, 일요일: 틀린 문제 다시. 시험 2주 전부터는 일요일에 실전 모의고사.' };
  if (ds === e1) return { k: 'exam', n: 1, label: '1차 시험 당일' };
  if (!e2) return { k: 'n1', label: 'N1과 병행', note: '5월 2차 시험일을 정하면 그에 맞춰 일정이 생겨요. 그동안은 화·금요일에 JPT 세트만.' };
  if (ds < addDays(e2, -14)) return { k: 'n1', label: 'N1과 병행 · JPT 유지', until: addDays(e2, -15), note: 'N1이 중심. JPT는 화·금요일에 청해·독해 세트, 격주 일요일에 미니 모의고사로 감각만 유지.' };
  if (ds < e2) return { k: 'sprint', n: 2, label: '2차 직전 2주 · 실전', until: addDays(e2, -1), note: '평일: 청해·독해 세트 + 독해 2지문. 토요일: 하프 모의고사, 일요일: 실전 모의고사 또는 틀린 문제 다시.' };
  if (ds === e2) return { k: 'exam', n: 2, label: '2차 시험 당일' };
  return { k: 'after', label: '시험 끝', note: '7월 JLPT N1에 집중! JPT 문제는 언제든 연습할 수 있어요.' };
}
function jptDays(a, b) { return Math.round((dateObj(b) - dateObj(a)) / 86400000); }   // a → b 날 수
function jptTasks(ds) {
  const ph = jptPhase(ds), dow = dateObj(ds).getDay(), e = jptNextExam(ds), near = e && jptDays(ds, e.d) <= 14 && jptDays(ds, e.d) > 0;
  if (ph.k === 'warm') return dow === 6 ? ['mini'] : ['taste'];
  if (ph.k === 'sprint') return dow === 6 ? ['half'] : dow === 0 ? (near ? ['full'] : ['wrong', 'listen']) : ['listen', 'read', 'p8'];
  if (ph.k === 'n1') return dow === 2 || dow === 5 ? ['listen', 'read'] : dow === 0 && Math.floor(jptDays(jptExam(1), ds) / 7) % 2 === 0 ? ['mini'] : [];
  return [];
}
function jptTaskDone(ds, t) { return stampV(`jt:${ds}:${t}`) === 1; }
function jptTaskInfo(t) { return JPT_SETS[t] || JPT_MOCKS[t]; }

// ---------- 소리 ----------
function jclip(id, key) { return typeof JPT_CLIPS !== 'undefined' && (JPT_CLIPS[id] || []).includes(key) ? `audio/jpt/${id}/${key}.mp3` : null; }
function jvoice(v) { return v && v[0] === 'M' ? 'M' : 'F'; }
const jptLabel = k => ({ s: 'F', text: JPT_ABC[k], gap: 250 });

// ---------- 문제 만들기 (키 하나로 언제든 다시 만들 수 있게) ----------
// 문제 { key, part, head(HTML), opts:[보기 글자], ans, exp(HTML), hide(보기를 소리로만), audio() → speakSeq 항목, script(HTML), group, passage(HTML) }
const jptById = {
  p1: new Map((typeof JPT_P1 !== 'undefined' ? JPT_P1 : []).map(x => [x.id, x])),
  p3: new Map((typeof JPT_P3 !== 'undefined' ? JPT_P3 : []).map(x => [x.id, x])),
  p4: new Map((typeof JPT_P4 !== 'undefined' ? JPT_P4 : []).map(x => [x.id, x]))
};
function jptScript(lines) { return lines.map(l => `<div class="jp-line"><b>${escapeHtml(l.ja)}</b><span>${escapeHtml(l.ko || '')}</span></div>`).join(''); }
function jptQ1(it) {
  const order = shuffle([0, 1, 2, 3]);
  return { key: 'p1:' + it.id, part: 1, hide: true,
    head: `<div class="jp-scene"><span class="jp-scene-ic">${it.icon}</span><div><div class="jp-scene-t">📷 사진 대신 장면</div>${escapeHtml(it.scene)}</div></div>`,
    opts: order.map(i => it.o[i]), ans: order.indexOf(it.a), exp: escapeHtml(it.d),
    audio: () => order.flatMap((i, k) => [jptLabel(k), { s: jvoice(it.v), text: it.o[i], clip: jclip(it.id, 'o' + i), gap: 650 }]),
    script: jptScript(order.map((i, k) => ({ ja: `(${JPT_ABC[k]}) ${it.o[i]}` }))) };
}
function jptQ2(it) {
  const q0 = it.qs[0], order = shuffle(q0.opts.map((_, i) => i)), clip = typeof clipInfo === 'function' && clipInfo(it);
  const other = (it.lines[0][0] === 'M' || it.lines[0][0] === 'M2') ? 'F' : 'M';
  return { key: 'p2:' + it.id, part: 2, hide: true,
    head: `<div class="jp-tip">🔊 한마디를 듣고, 이어지는 대답 (A)~(${JPT_ABC[order.length - 1]}) 중 알맞은 것을 고르세요.</div>`,
    opts: order.map(i => q0.opts[i]), ans: order.indexOf(q0.a), exp: escapeHtml(q0.d || ''),
    audio: () => [...it.lines.map((l, i) => ({ s: l[0], text: l[1], clip: clip ? `audio/${it.id}/l${i}.mp3` : null, gap: 600 })),
      ...order.flatMap((i, k) => [jptLabel(k), { s: other, text: q0.opts[i], clip: clip ? `audio/${it.id}/o0-${i}.mp3` : null, gap: 650 }])],
    script: jptScript(it.lines.map(l => ({ ja: l[1], ko: l[2] })).concat(order.map((i, k) => ({ ja: `(${JPT_ABC[k]}) ${q0.opts[i]}`, ko: (q0.ok || [])[i] })))) };
}
function jptQ3(it) {
  const order = shuffle([0, 1, 2, 3]), k = JPT_P3.indexOf(it), alt = k % 3 === 2;
  return { key: 'p3:' + it.id, part: 3,
    head: `<div class="jp-q">${escapeHtml(it.q)}</div><div class="jp-qko">${escapeHtml(it.qKo)}</div>`,
    opts: order.map(i => it.o[i]), ans: order.indexOf(it.a), exp: escapeHtml(it.d),
    audio: () => it.lines.map(([w, ja], i) => ({ s: w === 'M' ? (alt ? 'M2' : 'M') : (alt ? 'F2' : 'F'), text: ja, clip: jclip(it.id, 'l' + i), gap: 450 })),
    script: jptScript(it.lines.map(([w, ja, ko]) => ({ ja: `${w === 'M' ? '男' : '女'}：${ja}`, ko }))) };
}
function jptP4Audio(it) { return it.lines.map(([ja], i) => ({ s: jvoice(it.v), text: ja, clip: jclip(it.id, 's' + i), gap: 350 })); }
function jptQ4(it, qi) {
  const q = it.qs[qi], order = shuffle([0, 1, 2, 3]);
  return { key: `p4:${it.id}:${qi}`, part: 4, group: 'p4:' + it.id, gi: qi, gn: it.qs.length,
    head: `<div class="jp-pass-t">${it.icon} ${escapeHtml(it.title)} · 질문 ${qi + 1}/${it.qs.length}</div><div class="jp-q">${escapeHtml(q.q)}</div><div class="jp-qko">${escapeHtml(q.qKo)}</div>`,
    opts: order.map(i => q.o[i]), ans: order.indexOf(q.a), exp: escapeHtml(q.d),
    audio: () => jptP4Audio(it), script: jptScript(it.lines.map(([ja, ko]) => ({ ja, ko }))) };
}
// Part 5: N2 어휘 문제 생성기(한자 읽기·표기·유의어·용법)를 그대로 씀
const JPT_P5T = { kanji: '漢字の読み', hyouki: '漢字の表記', syn: '同じ意味', usage: '正しい使い方' };
function jptQ5(type, id) {
  let q = null;
  if (type === 'usage') { const u = USAGE_LINKED.find(x => x.id === id); if (u) { const m = makeUsageQuestion(u); q = { ...m, q: m.q.replace(/<span class="q-tag">.*?<\/span><br>/, '') }; } }
  else { const w = vocabById.get(Number(id)); if (w) q = type === 'kanji' ? makeKanjiQ(w) : type === 'hyouki' ? makeHyoukiQ(w) : makeWordQuestion(w, 'syn'); }
  if (!q || !q.options || q.options.length < 4) return null;
  return { key: `p5:${type}:${id}`, part: 5, head: `<div class="jp-tag">${JPT_P5T[type]}</div><div class="jp-q">${q.q}</div>`,
    opts: q.options, ans: q.answer, exp: q.desc || '' };
}
function jptQ6(i) {
  const it = JPT_P6[i]; if (!it) return null;
  const [t, a, fix, k, d] = it, segs = [];
  const html = escapeHtml(t).replace(/\[(.*?)\]/g, (m, s) => { const n = segs.length; segs.push(s); return `<u class="jp-u">${s}<sub>${JPT_ABC[n]}</sub></u>`; });
  return { key: 'p6:' + i, part: 6, head: `<div class="jp-tag">誤文訂正 · ${k}</div><div class="jp-q jp-sent">${html}</div><div class="jp-qko">밑줄 친 (A)~(D) 중 틀린 곳은?</div>`,
    opts: segs, ans: a, exp: `<b>(${JPT_ABC[a]}) ${escapeHtml(segs[a])} → ${escapeHtml(fix)}</b><br>${escapeHtml(d)}` };
}
// Part 7: 문법 형식(GFILL·GRAMMAR_QUIZ) + 어휘 문맥 규정
function jptQ7(src, id) {
  let q, o, a, d;
  if (src === 'f') { const x = GFILL.find(g => g.id === id); if (!x) return null; [q, o, a, d] = [x.q, x.o, x.a, x.d]; }
  else if (src === 'g') { const x = GRAMMAR_QUIZ.find(g => g.id === id); if (!x) return null; [q, o, a, d] = [x.q, x.options, x.answer, x.desc]; }
  else { const w = vocabById.get(Number(id)); const m = w && makeWordQuestion(w, 'context'); if (!m) return null;
    return { key: `p7:c:${id}`, part: 7, head: `<div class="jp-tag">空欄補充 · 語彙</div><div class="jp-q">${m.q}</div>`, opts: m.options, ans: m.answer, exp: m.desc || '' }; }
  if (!o || o.length < 4) return null;
  const order = shuffle(o.map((_, i) => i));
  return { key: `p7:${src}:${id}`, part: 7, head: `<div class="jp-tag">空欄補充 · 文法</div><div class="jp-q">${escapeHtml(q).replace(/（\s*）|（　+）/g, '<span class="jp-blank">（　　）</span>')}</div>`,
    opts: order.map(i => o[i]), ans: order.indexOf(a), exp: escapeHtml(d || '') };
}
// Part 8: N2 단문·중문·정보검색 지문
const jptReadById = new Map(READINGS.map(r => [r.id, r]));
function jptPassage(r) { return `<div class="jp-pass"><div class="jp-pass-t">${escapeHtml(r.title.replace(/^[^:：]+[:：]\s*/, ''))}</div>${r.paragraphs.map(p => `<p>${escapeHtml(p)}</p>`).join('')}</div>`; }
function jptQ8(rid, qi) {
  const r = jptReadById.get(Number(rid)), q = r && r.questions[qi]; if (!q) return null;
  const order = shuffle(q.options.map((_, i) => i));
  return { key: `p8:${rid}:${qi}`, part: 8, group: 'p8:' + rid, gi: qi, gn: r.questions.length, passage: jptPassage(r),
    head: `<div class="jp-q">${escapeHtml(q.q)}</div>`, opts: order.map(i => q.options[i]), ans: order.indexOf(q.answer), exp: escapeHtml(q.desc || ''),
    script: (r.transParagraphs || []).map(p => `<p>${escapeHtml(p)}</p>`).join('') };
}
function jptQByKey(key) {
  const [p, a, b] = key.split(':');
  if (p === 'p1') return jptById.p1.has(a) ? jptQ1(jptById.p1.get(a)) : null;
  if (p === 'p2') { const it = listenById.get(a); return it ? jptQ2(it) : null; }
  if (p === 'p3') return jptById.p3.has(a) ? jptQ3(jptById.p3.get(a)) : null;
  if (p === 'p4') return jptById.p4.has(a) ? jptQ4(jptById.p4.get(a), Number(b)) : null;
  if (p === 'p5') return jptQ5(a, b);
  if (p === 'p6') return jptQ6(Number(a));
  if (p === 'p7') return jptQ7(a, b);
  if (p === 'p8') return jptQ8(a, Number(b));
  return null;
}
// 파트별 출제 후보 키 (그룹 파트는 지문 단위 [키…])
let jptPoolCache = null;
function jptPools() {
  if (jptPoolCache) return jptPoolCache;
  const n2 = VOCAB.filter(w => w.level !== 'N1');
  jptPoolCache = {
    1: (typeof JPT_P1 !== 'undefined' ? JPT_P1 : []).map(x => ['p1:' + x.id]),
    2: LISTEN.filter(x => x.type === 'quick').map(x => ['p2:' + x.id]),
    3: (typeof JPT_P3 !== 'undefined' ? JPT_P3 : []).map(x => ['p3:' + x.id]),
    4: (typeof JPT_P4 !== 'undefined' ? JPT_P4 : []).map(x => x.qs.map((_, i) => `p4:${x.id}:${i}`)),
    5: [...n2.filter(w => hasKanji(w.word)).map(w => [`p5:kanji:${w.id}`]), ...n2.filter(w => hasKanji(w.word) && w.word !== w.kana).map(w => [`p5:hyouki:${w.id}`]),
      ...n2.filter(w => Array.isArray(w.syn) && w.syn.length).map(w => [`p5:syn:${w.id}`]), ...USAGE_LINKED.map(u => [`p5:usage:${u.id}`])],
    6: (typeof JPT_P6 !== 'undefined' ? JPT_P6 : []).map((_, i) => ['p6:' + i]),
    7: [...GFILL.map(g => ['p7:f:' + g.id]), ...GRAMMAR_QUIZ.map(g => ['p7:g:' + g.id]), ...n2.map(w => ['p7:c:' + w.id])],
    8: READINGS.filter(r => ['short', 'mid', 'info'].includes(r.type) && r.questions && r.questions.length).map(r => r.questions.map((_, i) => `p8:${r.id}:${i}`))
  };
  return jptPoolCache;
}
function jptRes(key) { return stampV('jq:' + key); }
// n문항 뽑기: 안 푼 것·틀린 것 먼저 (그룹은 지문째로)
function jptPick(part, n) {
  const groups = shuffle(jptPools()[part].slice()).sort((a, b) => (a.some(k => jptRes(k) !== 'o') ? 0 : 1) - (b.some(k => jptRes(k) !== 'o') ? 0 : 1));
  const out = [];
  for (const g of groups) {
    if (out.length >= n) break;
    const qs = g.map(jptQByKey);
    if (qs.some(q => !q)) continue;
    out.push(...qs);
  }
  return part === 4 || part === 8 ? out : out.slice(0, n);   // 지문 파트는 지문째로 (조금 넘칠 수 있음)
}
function jptWrongKeys() {
  return Object.keys(studyState.stamps).filter(k => k.startsWith('jq:') && studyState.stamps[k].v === 'x').sort((a, b) => stampT(b) - stampT(a)).map(k => k.slice(3));
}

// ---------- 문제 풀기 (연습·모의고사 공통) ----------
// jr = { mode: 'prac'|'mock', title, list, idx, picked: [], from, task, mock, phase: 'L'|'R'|'done', rEnd, played:Set }
let jr = null, jptTimerId = null;
function startJptSet(task, partsOverride) {
  stopSpeech();
  const s = JPT_SETS[task];
  let list;
  if ((partsOverride || s.parts) === 'wrong') list = jptWrongKeys().slice(0, 20).map(jptQByKey).filter(Boolean);
  else list = (partsOverride || s.parts).flatMap(([p, n]) => jptPick(p, n));
  if (!list.length) { alert('지금은 풀 문제가 없어요.'); return; }
  jr = { mode: 'prac', title: s ? `${s.icon} ${s.name}` : '연습', list, idx: 0, picked: [], from: currentJptTab(), task: s ? task : null, played: new Set() };
  switchTab('jrun'); window.scrollTo(0, 0);
}
function startJptPart(p, n) {
  stopSpeech();
  const P = JPT_PARTS[p - 1], list = jptPick(p, n || (p === 4 || p === 8 ? 9 : 10));
  if (!list.length) { alert('이 파트 문제가 아직 없어요.'); return; }
  jr = { mode: 'prac', title: `Part ${p} ${P.icon} ${P.name}`, list, idx: 0, picked: [], from: 'jprac', task: null, played: new Set() };
  switchTab('jrun'); window.scrollTo(0, 0);
}
function startJptWrong() { startJptSet('wrong'); if (jr) jr.from = 'jrec'; }
function startJptMock(kind) {
  stopSpeech();
  const M = JPT_MOCKS[kind];
  const list = [1, 2, 3, 4, 5, 6, 7, 8].flatMap(p => jptPick(p, M.parts[p]));
  jr = { mode: 'mock', kind, title: `${M.icon} ${M.name}`, list, idx: 0, picked: [], from: currentJptTab(), task: kind, phase: 'L', played: new Set(), t0: Date.now() };
  switchTab('jrun'); window.scrollTo(0, 0);
  setTimeout(() => { if (jr && jr.mode === 'mock' && jr.idx === 0) jptPlay(true); }, 600);   // 청해 첫 문제부터 바로 재생
}
function currentJptTab() { const a = document.querySelector('.tab-content.active'); const t = a ? a.id.slice(4) : 'jpt'; return JPT_TABS.includes(t) && t !== 'jrun' ? t : 'jpt'; }
function jptPlay(auto) {
  const q = jr && jr.list[jr.idx]; if (!q || !q.audio) return;
  if (jr.mode === 'mock' && !auto) return;   // 모의고사 청해는 한 번만 (실제 시험처럼)
  jr.playing = true; renderJptRunBar();
  keepAwake(true);
  const at = jr.idx;
  speakSeq(q.audio(), () => { if (jr) { jr.playing = false; jr.heard = at; renderJptRunBar(); } keepAwake(false); });
  if (q.group) jr.played.add(q.group);
}
function jptStop() { stopSpeech(); if (jr) { jr.playing = false; renderJptRunBar(); } }
function pickJpt(k) {
  const q = jr.list[jr.idx];
  if (jr.picked[jr.idx] != null && jr.mode === 'prac') return;
  jr.picked[jr.idx] = k;
  if (jr.mode === 'prac') { setStamp('jq:' + q.key, k === q.ans ? 'o' : 'x'); persist(); renderJptRun(); }
  else nextJpt();
}
function nextJpt() {
  stopSpeech();
  const prev = jr.list[jr.idx];
  jr.idx++;
  // 모의고사: 청해가 끝나면 독해 시작 (제한 시간)
  if (jr.mode === 'mock' && jr.phase === 'L' && (jr.idx >= jr.list.length || jr.list[jr.idx].part >= 5)) { jr.phase = 'Rstart'; }
  if (jr.idx >= jr.list.length) finishJpt();
  renderJptRun(); window.scrollTo(0, 0);
  const q = jr.list[jr.idx];
  // 같은 지문의 다음 문제는 다시 재생하지 않음
  if (q && jr.mode === 'mock' && jr.phase === 'L' && q.audio && !(q.group && jr.played.has(q.group)) && !(prev && prev.group && prev.group === q.group)) setTimeout(() => jptPlay(true), 400);
}
function startJptReading() {
  jr.phase = 'R'; jr.rEnd = Date.now() + JPT_MOCKS[jr.kind].rmin * 60000;
  clearInterval(jptTimerId); jptTimerId = setInterval(jptTick, 1000);
  renderJptRun();
}
function jptTick() {
  if (!jr || jr.phase !== 'R') { clearInterval(jptTimerId); return; }
  const left = jr.rEnd - Date.now();
  const el = document.getElementById('jp-timer'); if (el) el.textContent = jptClock(left);
  if (left <= 0) { clearInterval(jptTimerId); alert('독해 시간이 끝났어요. 남은 문제는 틀린 것으로 채점해요.'); finishJpt(); renderJptRun(); }
}
function jptClock(ms) { const s = Math.max(0, Math.round(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }
// 점수 어림: 영역별 정답률 × 495 (5점 단위) — JPT는 문항 난이도로 환산하므로 실제 점수와 다를 수 있음
function jptEst(ok, n) { return n ? Math.round(ok / n * 495 / 5) * 5 : 0; }
function finishJpt() {
  clearInterval(jptTimerId);
  stopSpeech();
  const parts = {}, sec = { L: [0, 0], R: [0, 0] };
  jr.list.forEach((q, i) => {
    const ok = jr.picked[i] === q.ans, P = JPT_PARTS[q.part - 1];
    parts[q.part] = parts[q.part] || [0, 0]; parts[q.part][1]++; sec[P.sec][1]++;
    if (ok) { parts[q.part][0]++; sec[P.sec][0]++; }
    if (jr.mode === 'mock') setStamp('jq:' + q.key, ok ? 'o' : 'x');
  });
  jr.result = { parts, sec };
  jr.phase = 'done'; jr.idx = jr.list.length;
  const ds = todayStr();
  if (jr.mode === 'mock') setStamp('jm:' + Date.now(), { d: ds, kind: jr.kind, L: sec.L, R: sec.R, parts });
  if (jr.task) setStamp(`jt:${ds}:${jr.task}`, 1);
  persist();
}
function renderJptRunBar() {
  const el = document.getElementById('jp-audio'); if (!el || !jr) return;
  const q = jr.list[jr.idx]; if (!q || !q.audio) { el.innerHTML = ''; return; }
  const mockL = jr.mode === 'mock';
  el.innerHTML = jr.playing ? `<button class="btn btn-soft" onclick="jptStop()">⏹ 멈춤</button><span class="jp-playing">🔊 듣는 중…</span>`
    : mockL ? `<span class="jp-playing">${jr.played.has(q.group) || jr.heard === jr.idx ? '🔇 다 들었어요 — 답을 고르세요' : '🔊 곧 시작해요'}</span>`
    : `<button class="btn btn-soft" onclick="jptPlay()">🔊 ${jr.picked[jr.idx] != null || (q.group && jr.played.has(q.group)) ? '다시 듣기' : '듣기'}</button>`;
}
function renderJptRun() {
  const el = document.getElementById('jrun-view'); if (!el) return;
  if (!jr) { el.innerHTML = '<div class="talk-empty">풀고 있는 문제가 없어요.</div>'; return; }
  const back = `<button class="tl-backlink" onclick="leaveJptRun()">‹ ${jr.from === 'jmock' ? '모의고사' : jr.from === 'jprac' ? '파트별 연습' : jr.from === 'jrec' ? '기록' : '오늘'}</button>`;
  if (jr.phase === 'done' || jr.idx >= jr.list.length) { el.innerHTML = back + jptResultHtml(); return; }
  if (jr.phase === 'Rstart') {
    const M = JPT_MOCKS[jr.kind];
    el.innerHTML = back + `<div class="tt-card"><div class="tt-label">${jr.title}</div><div class="tt-title">청해 끝! 이제 독해 ${jr.list.length - jr.idx}문항</div>
      <div class="tt-trip">제한 시간 ${M.rmin}분 — 한 문항 30초 꼴이에요. 모르는 문제는 붙잡지 말고 넘어가세요.</div>
      <button class="btn btn-primary tt-go" onclick="startJptReading()">⏱ 독해 시작</button></div>`;
    return;
  }
  const q = jr.list[jr.idx], P = JPT_PARTS[q.part - 1], picked = jr.picked[jr.idx], answered = picked != null && jr.mode === 'prac';
  const showOpts = !q.hide || answered;
  const opts = q.opts.map((o, k) => {
    const cls = answered ? (k === q.ans ? ' correct' : k === picked ? ' wrong' : '') : (picked === k ? ' picked' : '');
    return `<button class="listen-opt jp-opt${cls}" ${answered ? 'disabled' : ''} onclick="pickJpt(${k})"><b>(${JPT_ABC[k]})</b> ${showOpts ? escapeHtml(o) : ''}</button>`;
  }).join('');
  const timer = jr.mode === 'mock' && jr.phase === 'R' ? `<span class="jp-timer">⏱ <span id="jp-timer">${jptClock(jr.rEnd - Date.now())}</span></span>` : '';
  el.innerHTML = back + `<div class="tq-card jp-card">
      <div class="tq-top"><span class="tq-kind">${jr.title.startsWith('Part') ? jr.title : `${jr.title} · Part ${q.part} ${P.name}`}</span><span class="tq-prog">${jr.idx + 1} / ${jr.list.length}${timer}</span></div>
      ${q.passage ? `<details class="jp-pass-box" ${jr.mode === 'mock' || !answered ? 'open' : ''}><summary>📄 지문</summary>${q.passage}</details>` : ''}
      ${q.head}
      <div id="jp-audio" class="jp-audio"></div>
      <div class="listen-opts${q.hide && !answered ? ' num' : ''}">${opts}</div>
      ${answered ? `<div class="listen-exp">${picked === q.ans ? '⭕ 정답!' : `❌ 정답: (${JPT_ABC[q.ans]}) ${escapeHtml(q.opts[q.ans])}`}<br>${q.exp}</div>
        ${q.script ? `<details class="jp-script"><summary>📜 ${q.part <= 4 ? '스크립트' : '해석'}</summary>${q.script}</details>` : ''}
        <button class="btn btn-primary tq-next" onclick="nextJpt()">${jr.idx + 1 < jr.list.length ? '다음 문제 →' : '결과 보기'}</button>` : ''}
      ${jr.mode === 'mock' ? `<button class="btn btn-sm btn-plain jp-skip" onclick="jr.picked[jr.idx]=null; nextJpt()">모르겠음 · 넘어가기 →</button>` : ''}
    </div>`;
  renderJptRunBar();
}
function leaveJptRun() {
  stopSpeech();
  if (jr && jr.phase !== 'done' && jr.idx < jr.list.length && jr.mode === 'mock' && !confirm('모의고사를 그만둘까요? 기록은 남지 않아요.')) return;
  clearInterval(jptTimerId);
  const to = jr ? jr.from : 'jpt';
  if (jr && (jr.phase === 'done' || jr.idx >= jr.list.length || jr.mode === 'mock')) jr = null;
  switchTab(to);
}
function jptResultHtml() {
  if (!jr.result) finishJpt();
  const { parts, sec } = jr.result, wrong = jr.list.map((q, i) => ({ q, i })).filter(x => jr.picked[x.i] !== x.q.ans);
  const L = sec.L, R = sec.R, mock = jr.mode === 'mock';
  const est = mock ? `<div class="jp-est"><div><span>청해</span><b>${jptEst(L[0], L[1])}</b><small>${L[0]}/${L[1]}</small></div><div><span>독해</span><b>${jptEst(R[0], R[1])}</b><small>${R[0]}/${R[1]}</small></div><div class="sum"><span>합계 (어림)</span><b>${jptEst(L[0], L[1]) + jptEst(R[0], R[1])}</b><small>목표 600</small></div></div>
    <div class="tl-sub">영역별 정답률 × 495로 어림한 점수예요. 실제 JPT는 문항 난이도로 환산해서 다를 수 있어요. 안정권은 650 이상.</div>` : '';
  return `<div class="rp-done"><div class="rp-done-t">${mock ? jr.title : '✅'} ${L[0] + R[0]} / ${L[1] + R[1]}</div>${est}
    <table class="mini-table jp-ptable"><tr><th>파트</th><th>맞힘</th></tr>${Object.keys(parts).map(p => `<tr><td>Part ${p} ${JPT_PARTS[p - 1].name}</td><td><b>${parts[p][0]}</b> / ${parts[p][1]}</td></tr>`).join('')}</table>
    <div class="rp-btns">${wrong.length ? `<button class="btn btn-plain" onclick="jptReviewWrong()">틀린 ${wrong.length}문제 다시 풀기</button>` : ''}<button class="btn btn-primary" onclick="leaveJptRun()">끝</button></div></div>
    ${wrong.length ? `<div class="tl-sec">❌ 틀린 문제 해설</div>${wrong.map(({ q, i }) => `<div class="jp-wrong"><div class="jp-wrong-h">Part ${q.part} · ${jr.picked[i] == null ? '안 고름' : `고른 답 (${JPT_ABC[jr.picked[i]]})`} → 정답 (${JPT_ABC[q.ans]}) ${escapeHtml(q.opts[q.ans])}</div>${q.part === 6 || q.part === 3 || q.part === 4 || q.part === 7 || q.part === 8 ? q.head : ''}<div class="jp-wrong-e">${q.exp}</div>${q.script && q.part <= 4 ? `<details class="jp-script"><summary>📜 스크립트</summary>${q.script}</details>` : ''}</div>`).join('')}` : ''}`;
}
function jptReviewWrong() {
  const list = jr.list.filter((q, i) => jr.picked[i] !== q.ans).map(q => jptQByKey(q.key)).filter(Boolean);
  jr = { mode: 'prac', title: '🔁 틀린 문제 다시', list, idx: 0, picked: [], from: jr.from, task: null, played: new Set() };
  renderJptRun(); window.scrollTo(0, 0);
}

// ---------- ☀️ 오늘 ----------
function renderJptToday() {
  const el = document.getElementById('jpt-today'); if (!el) return;
  const ds = todayStr(), ph = jptPhase(ds), e = jptNextExam(ds), e1 = jptExam(1), e2 = jptExam(2);
  const tasks = jptTasks(ds);
  const mocks = jptMockHistory(), last = mocks[0];
  const dd = e ? jptDleft(e.d) : null;
  let main;
  if (ph.k === 'exam') {
    const checks = ['수험표 (출력본 또는 YBM 앱)', '신분증 원본', '필기구 — 연필·지우개 (YBM 안내 확인)', '아날로그 손목시계', '입실 마감보다 30분 일찍 도착'];
    main = `<div class="tt-card"><div class="tt-label">🎯 ${ph.label}</div><div class="tt-title">오늘은 JPT ${ph.n}차 시험날! 화이팅 💪</div>
      <div class="tt-trip">청해 약 45분 (100문항) → 독해 50분 (100문항). 청해는 사진·질의응답 보기가 소리로만 나와요 — 들으면서 바로 표시. 독해는 오문정정·공란메우기를 빨리 끝내고 독해에 25분 이상 남기기.</div>
      <div class="jp-checks">${checks.map((c, i) => `<label><input type="checkbox" ${stampV(`jt:${ds}:chk${i}`) === 1 ? 'checked' : ''} onchange="setStamp('jt:${ds}:chk${i}', this.checked ? 1 : 0); persist()"> ${c}</label>`).join('')}</div></div>`;
  } else {
    main = `<div class="tt-card"><div class="tt-label">📍 ${ph.label}${ph.until ? ` (~${fmtDate(ph.until)})` : ''}</div>
      <div class="tt-trip">${ph.note || ''}</div>
      ${tasks.length ? tasks.map(t => { const s = jptTaskInfo(t), done = jptTaskDone(ds, t);
        return `<button class="jp-task${done ? ' done' : ''}" onclick="${JPT_MOCKS[t] ? `startJptMock('${t}')` : `startJptSet('${t}')`}"><span class="jp-task-ic">${done ? '✓' : s.icon}</span><span class="jp-task-b"><b>${s.name}</b><small>${s.sub || s.about}</small></span><span class="jp-task-m">${s.min ? s.min + '분' : ''}</span></button>`; }).join('')
      : '<div class="tl-sub">오늘은 정해진 JPT 할 일이 없어요. 원하면 아래에서 파트별 연습이나 모의고사를 해도 좋아요.</div>'}</div>`;
  }
  el.innerHTML = `
    <div class="talk-head jpt-head">
      <div class="row1"><span class="date">${fmtDate(ds)}</span><span class="dday">${e ? (dd > 0 ? `JPT ${e.n}차 D-${dd}` : 'D-DAY') : 'JPT'}</span></div>
      <div class="sub">🎯 목표 600점 (안정권 650) · 1차 ${fmtDate(e1)}${e2 ? ` · 2차 ${fmtDate(e2)}` : ' · 2차 5월 (날짜 미정)'}</div>
      <div class="sub">${last ? `최근 모의고사 ${md(last.d)} ${JPT_MOCKS[last.kind].name}: 어림 ${jptEst(last.L[0], last.L[1]) + jptEst(last.R[0], last.R[1])}점` : '아직 모의고사 기록이 없어요 — 미니 모의고사로 지금 점수를 재 보세요.'}</div>
    </div>
    ${jr && jr.mode === 'prac' && jr.phase !== 'done' && jr.idx < jr.list.length ? `<button class="quick-link" style="width:100%; margin-bottom:12px;" onclick="switchTab('jrun')">▶ 풀던 문제 이어서<small>${jr.title} · ${jr.idx + 1}/${jr.list.length}</small></button>` : ''}
    ${main}
    <div class="tt-card"><div class="tt-label">🗓 JPT 일정</div>${jptPlanRows(ds)}
      <div class="jp-dates"><label>1차 <input type="date" value="${e1}" onchange="setJptExam(1, this.value)"></label><label>2차 <input type="date" value="${e2}" onchange="setJptExam(2, this.value)"></label></div>
      <div class="tl-sub">2차 시험일은 YBM 일정이 나오면 넣어 주세요. 한국 접수 기간도 YBM에서 꼭 확인!</div></div>
    <div class="quick-links">
      <button class="quick-link" onclick="switchTab('jprac')">✏️ 파트별 연습<small>Part 1~8 · 약한 파트만 골라서</small></button>
      <button class="quick-link" onclick="switchTab('jmock')">🧪 모의고사<small>미니 25분 · 하프 50분 · 실전 100분</small></button>
    </div>`;
}
function jptPlanRows(ds) {
  const e1 = jptExam(1), e2 = jptExam(2);
  const rows = [
    { to: addDays(e1, -35), t: 'N2 마무리 · JPT 맛보기', s: '하루 10분 · 토요일 미니 모의고사' },
    { to: addDays(e1, -1), t: '1차 직전 5주', s: '평일 세트 3개 · 토 하프 · 일 오답/실전' },
    { to: e1, t: '🎯 JPT 1차', s: '419회' },
    { to: e2 ? addDays(e2, -15) : '', t: 'N1과 병행', s: '화·금 JPT 세트 · 격주 미니 모의고사' },
    { to: e2 ? addDays(e2, -1) : '', t: '2차 직전 2주', s: '평일 세트 · 주말 모의고사' },
    { to: e2, t: '🎯 JPT 2차', s: e2 ? '' : '5월 · 날짜를 넣어 주세요' }
  ];
  let from = '';
  return `<div class="jp-plan">${rows.map(r => { const now = (!from || ds > from) && r.to && ds <= r.to; const html = `<div class="jp-plan-row${now ? ' now' : ''}"><span>${r.to ? md(r.to) : '5월'}</span><div><b>${r.t}</b><small>${r.s}</small></div></div>`; from = r.to || from; return html; }).join('')}</div>`;
}

// ---------- ✏️ 파트별 연습 ----------
function jptPartStat(p) { const pool = jptPools()[p].flat(); let o = 0, x = 0; pool.forEach(k => { const v = jptRes(k); if (v === 'o') o++; else if (v === 'x') x++; }); return { o, x, n: pool.length }; }
function renderJptPractice() {
  const el = document.getElementById('jprac-view'); if (!el) return;
  el.innerHTML = `<div class="tl-tip">📙 <b>JPT 형식</b> — 청해 100문항(약 45분)과 독해 100문항(50분). 600점은 대략 청해 330~350 + 독해 270~300. 파트를 골라 10문항씩 풀어요 (안 푼 문제·틀린 문제부터).</div>
    ${['L', 'R'].map(sec => `<div class="tl-sec">${sec === 'L' ? '🎧 청해 (聴解)' : '📖 독해 (読解)'}</div><div class="jp-parts">${JPT_PARTS.filter(P => P.sec === sec).map(P => {
      const st = jptPartStat(P.p), done = st.o + st.x;
      return `<button class="jp-part" onclick="startJptPart(${P.p})"><span class="jp-part-top"><span class="jp-part-no">Part ${P.p}</span><span class="jp-part-ic">${P.icon}</span></span>
        <span class="jp-part-name">${P.name} <small>${P.ja} · 시험 ${P.n}문항</small></span><span class="jp-part-note">${P.note}</span>
        <span class="jp-part-st">${done ? `정답률 <b>${Math.round(st.o / done * 100)}%</b> · ${done}문항 풂` : `${st.n > 500 ? '문제 많음' : st.n + '문항'} · 아직 안 풂`}</span></button>`; }).join('')}</div>`).join('')}
    <div class="tl-sub">Part 1은 사진 대신 장면을 글로 보여 줘요. 진짜 사진 문제는 YBM 기출문제집으로 같이 연습하는 걸 추천해요.</div>`;
}

// ---------- 🧪 모의고사 ----------
function jptMockHistory() { return Object.keys(studyState.stamps).filter(k => k.startsWith('jm:')).sort((a, b) => Number(b.slice(3)) - Number(a.slice(3))).map(k => studyState.stamps[k].v).filter(v => v && v.L); }
function renderJptMock() {
  const el = document.getElementById('jmock-view'); if (!el) return;
  el.innerHTML = `<div class="tl-tip">🧪 실제 시험처럼 <b>청해 → 독해</b> 순서. 청해는 소리를 한 번만 들려주고, 독해는 제한 시간이 있어요. 끝나면 영역별 어림 점수와 틀린 문제 해설이 나와요.</div>
    ${Object.entries(JPT_MOCKS).map(([k, M]) => `<button class="jp-task" onclick="startJptMock('${k}')"><span class="jp-task-ic">${M.icon}</span><span class="jp-task-b"><b>${M.name}</b><small>${M.about} · 독해 ${M.rmin}분</small></span><span class="jp-task-m">시작 ›</span></button>`).join('')}
    ${jptHistoryHtml(5)}`;
}
function jptHistoryHtml(max) {
  const h = jptMockHistory().slice(0, max || 99);
  if (!h.length) return '<div class="tl-sub" style="margin-top:12px;">아직 모의고사 기록이 없어요.</div>';
  return `<div class="tl-sec">📈 모의고사 기록</div><table class="mini-table jp-hist"><tr><th>날짜</th><th>종류</th><th>청해</th><th>독해</th><th>합계</th></tr>${h.map(m => {
    const l = jptEst(m.L[0], m.L[1]), r = jptEst(m.R[0], m.R[1]), t = l + r;
    return `<tr><td>${md(m.d)}</td><td>${JPT_MOCKS[m.kind] ? JPT_MOCKS[m.kind].name.replace(' 모의고사', '') : ''}</td><td>${l}</td><td>${r}</td><td><b class="${t >= 650 ? 'jp-good' : t >= 600 ? 'jp-ok' : 'jp-low'}">${t}</b></td></tr>`; }).join('')}</table>`;
}

// ---------- 📊 기록 ----------
function renderJptRecord() {
  const el = document.getElementById('jrec-view'); if (!el) return;
  const wrong = jptWrongKeys();
  el.innerHTML = `${wrong.length ? `<button class="quick-link" style="width:100%; margin-bottom:10px;" onclick="startJptWrong()">🔁 틀린 문제 다시<small>${wrong.length}문항 · 최근에 틀린 것부터 20개</small></button>` : ''}
    <div class="tl-sec">🎯 파트별 정답률</div>
    <table class="mini-table jp-ptable"><tr><th>파트</th><th>정답률</th><th>푼 문항</th></tr>${JPT_PARTS.map(P => { const s = jptPartStat(P.p), d = s.o + s.x;
      return `<tr><td>${P.p}. ${P.name}</td><td>${d ? `<b class="${s.o / d >= 0.75 ? 'jp-good' : s.o / d >= 0.6 ? 'jp-ok' : 'jp-low'}">${Math.round(s.o / d * 100)}%</b>` : '—'}</td><td>${d}</td></tr>`; }).join('')}</table>
    <div class="tl-sub">600점 안정권은 파트마다 정답률 65~70% 이상. 🔴 낮은 파트부터 연습하세요.</div>
    ${jptHistoryHtml()}`;
}
