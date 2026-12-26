/* Read-only presentation rules. All wall clock strings use Asia/Seoul. */
const Attendance = (() => {
function inviteOnly(r) {
  const s = ['참석 대상','참가 자격'].map(k => String(r[k] ?? '')).join('|').toLowerCase().replace(/\s+/g,'');
  if (/누구나|일반인도?참[가석]가능|초[청대]자?외(?:에도?|의)?(?:일반인)?(?:도)?(?:참석|참가|참여|입장)?가능|전용(?:이)?아|만(?:이)?아|제한없/.test(s)) return false;
  return /초[청대](?:자|인|객|대상자?|(?:을?받은|된)(?:사람|분|자|인원))(?:전용|(?:에)?한(?:함|해|하여|정)|만(?:이)?(?=$|[|,.;()。]|가능|참석|참가|참여|입장|허용)|이?외(?:에는?)?(?:참석|참가|참여|입장)?(?:이)?(?:불가|금지))|(?:invite|invitation)[-]?only|invitedguestsonly/.test(s);
}

const restrictedVenue = /(?:https?:|www\.|zoom\.us|meet\.google|webex\.|teams\.microsoft|[?&](?:pwd|token|key)=|비밀|비공개|비밀번호|비번|암호|패스워드|접속\s*(?:코드|번호|키)|회의\s*(?:ID|아이디|번호)|인증\s*코드|pass(?:word|code)|access\s*code|meeting\s*id|\bpwd\b|\bpin\b)/i;
function eventBrief(r, esc) {
  const get = k => String(r[k] ?? '').trim();
  const raw = get('일시');
  const m = /^(\d{4}-\d{2}-\d{2})(?: ([01]\d|2[0-3]):([0-5]\d))?$/.exec(raw);
  const d = m && new Date(m[1]+'T00:00:00Z');
  const valid = !!m && Number.isFinite(d.getTime()) && d.toISOString().slice(0,10) === m[1];
  const uncertain = !!r._uncertain || !valid || !m[2];
  const when = valid && !r._uncertain ? raw + (m[2] ? '' : ' / 시각 미확인') : '미확인';
  const status = get('행사 상태').replace(/\s+/g,'');
  const canceled = /^(?:공식)?(?:행사|개최|진행)?취소(?:됨|확정|공식|\(공식\))?$|^cancelled?$|^canceled$/i.test(status);

  const parts = ['캠퍼스','건물','호실','장소'].map(get).filter(Boolean);
  const place = parts.some(x => restrictedVenue.test(x)) ? '접속 정보 비공개 / 공식 공지 확인' : [...new Set(parts)].join(' / ');
  const mode = r._format || get('참여 방식');
  const remote = /온라인|비대면|혼합|병행|하이브리드|온\s*[·ㆍ/＆&+-]?\s*오프|online|hybrid|zoom|webex/i.test(mode);
  const safe = x => restrictedVenue.test(x) || /@/.test(x) ? '공식 공지 확인' : x;
  const row = (label,value) => `<dt>${label}</dt><dd>${esc(value || '미확인')}</dd>`;
  let html = `<section class="event-brief" aria-label="행사 핵심 정보">`;
  if (canceled) html += '<p class="eb-warning" role="alert"><strong>행사 취소</strong> / 취소 공지를 확인하세요.</p>';
  if (uncertain) html += '<p class="eb-warning" role="alert"><strong>일시 확인 필요</strong> / 정확한 날짜와 시각을 공식 공지에서 확인하세요.</p>';
  if (inviteOnly(r)) html += '<p><strong>초청자 전용</strong></p>';
  html += '<dl>' + row('한국 시간(KST)',when) + row('참여 방식',safe(mode)) + row('장소',place);
  if (!canceled && !inviteOnly(r)) html += row('참석 대상',safe(get('참석 대상')));
  if (remote && !canceled && !inviteOnly(r)) {
    html += row('사전등록',safe(get('사전등록')));
    const mail = [get('참가 자격'),get('신청 방법'),get('비회원 절차')].filter(v=>/이메일|메일|e-?mail|기관 계정/i.test(v));
    html += row('이메일 조건', mail.length ? safe(mail.join(' / ')) : '미확인');
  }
  html += '</dl>';
  if (remote && !canceled && !inviteOnly(r)) html += '<p>신청 전 공식 공지에서 소속 기관 이메일이 필요한지 확인하세요.</p>';
  return html + '</section>';
}

  const missing = value => value == null || !String(value).trim() || ["명시 없음","미공지"].includes(value);
  const value = v => missing(v) ? "미공지" : String(v);
  const clock = (now = Date.now()) => new Date(now + 9 * 3600000).toISOString().slice(0,16).replace("T"," ");
  function format(r) {
    if (r["참여 방식"]) return r["참여 방식"];
    const place = (r["장소"] || "").trim();
    if (/^(?:온라인|비대면|zoom)(?:$|[ (,])/i.test(place) && !/병행|오프라인|일차만/.test(place)) return "온라인";
    if (/온\s*[^\w가-힣]?\s*오프라인|(?:온라인|zoom)\s*\)?\s*병행/i.test(place)) return "혼합";
    if (/\d+호\s*\+\s*zoom$/i.test(place)) return "혼합";
    return "미공지";
  }
  function fields(r) {
    return {
      _format:format(r), _campus:value(r["캠퍼스"]), _language:value(r["진행 언어"]),
      _host:value(r["주관기관"])
    };
  }
  function duration(r) {
    const start = r["일시"], end = r["종료 일시"];
    if (r._uncertain || ![start,end].every(t => /^\d{4}-\d\d-\d\d \d\d:\d\d$/.test(t))) return null;
    const parse = t => Date.parse(t.replace(" ","T")+":00+09:00");
    const a = parse(start), b = parse(end);
    if (!(b>a) || clock(a)!==start || clock(b)!==end) return null;
    return (b-a)/60000;
  }
function isPast(r, now) {
  if (!r || r._uncertain) return false;
  const start = String(r['일시'] ?? '').trim();
  const end = String(r['종료 일시'] ?? '').trim();
  const pattern = /^\d{4}-\d{2}-\d{2}(?: \d{2}:\d{2})?$/;
  if (!pattern.test(start)) return false;
  const minutes = typeof duration === 'function' ? duration(r) : null;
  if (Number.isFinite(minutes) && minutes > 0 && pattern.test(end)) {
    const endTime = end.length === 10 ? end + ' 00:00' : end;
    return now >= endTime;
  }
  return start.slice(0, 10) < now.slice(0, 10);
}
  function deadline(r, now) {
    const due = r["신청 마감"];
    if (!due) return {label:"미공지", closed:false};
    const dayOnly = due.length===10;
    const closed = dayOnly ? now.slice(0,10)>due : now>=due;
    const label = due + (dayOnly ? " (마감 시각 미공지)" : " (한국 시간)") + (closed ? " / 마감" : "");
    return {label,closed};
  }
  function safeLink(raw) {
    if (typeof raw!=="string" || !/^https:\/\/(?:[a-z0-9-]+\.)+[a-z]{2,63}(?:\/[a-z0-9._~/-]*)?$/i.test(raw)) return false;
    try {
      const url = new URL(raw);
      return !/(^|\.)(zoom\.us|zoom\.com|webex\.com|teams\.microsoft\.com|meet\.google\.com)$/.test(url.hostname) &&
        !/\/(?:\.{1,2}|j|join|invite|invitation|token|pwd|password|passcode|secret|auth|code|access-code)(?:\/|$)/i.test(raw);
    } catch { return false; }
  }
function routeGuide(r,actions,inactive){if(inactive||(actions||[]).some(a=>(Array.isArray(a)?a[0]:a)==='온라인 입장 안내'))return null;switch(r['사전등록']){case '필요':return ['온라인 입장','사전등록 후 주최 측 안내에서 접속 방법을 확인하세요.'];case '불필요':return ['온라인 입장','사전등록은 필요 없습니다. 주최 측 안내에서 접속 방법을 확인하세요.'];case '명시 없음':default:return ['온라인 입장','주최 측 안내에서 사전등록 필요 여부와 접속 방법을 확인하세요.'];}}
  function guide(r, now = clock()) {
    const mode = format(r), day = r["일시"].slice(0,10), minutes = duration(r);
    const due = deadline(r,now);
    const ended = !r._uncertain && (minutes ? r["종료 일시"]<=now : day<now.slice(0,10));
    const inactive = inviteOnly(r) || r["행사 상태"]==="공식 취소" || r._uncertain ||
      ["공지 삭제","접속 실패"].includes(r["확인 결과"]) || ended;
    const reviewed = !inactive && r["확인 결과"]==="확인 성공" && ["정상","변경"].includes(r["행사 상태"]) &&
      !!r["마지막 확인"] && r["마지막 확인"]===r["공개 경로 검토"] && r["마지막 확인"]<=now;
    const actions = [];
    if (reviewed) {
      const used = new Set((r["상세URL"] || "").split(/[|;\s]+/));
      const add = (name,key) => {
        const url = r[key];
        if (safeLink(url) && !used.has(url)) { used.add(url); actions.push([name,url]); }
      };
      if (!due.closed && r["사전등록"]!=="불필요") add("공식 신청","신청URL");
      if (["대면","혼합"].includes(mode)) add("건물 지도","지도URL");
      if (["온라인","혼합"].includes(mode)) add("온라인 입장 안내","입장URL");
    }
    const eligibility = value(r["참석 대상"]);
    const registration = value(r["사전등록"]);
    const apply = [["참석 대상",eligibility],["사전등록", registration]];
    if (r["참가 자격"]) apply.push(["참가 자격",r["참가 자격"]]);
    if (registration!=="불필요") {
      apply.push(["신청 마감",due.label]);
      if (!inactive && !due.closed) {
        apply.push(["신청 방법",r["신청 방법"] || (actions.some(a=>a[0]==="공식 신청") ? "아래 공식 신청 링크 이용" : "미공지")]);
        apply.push(["비회원 절차",eligibility==="서울대 구성원만" ? "구성원 전용" : value(r["비회원 절차"])]);
      }
    }
    const venue = [["참여 방식",mode]];
    const physical = [r["캠퍼스"],r["건물"],r["호실"]].filter(Boolean).join(" ");
    if (mode!=="온라인" && physical) venue.push(["세부 위치",physical]);
    if (r["장소"] && r["장소"]!==physical) venue.push(["장소 원문",r["장소"]]);
    if (!physical && !r["장소"] && mode!=="온라인") venue.push(["장소","미공지"]);
    venue.push(["진행 언어",value(r["진행 언어"])]);
    venue.push(["종료 시각",minutes ? r["종료 일시"]+" (총 "+minutes+"분)" : r._uncertain ? "일시 확인 필요" :
      r["판단 근거"]?.startsWith("종료 시각 불일치") ? "공식 일정표와 본문이 다릅니다. 아래 판단 근거를 확인하세요." : "미공지"]);
const online = routeGuide(r, actions, inactive || !["온라인","혼합"].includes(mode));
if (online) venue.push(online);
    const access = ["참가비","계단 없는 경로","자막","장애인 화장실","문의 안내"].map(k=>[k,value(r[k])]);
    const note = ended ? "지난 일정입니다." :
      inactive ? "최신 공지에서 행사 상태를 확인하세요." :
      due.closed ? "신청 마감이 지났습니다." :
      eligibility==="미공지" || registration==="미공지" ? "참석 대상과 사전등록 여부를 주최 측에 확인하세요." : "";
    return {apply,venue,access,actions,note};
  }
  function eligible(r) {
    return !r._uncertain && r["행사 상태"]!=="공식 취소" &&
      !["공지 삭제","접속 실패"].includes(r["확인 결과"]) &&
      /^\d{4}-\d\d-\d\d \d\d:\d\d$/.test(r["일시"]);
  }
  function related(row,group,now=clock()) {
    if(!row["주제"] || row["주제"]==="미분류") return [];
    const result=[];
    for(const r of group) {
      if (r.id===row.id || r["주제"]!==row["주제"] || !eligible(r) ||
          r["일시"]<=now || (!row._uncertain && r["일시"]<=row["일시"])) continue;
      if (r["신청 마감"] && deadline(r,now).closed && r["사전등록"]==="필요") continue;
      result.push(r);
      if(result.length===3)break;
    }
    return result;
  }
  function canSave(r) {
    return eligible(r) && !!duration(r) && r["확인 결과"]==="확인 성공" && !!r["마지막 확인"];
  }
  function calendar(r,stamp=Date.now()) {
    if(!canSave(r))return null;
    const escape = value => String(value ?? '').replace(/\\/g, () => '\\\\').replace(/\r\n|\r|\n/g, () => '\\n').replace(/[,;]/g, ch => '\\' + ch);
    const utc=ms=>new Date(ms).toISOString().replace(/[-:]/g,"").slice(0,15)+"Z";
    const toTime=t=>utc(Date.parse(t.replace(" ","T")+":00+09:00"));
    const fold=line=>{
      let size=0,out="";
      for(const ch of line){
        const bytes=new TextEncoder().encode(ch).length;
        if(size+bytes>75){out+="\r\n ";size=1;}
        size+=bytes;out+=ch;
      }
      return out;
    };
    const lines=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//HCAIL//Seminars//KO","BEGIN:VEVENT",
      "UID:"+escape(r.id)+"@seminars.local","DTSTAMP:"+utc(stamp),
      "DTSTART:"+toTime(r["일시"]),"DTEND:"+toTime(r["종료 일시"]),
      "SUMMARY:"+escape(r["세미나 제목"]),"LOCATION:"+escape(r["장소"]),
      "DESCRIPTION:"+escape("참석 전 일시와 장소를 다시 확인하세요.\n"+r["상세URL"]),
      "END:VEVENT","END:VCALENDAR"];
    return lines.map(fold).join("\r\n")+"\r\n";
  }
  return {inviteOnly,eventBrief,restrictedVenue,isPast,fields,guide,duration,clock,related,canSave,calendar};
})();
if (typeof module!=="undefined") module.exports=Attendance;

// 공개 전문을 직접 확인한 원문만 연결한다.
const REVIEWED_ABSTRACTS = [
  {
    "id": "2485a09a-edca-50c4-b7e5-4e5a9a210791",
    "url": "https://physics.ewha.ac.kr/physics/board/seminar-coloquium.do?mode=view&articleNo=809635&article.offset=0&articleLimit=10",
    "checked": "2026-12-27 01:46",
    "title": "Interplay of Electronic, Magnetic, and Lattice Degrees of Freedom in MT6X6 Kagome Materials",
    "start": "2027-01-20 15:00",
    "publicFullText": true
  },
  {
    "id": "55c941b3-cda6-5ed5-b681-fdb1f74a5ea3",
    "url": "https://myr.ewha.ac.kr/pharmind/board/academic-event.do?articleNo=804807&mode=view",
    "checked": "2026-12-27 01:46",
    "title": "The Role of Biomarkers in Advancing Early-Phase Clinical Development in CLL",
    "start": "2027-01-12 10:00",
    "publicFullText": true
  }
];
function publicAbstractLink(row, reviewed, escapeHTML) {
  if (!row || !Array.isArray(reviewed) || typeof escapeHTML !== "function") return "";

  const { id, 상세URL: url, "마지막 확인": checked, "세미나 제목": title, 일시: start, "참석 대상": audience } = row;
  const filled = s => typeof s === "string" && s.trim() !== "";

  if (row._uncertain || Attendance.inviteOnly(row) || /비공개|로그인필수|접근제한/.test(String(row["참가 자격"]||"").replace(/\s/g,"")) ||
      (!filled(id) && !Number.isFinite(id)) ||
      ![url, checked, title, start, audience].every(filled) ||
      row["확인 결과"] !== "확인 성공" || row["행사 상태"] !== "정상" ||
      /초청|초대|비공개|전용|한정|관계자만|회원만|로그인필수|접근제한(?!없)/.test(audience.replace(/\s/g, ""))) return "";

  const m = /^https:\/\/(?:physics\.ewha\.ac\.kr\/physics\/board\/seminar-coloquium|myr\.ewha\.ac\.kr\/pharmind\/board\/academic-event)\.do\?(.+)$/.exec(url);
  if (!m) return "";

  const keys = new Set();
  for (const pair of m[1].split("&")) {
    if (!/^(?:mode=view|(?:articleNo|article\.offset|articleLimit)=\d+)$/.test(pair)) return "";
    const key = pair.split("=")[0];
    if (keys.has(key)) return "";
    keys.add(key);
  }
  if (!keys.has("mode") || !keys.has("articleNo")) return "";

  if (!reviewed.some(r => r?.id === id && r.url === url &&
      r.checked === checked && r.title === title && r.start === start &&
      r.publicFullText === true)) return "";

  return `<div class="actions"><a class="abstract-link" href="${escapeHTML(url)}#cms-content" target="_blank" rel="noopener noreferrer">초록 전문 보기 ↗</a></div>`;
}

Attendance.abstractLink = (row, esc) => publicAbstractLink(row, REVIEWED_ABSTRACTS, esc);

const APPROVED_SERIES = [
  {
    "name": "GIST-LFANT in Gwangju",
    "url": "https://mse1.gist.ac.kr/prog/bbsArticle/BBSMSTR_000000012431/view.do?nttId=B000000106493Up0dR1c",
    "weekday": "",
    "items": [
      {
        "id": "cfc96d71-3212-5709-8e51-a8a892aba656",
        "title": "GIST-LFANT in Gwangju — Background 1",
        "start": "2027-01-06 13:30",
        "checked": "2026-12-27 01:46",
        "label": "Background 1"
      },
      {
        "id": "5f29a5ba-1e5b-5679-b379-8245da4de885",
        "title": "GIST-LFANT in Gwangju — Background 2",
        "start": "2027-01-06 15:00",
        "checked": "2026-12-27 01:46",
        "label": "Background 2"
      },
      {
        "id": "5dfad5d5-d754-5a55-b7bc-0d12743614d4",
        "title": "GIST-LFANT in Gwangju — Background 3",
        "start": "2027-01-07 10:30",
        "checked": "2026-12-27 01:46",
        "label": "Background 3"
      },
      {
        "id": "21ad277f-6df5-5c80-bdcd-f78a07f3b754",
        "title": "GIST-LFANT in Gwangju — Aubert 1",
        "start": "2027-01-07 14:00",
        "checked": "2026-12-27 01:46",
        "label": "Aubert 1"
      },
      {
        "id": "7d076806-ffab-5896-a827-0897f9ff3280",
        "title": "GIST-LFANT in Gwangju — Aubert 2",
        "start": "2027-01-08 10:30",
        "checked": "2026-12-27 01:46",
        "label": "Aubert 2"
      },
      {
        "id": "94f1a744-2bd8-5262-a8ad-6b3e68211fbd",
        "title": "GIST-LFANT in Gwangju — Aubert 3",
        "start": "2027-01-08 14:00",
        "checked": "2026-12-27 01:46",
        "label": "Aubert 3"
      }
    ]
  },
  {
    "name": "세계는 어떻게 연결되는가",
    "url": "https://www.snu.ac.kr/snunow/events?md=v&bbsidx=181301",
    "weekday": "",
    "items": [
      {
        "id": "0796d6b1-19ec-512a-b94a-67a6ba9e118b",
        "title": "비교는 연대로 나아갈 수 있을까: 동아시아 비교문학 속 난민・이주민, 여성・퀴어, 비인간들",
        "start": "2027-01-07 16:00",
        "checked": "2026-12-25 21:25",
        "label": "(1)"
      },
      {
        "id": "edb5cc3c-5eb5-54e3-9ec8-c601b947e8f8",
        "title": "한국영화와 세계: ‘뉴 코리안 시네마’의 발견과 미국 내 아시아영화 연구의 탄생",
        "start": "2027-01-08 14:00",
        "checked": "2026-12-25 21:25",
        "label": "(2)"
      },
      {
        "id": "d9e35dba-bea0-57da-915c-8b53a17b0a6a",
        "title": "에코테크닉스의 세계: 창조된 몸들, 도래하는 몸들",
        "start": "2027-01-15 16:00",
        "checked": "2026-12-25 21:25",
        "label": "(3)"
      }
    ]
  }
];
function seriesHTML(row, rows, approved, esc) {
  if (!row || !Array.isArray(rows) || !Array.isArray(approved)) return "";

  const series = approved.filter(s =>
    Array.isArray(s?.items) && s.items.some(a => a?.id === row.id)
  );
  if (series.length !== 1) return "";

  const [{ name, url, weekday, items }] = series;
  if (!name || !url) return "";

  const valid = (r, a) => r && r.id === a.id &&
    r["세미나 제목"] === a.title && r["일시"] === a.start &&
    r["상세URL"] === url && r["마지막 확인"] === a.checked &&
    r["확인 결과"] === "확인 성공" && r["행사 상태"] === "정상" &&
    !r._uncertain && !Attendance.inviteOnly(r) && rows[r._i]?.id === r.id && Number.isSafeInteger(r._i) && r._i >= 0;

  const list = [];
  for (const a of items) {
    if (!a || a.id == null || a.id === "" || !a.title || !a.start || !a.checked) return "";
    const found = rows.filter(r => r?.id === a.id);
    const r = found[0];
    if (found.length !== 1 || !valid(r, a) || list.includes(r) ||
        rows.some(x => x && x !== r && x._i === r._i)) return "";
    list.push(r);
  }

  const p = items.findIndex(a => a.id === row.id);
  if (!valid(row, items[p]) || row._i !== list[p]._i) return "";

  const known = s => typeof s === "string" && s.trim() && s.trim() !== "미정" ? s : "";
  const text = (...parts) => esc(parts.filter(Boolean).join(" · "));
  const button = (i, dir = "") => {
    const a = items[i];
    if (!a) return "";
    const state = i === p ? ' aria-current="true" disabled' : "";
    return `<button type="button" data-i="${esc(String(list[i]?._i ?? row._i))}"${state}>` +
      `<time>${a ? esc(a.start) : ""}</time>` +
      `<span>${text(dir, i === p ? "현재 회차" : "", a.title.includes(known(a.label)) ? "" : known(a.label), a.title)}</span></button>`;
  };

  return `<section class="related series"><h3>시리즈 전체 회차 · ${text(name, known(weekday))}</h3>` +
    `<div role="group" aria-label="회차 이동">${button(p - 1, "이전 회차")}${button(p + 1, "다음 회차")}</div>` +
    `<ul style="list-style:none;padding:0">${items.map((_, i) => `<li>${button(i)}</li>`).join("")}</ul></section>`;
}
Attendance.series = (row, rows, esc) => seriesHTML(row, rows, APPROVED_SERIES, esc);

if (typeof window !== "undefined") {
// SAVED_WIDGET
(() => {
  'use strict';
  const KEY = 'public-events:saved:v1';
  const TOGGLE = 'button[data-saved-toggle]';
  const mounted = new WeakMap();

  // UTC 왕복은 달력 검증용이며, 한국 현지 시각끼리는 원문으로 비교한다.
  function valid(s) {
    if (typeof s !== 'string' || !/^(?!0000)\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(s)) return false;
    const iso = s.replace(' ', 'T') + ':00.000Z';
    const d = new Date(iso);
    return Number.isFinite(d.getTime()) && d.toISOString() === iso;
  }

  function el(tag, text = '') {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
  }

  window.makeSaved = function (rows, root, open) {
    mounted.get(root)?.();
    const data = new Map(rows.map(r => [r.id, {
      ...r, timed: valid(r.start) && valid(r.end) && r.start < r.end
    }]));
    const allowed = id => data.get(id)?.cancelled === false;

    root.innerHTML = `
      <style>
        .saved-events,.saved-events .btn,.btn[data-saved-toggle]{
          box-sizing:border-box;min-width:0;max-width:100%;
          white-space:normal;overflow-wrap:anywhere
        }
        .saved-events summary{cursor:pointer}
        .saved-events ul{list-style:none;padding:0}
        .saved-events li{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem;margin:.75rem 0}
        .saved-events li>div{flex:1 1 15rem;min-width:0}
        .saved-events small,.saved-events strong{display:block}
        @media(max-width:30rem){.saved-events .btn{width:100%}}
      </style>
      <p role="status"></p>
      <details class="saved-events">
        <summary aria-live="polite"></summary>
        <p>북마크한 행사가 없습니다.</p>
        <ul aria-label="북마크한 행사 목록"></ul>
      </details>`;

    const status = root.querySelector('[role="status"]');
    const summary = root.querySelector('summary');
    const empty = root.querySelector('details p');
    const list = root.querySelector('ul');

    function storage(fn) {
      try {
        const result = fn(window.localStorage);
        status.textContent = '북마크는 이 브라우저에만 저장됩니다.';
        return result;
      } catch {
        status.textContent = '이 브라우저에 저장할 수 없습니다. 변경 사항은 현재 페이지에서만 유지됩니다.';
      }
    }

    let ids;
    try {
      ids = JSON.parse(storage(s => s.getItem(KEY)) || '[]');
    } catch {
      status.textContent = '이전 북마크를 읽을 수 없습니다.';
    }
    const saved = new Set(Array.isArray(ids) ? ids.filter(allowed) : []);

    function sync(b) {
      const r = data.get(b.dataset.savedToggle);
      if (!r) return;
      const on = saved.has(r.id);
      const label = r.cancelled ? '취소된 행사' : on ? '북마크 해제' : '북마크 추가';
      b.disabled = r.cancelled;
      b.setAttribute('aria-pressed', String(on));
      b.setAttribute('aria-label', `${label}: ${r.title}`);
      if (b.textContent !== label) b.textContent = label;
    }

    function control(r, detail = false) {
      const b = el('button', r.title);
      b.type = 'button';
      b.className = 'btn';
      if (detail) {
        b.dataset.savedOpen = r.id;
        b.setAttribute('aria-label', `${r.title} 상세 보기`);
      } else {
        b.dataset.savedToggle = r.id;
        sync(b);
      }
      return b;
    }

    function render() {
      const selected = Array.from(saved, id => data.get(id));
      summary.textContent = `내 북마크 (${selected.length})`;
      empty.hidden = selected.length > 0;
      list.replaceChildren();

      for (const r of selected) {
        const li = el('li'), info = el('div');
        info.append(control(r, true));
        if (!r.timed) {
          info.append(el('strong', '시간 확인 불가'));
        } else {
          info.append(el('small', `${r.start} ~ ${r.end}`));
          if (selected.some(b => b !== r && b.timed &&
              r.start < b.end && b.start < r.end)) {
            info.append(el('strong', '시간 겹침'));
          }
        }
        li.append(info, control(r));
        list.append(li);
      }
      document.querySelectorAll(TOGGLE).forEach(sync);
    }

    function click(e) {
      const b = e.target.closest?.(`${TOGGLE},button[data-saved-open]`);
      if (!b || b.disabled) return;
      const { savedOpen, savedToggle: id } = b.dataset;
      if (savedOpen !== undefined) {
        if (root.contains(b) && allowed(savedOpen)) open(savedOpen);
        return;
      }
      if (!allowed(id)) return;
      const removing = list.contains(b);
      if (!saved.delete(id)) saved.add(id);
      storage(s => s.setItem(KEY, JSON.stringify([...saved])));
      render();
      if (removing) (list.querySelector(TOGGLE) || summary).focus();
    }

    // 이전에 생성한 HTML을 뒤늦게 삽입해도 현재 상태로 맞춘다.
    const observer = new MutationObserver(records => {
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (node.nodeType !== 1) continue;
          if (node.matches(TOGGLE)) sync(node);
          node.querySelectorAll(TOGGLE).forEach(sync);
        }
      }
    });

    render();
    document.addEventListener('click', click);
    observer.observe(document, { childList: true, subtree: true });

    function destroy() {
      document.removeEventListener('click', click);
      observer.disconnect();
    }
    mounted.set(root, destroy);
    return {
      button: id => data.has(id) ? control(data.get(id)).outerHTML : '',
      destroy
    };
  };
})();
}
