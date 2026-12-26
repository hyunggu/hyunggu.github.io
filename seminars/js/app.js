function looksAutomated() {
  const ua = navigator.userAgent || "";
  if (navigator.webdriver) return true;
  return /HeadlessChrome|PhantomJS|Puppeteer|Playwright|Selenium|bot\b|crawl|spider|scrap|GPTBot|ChatGPT|OAI-SearchBot|Claude|anthropic|Perplexity|CCBot|Bytespider|Amazonbot|Applebot|meta-external|cohere|Diffbot|python|curl|wget|httpx|node-fetch|axios/i.test(ua);
}
async function decodePayload() {
  const b = Uint8Array.from(atob(PAYLOAD), c => c.charCodeAt(0));
  let x = SEED >>> 0;
  for (let i = 0; i < b.length; i++) { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; b[i] ^= x & 255; }
  const stream = new Blob([b]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
  return JSON.parse(await new Response(stream).text());
}
(async () => {
  const boot = document.getElementById("boot");
  if (looksAutomated()) { boot.textContent = "자동화된 브라우저나 수집 프로그램에서는 세미나 목록을 표시하지 않습니다."; return; }
  let data;
  try { data = await decodePayload(); }
  catch (e) { boot.textContent = "이 브라우저에서는 목록을 표시할 수 없습니다. 최신 Chrome, Safari, Firefox, Edge에서 열어 주세요."; return; }
  main(data);
})();
function classify(r){
  const norm=s=>' '+String(s??'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}_]+/gu,' ')+' ';
  const title=norm(r['세미나 제목']);
  const topic=norm(r['주제']);
  const match=(s,p)=>new RegExp(' (?:'+p+')(?:은|는|이|가|을|를|의|와|과|에|에서|로|으로)? ').test(s);
  const tags=[];
  if(r.AI===true) tags.push('AI 관련');
  if(String(r['주제']??'').trim()==='HCI') tags.push('HCI');
  const rules=[
    ['로보틱스','로보틱스|로봇(?:공학|기술|학)?|의료 ?로봇|협동 ?로봇|robot(?:s|ic|ics)?'],
    ['디지털헬스','디지털 ?헬스(?:케어)?|디지털 ?의료|digital health(?:care)?|digital health care|ehealth'],
    ['의료정보학','의료 ?정보학|의학 ?정보학|보건 ?정보학|(?:medical|clinical|health|biomedical) informatics'],
    ['뇌과학','뇌 ?과학|신경 ?과학|인지 ?신경 ?과학|neurosciences?|brain sciences?'],
    ['인지과학','인지 ?과학|인지 ?심리학|인지 ?신경 ?과학|cognitive (?:science|sciences|psychology|neuroscience)'],
    ['반도체','반도체(?:공학|소자|기술)?|semiconductors?'],
    ['컴퓨터과학','컴퓨터 ?(?:과학|공학)|전산학|computer (?:science|engineering)'],
    ['접근성','접근성|웹 ?접근성|디지털 ?접근성|정보 ?접근성|accessibility|assistive technolog(?:y|ies)|보조 ?공학'],
    ['데이터 시각화','데이터 ?시각화|정보 ?시각화|(?:data|information) visuali[sz]ation'],
    ['통계분석','통계(?:적)? ?분석|통계학|통계 ?모형|statistical (?:analysis|analyses|modeling|modelling|inference)|statistics'],
    ['가상증강현실','가상 ?현실|증강 ?현실|혼합 ?현실|확장 ?현실|가상 ?증강 ?현실|(?:virtual|augmented|mixed|extended) reality']
  ];
  for(const [k,p] of rules) if(match(title,p)||match(topic,p)) tags.push(k);
  return {_tags:tags,_kind:explicitKind(r['세미나 제목'])};
}
function explicitKind(title) {
  const s = String(title ?? '').normalize('NFKC');
  if (/웨비나|웹\s*세미나|\bwebinars?\b/i.test(s)) return '웨비나';
  if (/심포지[엄움]|\b(?:symposiums?|symposia)\b/i.test(s)) return '심포지엄';
  if (/학술\s*대회|학술\s*회의|[컨콘]퍼런스|\bconferences?\b/i.test(s)) return '학술대회';
  if (/워크\s*[숍샵]|\bworkshops?\b/i.test(s)) return '워크숍';
  if (/콜로[퀴키][움엄]|\b(?:colloquiums?|colloquia)\b/i.test(s)) return '콜로퀴움';
  if (/논문\s*(?:공개\s*)?발표|\bpaper[\s-]+presentations?\b/i.test(s)) return '논문발표';
  if (/포럼|\bforums?\b/i.test(s)) return '포럼';
  if (/특강|특별\s*강[연의]|초청\s*강연|\b(?:special|invited)[\s-]+lectures?\b/i.test(s)) return '특강';
  if (/세미나|\bseminars?\b/i.test(s)) return '세미나';
  return '유형 미확인';
}
function initTags(select,rows){
  const tags=new Set(rows.flatMap(r=>r._tags||[]));
  select.options.length=1;
  for(const t of [...tags].sort((a,b)=>a.localeCompare(b,'ko'))) select.add(new Option(t,t));
}
function differs(v,wanted){
  return !!wanted&&(Array.isArray(v)?!v.includes(wanted):v!==wanted);
}
function tally(counts,v){
  for(const x of (Array.isArray(v)?v:[v])) counts.set(x,(counts.get(x)||0)+1);
}
function university(r) {
  const name = String(r["대학"] ?? '').trim();
  if (name) return name;
  try {
    const u = new URL(r["상세URL"], 'https://www.snu.ac.kr/');
    const host = u.hostname.toLowerCase().replace(/\.$/, '');
    if (['http:', 'https:'].includes(u.protocol) &&
        (host === 'kaist.ac.kr' || host.endsWith('.kaist.ac.kr'))) {
      return 'KAIST';
    }
  } catch {}
  return '서울대학교';
}

function schoolSummary(rows) {
  let snu = 0, kaist = 0;
  for (const r of rows) {
    const school = university(r);
    if (school === '서울대학교') snu++;
    if (school === 'KAIST') kaist++;
  }
  return `서울대학교 ${snu}건 / KAIST ${kaist}건`;
}

function universityTerms(r) {
  const school = university(r);
  if (school === 'KAIST') {
    return 'KAIST kaist 카이스트 한국과학기술원 Korea Advanced Institute of Science and Technology';
  }
  if (school === '서울대학교') {
    return '서울대학교 서울대 SNU snu Seoul National University';
  }
  return school;
}


function setupResearch(render,openEvent){
  const input=document.getElementById('researchQ');
  const out=document.getElementById('researchResults');
  const aliases=new Map(),index=new WeakMap();
  const groups=[
    'AI 인공지능','사용자 이용자 인간 사람 human humans user users people',
    '신뢰 믿음 신뢰도 신뢰성 trust trusting trustworthy trustworthiness',
    '의사결정 결정 판단 선택 decision decisions decisionmaking judgment judgement choice choices',
    '상호작용 interaction interactions','로봇 robot robots robotics','데이터 data',
    '머신러닝 기계학습 ml','딥러닝 심층학습','LLM 대규모언어모델 거대언어모델 llms',
    '공정성 공정 형평성 fairness equity','편향 편견 bias biases','윤리 ethics ethical',
    '개인정보 프라이버시 사생활 privacy','보안 security cybersecurity',
    '교육 교육학 education educational teaching','학습 learning','인지 cognition cognitive',
    '건강 보건 헬스케어 health healthcare','의료 의학 medical medicine clinical',
    '기후 기후변화 climate','환경 environment environmental','에너지 energy',
    '경제 경제학 economy economics economic','금융 finance financial',
    '사회 society social','불평등 inequality','정책 policy policies','언어 language linguistic'
  ];
  for(const group of groups){
    const a=group.split(' ');
    for(const w of a) aliases.set(w.toLowerCase(),a[0]);
  }
  const stop=new Set('어떤 어떻게 무엇 무엇인가 왜 얼마나 영향 효과 관계 연구 방법 대한 관한 위한 통해 미치는 미치는가 주는 주는가 하는 하는가 있는 있는가 할 수 있다 그리고 또는 및 the a an and or of in on to for with from how what why does do is are can impact effect effects study research'.split(' '));
  function tokens(value){
    const text=String(value??'').normalize('NFKC').toLowerCase()
      .replace(/artificial[\s-]+intelligence|인공\s+지능/g,'ai')
      .replace(/decision[\s-]+making|의사\s+결정/g,'의사결정')
      .replace(/machine[\s-]+learning|기계\s+학습/g,'머신러닝')
      .replace(/deep[\s-]+learning|딥\s+러닝/g,'딥러닝')
      .replace(/large[\s-]+language[\s-]+models?/g,'llm');
    const set=new Set();
    for(let w of text.match(/[a-z0-9가-힣]+/g)||[]){
      if(stop.has(w)) continue;
      if(!aliases.has(w)) w=w.replace(/(으로부터|에서는|에게는|으로는|에서|에게|으로|에는|부터|까지|보다|처럼|하고|[은는이가을를의와과에로도만])$/,'');
      if(w.length>1&&!stop.has(w)) set.add(aliases.get(w)||w);
    }
    return set;
  }
  const weight=k=>k==='AI'?1:k==='사용자'?2:10;
  let empty,keys,priority,memo;
  function sync(){
    empty=!input.value.trim();
    keys=[...tokens(input.value)];
    priority=Math.max(0,...keys.map(weight));
    memo=new WeakMap();
    out.textContent='';
  }
  function match(r){
    if(memo.has(r)) return memo.get(r);
    if(!index.has(r)) index.set(r,[tokens(r['세미나 제목']),tokens(r['주제'])]);
    const [title,topic]=index.get(r);
    const t=keys.filter(k=>title.has(k));
    const p=keys.filter(k=>topic.has(k));
    const hits=[...new Set([...t,...p])];
    const score=hits.some(k=>weight(k)===priority)
      ?hits.reduce((n,k)=>n+weight(k)*(title.has(k)?3:2),0):0;
    const result={r,score,t,p};
    memo.set(r,result);
    return result;
  }
  sync();
  input.addEventListener('input',()=>{sync();render();});
  return {
    accept(r){return empty||match(r).score>0;},
    show(rows){
      out.textContent='';
      if(empty) return;
      const top=rows.map(match).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,5);
      if(!top.length){out.textContent='일치하는 세미나가 없습니다. 다른 핵심어를 입력해 보세요.';return;}
      top.forEach(({r,t,p},i)=>{
        const btn=document.createElement('button');
        btn.type='button';
        btn.className='srq-item';
        btn.textContent=[`${i+1}. ${r['세미나 제목']||'제목 없음'}`,r['일시'],t.length?'제목 일치: '+t.join(' · '):'',p.length?'주제 일치: '+p.join(' · '):''].filter(Boolean).join('\n');
        btn.addEventListener('click',()=>openEvent(r));
        out.appendChild(btn);
      });
    },
    reset(){input.value='';sync();}
  };
}
function setupGeo(render) {
  const $ = id => document.getElementById(id);
  const points = {
    gwanak: [126.952, 37.460],
    hongneung: [127.047, 37.594],
    daejeon: [127.363, 36.369]
  };
  let selected = 'all';

  function locate(r) {
    if (String(r['참여 방식'] || '').trim() === '온라인') return 'online';
    if (r._school === '서울대학교' && String(r['캠퍼스'] || '').includes('관악')) return 'gwanak';
    if (r._school === 'KAIST') {
      if (r['캠퍼스'] === '대전') return 'daejeon';
      const b = String(r['건물'] || '').replace(/\s+/g, '');
      if (/양분순빌딩|E16-1\b/i.test(b)) return 'daejeon';
      if (b.includes('수펙스경영관')) return 'hongneung';
    }
    return 'unknown';
  }

  const items = ['all', ...Object.keys(points), 'online', 'unknown'].map(id => {
    const btn = $('geo-' + id);
    const pin = points[id] && $('pin-' + id);
    const click = () => { select(id); render(); };
    btn.addEventListener('click', click);
    if (pin) {
      const [lon, lat] = points[id];
      pin.setAttribute('transform', `translate(${(lon - 124.5) * 50} ${(39 - lat) * 62})`);
      pin.addEventListener('click', click);
      pin.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (!e.repeat) click();
        }
      });
    }
    return { id, btn, pin, name: btn.textContent.trim() };
  });

  function select(id) {
    selected = id;
    for (const item of items) {
      const pressed = String(item.id === id);
      item.btn.setAttribute('aria-pressed', pressed);
      item.pin?.setAttribute('aria-pressed', pressed);
    }
  }

  function show(rows) {
    const counts = Object.fromEntries(items.map(({ id }) => [id, 0]));
    counts.all = rows.length;
    for (const r of rows) counts[locate(r)]++;
    for (const { id, btn, pin, name } of items) {
      const label = `${name} ${counts[id]}건`;
      btn.textContent = label;
      if (pin) {
        $('label-' + id).textContent = label;
        pin.setAttribute('aria-label', label);
      }
    }
  }

  select('all');
  show([]);
  return {
    accept: r => selected === 'all' || locate(r) === selected,
    show,
    reset: () => select('all')
  };
}

// 기존 페이지 연결: const geo = setupGeo(render);
// render 내부: geo.show(rows); const filtered = rows.filter(geo.accept);
// 전체 초기화 내부: geo.reset(); 이후 기존 render() 한 번 호출

function main(DATA) {
  for (const r of DATA) {
    for (const k of ['장소','이전 장소','건물','호실','캠퍼스']) {
      if (Attendance.restrictedVenue.test(r[k]||'')) r[k]='공식 공지 확인';
    }
    if (Attendance.inviteOnly(r)) {
      r['참석 대상']='초청자 전용';
      r['상세URL']=urlsOf(r).filter(u=>!/(?:zoom\.(?:us|com)|meet\.google|webex\.|teams\.microsoft|[?&](?:pwd|token|key)=)/i.test(u) && u!==r['신청URL'] && u!==r['입장URL']).join(' ');
    }
  }
const W = ["일","월","화","수","목","금","토"];
const $ = id => document.getElementById(id);
if (!DATA.length) {
  $("boot").textContent = "아직 등록된 세미나가 없습니다.";
  return;
}
function todayKST() {
  const s = new Date(Date.now() + 9 * 3600e3).toISOString();
  return s.slice(0, 10);
}
let TODAY = todayKST();
function fill(sel, key) {
  const c = Object.create(null);
  DATA.forEach(r => { c[r[key]] = (c[r[key]] || 0) + 1; });
  Object.entries(c).sort((a, b) => b[1] - a[1]).forEach(([v, n]) => {
    const o = document.createElement("option"); o.value = v; o.textContent = v; sel.appendChild(o);
  });
}
fill($("college"), "주관 단과대학"); fill($("reg"), "사전등록"); fill($("aud"), "참석 대상");
fill($("department"), "주관 학과"); fill($("subject"), "주제");
DATA.forEach(r => {
  Object.assign(r,Attendance.fields(r),classify(r));
  r._school=university(r);
  const flags = SOURCE_FLAGS[r.id] || {};
  r._boards = flags.boards || [];
  r._uncertain = flags.date === r["일시"] && r["확인 결과"] !== "확인 성공" &&
    (flags.undated ? "행사일 미확인" : flags.conflict ? "일시 대조 필요" : "");
  r._day = r["일시"].slice(0, 10);
  r._time = r["일시"].slice(11).trim();
  r._hay = [universityTerms(r), r["세미나 제목"], ...r._tags, r._kind, r["주제"], r["주제"] === "HCI" ? "인간컴퓨터상호작용 인간컴퓨터 상호작용 인간 컴퓨터상호작용 인간 컴퓨터 상호작용 인간-컴퓨터 상호작용 인간-컴퓨터상호작용 인간-컴퓨터-상호작용 human computer interaction human-computer interaction human-computer-interaction humancomputerinteraction" : "", r.AI ? "AI 인공지능" : "", r["연사"], r["장소"], r["주관기관"], r["건물"], r["호실"], r["캠퍼스"], r["진행 언어"], r["소개"], r["주관 학과"], r["주관 단과대학"], r["게시된 게시판"]].join(" ").normalize("NFC").toLowerCase();
});
initTags($("tag"),DATA);
const extraFields = {kind:"_kind",format:"_format",campus:"_campus",language:"_language",organizer:"_host"};
for (const [id,key] of Object.entries(extraFields)) fill($(id),key);
DATA.sort((a, b) => a["일시"].localeCompare(b["일시"]));
const dated = DATA.filter(r => !r._uncertain);
const FIRST = dated[0]?._day || TODAY, LAST = dated.at(-1)?._day || TODAY;
const multiYear = FIRST.slice(0, 4) !== LAST.slice(0, 4);
const monthName = day => day.slice(0, 4) + "년 " + Number(day.slice(5, 7)) + "월";
const period = FIRST.slice(0, 7) === LAST.slice(0, 7) ? monthName(FIRST) :
  monthName(FIRST) + " ~ " + (multiYear ? monthName(LAST) : Number(LAST.slice(5, 7)) + "월");
$("page-title").textContent = document.title = "서울대와 KAIST 세미나 " + period;
const updated = typeof UPDATED === "string" ? UPDATED : "미확인";
$("coverage").textContent = "전체 " + DATA.length + "건  /  날짜별 일정 " + dated.length +
  "건  /  일시 확인 필요 " + (DATA.length-dated.length) + "건  /  자료 갱신 " + updated;

function esc(s) { return String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function regTag(v) {
  if (v === "필요") return `<span class="tag warn">사전등록 필요</span>`;
  if (v === "불필요") return `<span class="tag ok">사전등록 불필요</span>`;
  if (v.startsWith("권장")) return `<span class="tag ok">사전등록 권장</span>`;
  return "";
}
function audTag(v) {
  if (v === "외부인 가능") return `<span class="tag ok">외부인 가능</span>`;
  if (v === "서울대 구성원만") return `<span class="tag no">서울대 구성원만</span>`;
  return "";
}
function decisionTags(r) {
  if (Attendance.inviteOnly(r)) return '<span class="tag no">초청자 전용</span>';
  const val = v => v == null ? '' : String(v).trim();
  const unknown = v => /^(?:|미공지|명시 없음|미상|미확인|확인 필요|정보 없음|불명|-)$/i.test(val(v));
  const tag = s => '<span class="tag decision">' + esc(s) + '</span>';
  const reg = val(r['사전등록']);
  const aud = val(r['참석 대상']);
  const qual = val(r['참가 자격']);
  const lang = val(r['진행 언어']);
  const deadline = val(r['신청 마감']);
  const status = val(r['행사 상태']);
  const check = val(r['확인 결과']);
  const blocked = Attendance.isPast(r, Attendance.clock()) || /취소|종료|일시\s*(?:불명|미상|미정)|접속\s*실패|공지\s*삭제/.test(status + ' ' + check) || !!r._uncertain;
  const now = Attendance.clock();
  const closed = /^(?:신청\s*마감|접수\s*마감|마감|마감됨)$/.test(deadline) || /신청\s*마감|접수\s*마감/.test(status) || (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(deadline) && deadline <= now) || (/^\d{4}-\d{2}-\d{2}$/.test(deadline) && deadline < now.slice(0, 10));
  const conditional = /외부인\s*(?:참석\s*)?가능/.test(aud) && !unknown(qual);
  const tags = [];
  const missing = [];
  if (closed) tags.push(tag('신청 마감'));
  if (!blocked) {
    if (unknown(aud)) missing.push('대상');
    else if (conditional) {
      const short = Array.from(qual).length <= 24 && !/[\r\n]/.test(qual);
      tags.push(tag(short ? '참가 조건 ' + qual : '외부인 조건부 참석 상세 확인'));
    } else {
      const a = audTag(aud);
      if (a) tags.push(a);
    }
    if (!closed) {
      if (unknown(reg)) missing.push('신청');
      else {
        const b = regTag(reg);
        if (b) tags.push(b);
        else if (/^(?:필수|신청 필수|사전등록 필수|사전신청 필수)$/.test(reg)) tags.push(tag('신청 필수'));
        else tags.push(tag('신청 조건 상세 확인'));
      }
    }
    if (missing.length) tags.push(tag(missing.join(' 및 ') + ' 미확인'));
  }
  if (!unknown(lang)) tags.push(tag(lang));
  return tags.join('');
}
function decisionNote(r, info) {
  const note = info.note;
  if (note !== "" && note !== "참석 대상과 사전등록 여부를 주최 측에 확인하세요.") return note;

  const text = v => String(v ?? "").trim();
  const missing = v => ["", "명시 없음", "미공지"].includes(text(v));

  if (r._format === "혼합") {
    return "대면과 온라인 각각의 신청 여부와 정원을 주최 측에 확인하세요.";
  }

  const target = text(r["참석 대상"]);
  const eligibility = text(r["참가 자격"]);

  if (target === "외부인 가능" && !missing(eligibility) &&
      !["없음", "제한 없음", "무관", "누구나"].includes(eligibility)) {
    return "자유입장으로 간주하지 말고 참가 조건을 주최 측에 확인하세요.";
  }

  const checkTarget = missing(target);
  const checkRegistration = missing(r["사전등록"] ?? r["사전등록 여부"]);

  if (checkTarget && checkRegistration) return "참석 대상과 사전등록 여부를 주최 측에 확인하세요.";
  if (checkTarget) return "참석 대상을 주최 측에 확인하세요.";
  if (checkRegistration) return "사전등록 여부를 주최 측에 확인하세요.";
  return "";
}

function urlsOf(r) { return (r["상세URL"] || "").split(/\s*[|;\n]\s*|\s+/).filter(u => /^https?:\/\//.test(u)); }
function eventTitle(r) {
  const labels = [];
  if (r._uncertain) labels.push(r._uncertain);
  if (["공식 취소", "변경"].includes(r["행사 상태"])) labels.push(r["행사 상태"]);
  if (["공지 삭제", "접속 실패"].includes(r["확인 결과"])) labels.push("재확인 필요");
  return [...labels.map(v => "[" + v + "]"), r["세미나 제목"]].join(" ");
}
function noticeStatus(r) {
  const previous = [];
  if (r["이전 일시"] && r["이전 일시"] !== r["일시"])
    previous.push("일시 " + r["이전 일시"] + " → " + r["일시"]);
  if (r["이전 일시"] && r["이전 장소"] !== r["장소"])
    previous.push("장소 " + (r["이전 장소"] || "미공지") + " → " + (r["장소"] || "미공지"));
  if (r["행사 상태"] === "공식 취소") previous.unshift("주최 측에서 취소를 공지했습니다.");
  if (["공지 삭제", "접속 실패"].includes(r["확인 결과"]))
    previous.unshift(r["확인 결과"] + " (" + r["확인 시도"] + "). 이전 정보를 표시합니다. 참석 전 주최 측에 확인하세요.");
  if (!previous.length) return "";
  return '<div class="notice-status">' + previous.map(esc).join("<br>") + '</div>';
}
function sourceName(r, i) {
  return r._boards.includes(i) ? "게시판에서 확인" : "원문 공지";
}
function detailRows(pairs) {
  return pairs.map(([name,v])=>'<dt>'+esc(name)+'</dt><dd>'+esc(v)+'</dd>').join("");
}
const byTopic = new Map();
for(const entry of dated){
  if(!byTopic.has(entry["주제"]))byTopic.set(entry["주제"],[]);
  byTopic.get(entry["주제"]).push(entry);
}
// 버전 이력: AI 단어 검색과 필터 건수, 당일 종료 시각, 참석 조건, 행사 링크 공유

function isEventUUID(id) {
  return typeof id === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
}

function eventShareURL(id) {
  if (!isEventUUID(id)) return "";
  if (!/^https?:$/.test(location.protocol)) return "";

  const url = new URL(location.href);
  url.username = "";
  url.password = "";
  url.search = "";
  url.hash = "";
  url.searchParams.set("event", id);

  return url.href;
}

function shareHTML(r) {
  const url = eventShareURL(r?.id);
  if (!url) return "";

  return `
    <div class="cal-save" data-event-share>
      <button type="button" class="btn"
              data-event-copy="${esc(r.id)}">
        행사 링크 복사
      </button>
      <a href="${esc(url)}"
         data-event-fallback hidden>행사 링크 열기 및 직접 복사</a>
      <span role="status" aria-live="polite"
            aria-atomic="true" data-event-status></span>
    </div>
  `;
}

async function copyEventLink(button) {
  const url = eventShareURL(button.dataset.eventCopy);
  const box = button.closest("[data-event-share]");
  if (!url || !box || button.disabled) return;

  const status = box.querySelector("[data-event-status]");
  const fallback = box.querySelector("[data-event-fallback]");
  if (!status || !fallback) return;

  button.disabled = true;
  status.textContent = "복사 중입니다.";
  fallback.hidden = true;

  try {
    await navigator.clipboard.writeText(url);
    status.textContent = "행사 링크를 복사했습니다.";
  } catch {
    fallback.href = url;
    fallback.hidden = false;
    status.textContent =
      "자동 복사에 실패했습니다. 행사 링크를 직접 열거나 링크 주소를 복사해 주세요.";
  } finally {
    button.disabled = false;
  }
}

function initEventLinks() {
  if (initEventLinks.initialized) return;
  initEventLinks.initialized = true;

  if (!/^https?:$/.test(location.protocol)) return;

  document.addEventListener("click", (e) => {
    if (!(e.target instanceof Element)) return;

    const button = e.target.closest("button[data-event-copy]");
    if (!button || !button.closest("[data-event-share]")) return;

    void copyEventLink(button);
  });

  const ids = new URL(location.href).searchParams.getAll("event");
  if (!ids.length) return;

  const id = ids[0];
  const record = ids.length === 1 && isEventUUID(id)
    ? DATA.find((r) => r.id === id)
    : null;

  if (record) {
    showEvent(record);
    return;
  }

  const out = $("out");
  if (!out) return;

  const notice = document.createElement("p");
  notice.setAttribute("role", "status");
  notice.textContent =
    "해당 행사를 찾을 수 없습니다. 행사 링크를 확인해 주세요.";
  out.before(notice);
}

function clearEventLink() {
  if (!/^https?:$/.test(location.protocol)) return;

  const url = new URL(location.href);
  if (!url.searchParams.has("event")) return;

  url.searchParams.delete("event");
  history.replaceState(history.state, "", url.href);
}

function extraHTML(r){
  const saveButton=Attendance.canSave(r) ?
    '<div class="cal-save"><button type="button" class="btn" data-ics="'+r._i+'">내 일정에 저장 (.ics)</button><small>변경 사항은 자동으로 반영되지 않습니다.</small></div>' : "";
  const related=Attendance.related(r,byTopic.get(r["주제"])||[]);
  if(!related.length)return saveButton;
  return saveButton+'<div class="related"><h3>같은 주제의 다음 행사</h3><p>'+esc(r["주제"])+' 분야에서 더 늦게 시작하는 일정입니다. 현재 검색 조건과 다를 수 있습니다.</p>'+
    related.map(x=>'<button type="button" data-i="'+x._i+'"><time>'+esc(x["일시"])+'</time><span>'+esc(x["세미나 제목"])+'</span></button>').join("")+'</div>';
}
function resourceLinks(r,m) {
  const links = [];
  function add(url, label) {
    if (!url) return;
    links.push(`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`);
  }

  const workshop = r['세미나 제목'] === '연구데이터 워크숍' &&
    m.posterPage === 'https://eng.snu.ac.kr/communication/notice/notice?bbsidx=8641&md=v' &&
    m.registrationPage === 'https://gses.snu.ac.kr/news/notice/notice?bbsidx=6359&md=v';

  add(m.source, m.posterPage ? '원문 열기' : '원문 열기 (포스터 첨부 미확인)');

  if (workshop) {
    add(m.posterPage, '공식 포스터 첨부 공지 열기');

    const now = Attendance.clock();
    const f = Object.fromEntries(Object.entries(r).map(([key, value]) => [key.replace(/\s+/g, ''), value]));
    const day = String(f.개최일 || f.행사일 || f.날짜 || f.일자 || f.시작일시 || f.일시 || '').slice(0, 10);
    const end = f.종료일시 || f.종료시각 || f.종료시간 || f.종료 || m.end;
    const deadline = f.신청마감일시 || f.신청마감시각 || f.신청마감 || f.신청마감일 || f.사전등록마감 || f.접수마감 || m.registrationDeadline;

    function reached(value, date = '') {
      let at = String(value ?? '').trim().replace('T', ' ');
      if (/^\d{2}:\d{2}$/.test(at) && date) at = `${date} ${at}`;
      if (/^\d{4}-\d{2}-\d{2}$/.test(at)) return now.slice(0, 10) > at;
      return /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(at) && now >= at;
    }

    const states = [f.상태, f.행사상태, f.진행상태, f.신청상태, f.접수상태, f.사전등록, f.취소, end, deadline];
    const closed = states.some(value => /^(?:행사|세미나|진행|신청|접수|사전등록|등록)?(?:종료|취소|마감)(?:됨)?$/.test(String(value ?? '').replace(/\s+/g, ''))) ||
      [f.취소, f.취소여부, f.종료, f.신청마감, m.cancelled, m.ended, m.registrationClosed].some(value => value === true || value === 'Y') ||
      reached(end, day) || reached(deadline, f.신청마감일 || day);

    if (!closed && !Attendance.inviteOnly(r)) add(m.registrationPage, '신청 절차 공지 열기');
  }

  return links.length ? `<div class="resource-links">${links.join(' ')}</div>` : '';
}
function materialHTML(r){
  const m=typeof MATERIALS==="undefined" ? null : MATERIALS[r.id];
  if(!m || !urlsOf(r).includes(m.source) || r["확인 결과"]!=="확인 성공" ||
      m.checked!==r["마지막 확인"] || r["행사 상태"]==="공식 취소") return "";
  return '<div class="material"><b>AI 요약</b> '+esc(m.summary)+
    resourceLinks(r,m)+"</div>";
}
function detailHTML(r) {
  const urls = urlsOf(r);
  const info = Attendance.guide(r);
  info.note = Attendance.inviteOnly(r) ? '초청받은 분만 참여할 수 있습니다.' : decisionNote(r,info);
  const sources = urls.map((u,i)=>'<a class="source-link" href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">'+
    sourceName(r,i)+(urls.length>1 ? " "+(i+1) : "")+" ↗</a>").join(" ");
  const campusMap = r._school==="서울대학교" && r["캠퍼스"]==="관악" && r["건물"] && r["확인 결과"]==="확인 성공" &&
    r["행사 상태"]!=="공식 취소" && r._format!=="온라인" && !r._uncertain &&
    r._day>=todayKST() && !r["지도URL"] && (!Attendance.duration(r)||r["종료 일시"]>Attendance.clock()) ?
    '<a href="https://map.snu.ac.kr/" target="_blank" rel="noopener noreferrer">서울대 캠퍼스 지도 ↗</a> 지도에서 '+esc(r["건물"])+' 검색' : "";
  const buttons = info.actions.map(([label,url])=>'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+' ↗</a>').join("");
  const access = info.access.every(([,v])=>v==="미공지") ?
    '<p class="absent">참가비와 편의시설 정보 미공지</p>' :
    '<h3>참가비와 편의시설</h3><dl>'+detailRows(info.access)+'</dl>';
  const org = [r["주관 단과대학"],r["주관 학과"]].filter(Boolean).join(" / ");
  return `<div class="more" data-guide="${r._i}">${noticeStatus(r)}${Attendance.eventBrief(r,esc)}
    ${materialHTML(r)}
    <div class="participation">
      <section><h3>참가와 신청</h3><dl>${detailRows(info.apply)}</dl></section>
      <section><h3>장소와 진행</h3><dl>${detailRows(info.venue)}</dl></section>
    </div>
    ${campusMap ? '<div class="map-guide">'+campusMap+'</div>' : ""}
    ${info.note ? '<p class="advice">'+esc(info.note)+'</p>' : ""}
    ${buttons ? '<div class="actions">'+buttons+'</div>' : ""}
    ${access}
    <h3>행사 정보와 출처</h3>
    <dl>
    <dt>출처</dt><dd>${sources || "링크 없음"}</dd>
    <dt>대학</dt><dd>${esc(r._school)}</dd>
    <dt>대표 분야</dt><dd>${esc(r["주제"])}</dd>
    <dt>관심 태그</dt><dd>${esc((r._tags||[]).join(', ')||'명시적 태그 없음')}</dd><dt>행사 유형</dt><dd>${esc(r._kind||'유형 미확인')}</dd>
    ${r["소개"] ? detailRows([["소개",r["소개"]]]) : ""}
    ${r["주관기관"] ? detailRows([["주관기관",r["주관기관"]]]) : ""}
    <dt>소속</dt><dd>${esc(org)}</dd>
    <dt>판단 근거</dt><dd>${esc(r["판단 근거"]) || "없음"}</dd>
    <dt>게시판</dt><dd>${esc(r["게시된 게시판"])}</dd>
    <dt>마지막 확인</dt><dd>${r["마지막 확인"] ? esc(r["마지막 확인"]) + " (한국 시간)" : "확인 기록 없음"}</dd>
  </dl>${shareHTML(r)}${extraHTML(r)}</div>`;
}
DATA.forEach((r, i) => { r._i = i; });

/* college colors: the seven largest colleges get their own hue, the rest share one */
const COLS = (() => { const c = {}; DATA.forEach(r => { c[r["주관 단과대학"]] = (c[r["주관 단과대학"]] || 0) + 1; }); return Object.entries(c).sort((a, b) => b[1] - a[1]).map(e => e[0]); })();
const TOP = COLS.slice(0, 7);
function colorOf(r) { const k = TOP.indexOf(r["주관 단과대학"]); return `var(--c${k < 0 ? 0 : k + 1})`; }
$("legend").innerHTML = TOP.map((c, k) => `<span><i class="dot" style="background:var(--c${k + 1})"></i>${esc(c)}</span>`).join("") + `<span><i class="dot" style="background:var(--c0)"></i>기타</span>`;

const selectors = {...extraFields,school:"_school",tag:"_tags",college:"주관 단과대학", department:"주관 학과", reg:"사전등록", aud:"참석 대상", subject:"주제"};
const facetLabels = new WeakMap();
const seminarAI = /(?:^|[^a-z])ai(?![a-z])|인공지능|(?:^|[^a-z])artificial\s+intelligence(?![a-z])/;
const seminarUnknown = v => /^(?:미공지|명시\s*없음|미정|미확인|불명|정보\s*없음|[-–]|)$/i.test(String(v ?? "").trim());

const research = setupResearch(render, showEvent);
const geo = setupGeo(render);
function seminarFilters(applyFuture = true, uncertain = false, skipGeo = false) {
  const val = id => $(id)?.value || "";
  const words = val("q").normalize("NFC").toLowerCase().trim().split(/\s+/).filter(Boolean);
  const tests = words.map(w => w === "ai" || w === "인공지능"
    ? h => seminarAI.test(h) : h => h.includes(w));
  const facets = Object.entries(selectors).map(([id, field]) => ({
    id, field, value: val(id), counts: new Map(), unknown: 0
  }));
  const from = val("from"), to = val("to");
  const after = val("after"), before = val("before"), finish = val("finish");
  const future = !uncertain && applyFuture && $("future")?.checked;
  const now = future ? Attendance.clock() : null;

  function common(r) {
    if (!!r._uncertain !== uncertain) return false;
    if (!uncertain) {
      if (from && r._day < from || to && r._day > to) return false;
      if ((after || before) && !r._time) return false;
      if (after && r._time < after || before && r._time > before) return false;
      if (future && Attendance.isPast(r, now)) return false;
    }
    return research.accept(r) && (skipGeo || geo.accept(r)) && tests.every(test => test(r._hay || ""));
  }

  function finishState(r) {
    if (uncertain || !finish) return 1;
    const end = r["종료 일시"] ?? r["종료일시"] ?? "";
    if (!(Attendance.duration(r) > 0) ||
        !/^\d{4}-\d{2}-\d{2} (?:[01]\d|2[0-3]):[0-5]\d$/.test(end)) return -1;
    return end.slice(0, 10) === r._day && end.slice(11) <= finish ? 1 : 0;
  }

  function mismatch(r) {
    let index = -1;
    for (let i = 0; i < facets.length; i++) {
      const { field, value } = facets[i];
      if (differs(r[field],value)) {
        if (index !== -1) return -2;
        index = i;
      }
    }
    return index;
  }

  return { facets, common, finishState, mismatch, from, to, after, before, finish };
}

function filtered(applyFuture = true, uncertain = false, skipGeo = false) {
  const f = seminarFilters(applyFuture, uncertain, skipGeo);
  return DATA.filter(r => f.common(r) && f.mismatch(r) === -1 && f.finishState(r) === 1);
}

function refreshFacets() {
  const f = seminarFilters();
  const { facets, from, to, after, before, finish } = f;
  const names = { language: "언어", format: "진행 방식", aud: "참석 대상", reg: "등록" };
  const messages = [];
  let unknownFinish = 0;
  if (from && to && from > to) messages.push("시작 날짜 하한이 상한보다 늦습니다.");
  if (after && before && after > before) messages.push("시작 시각 하한이 상한보다 늦습니다.");
  if (after && finish && after > finish) messages.push("시작 시각 하한이 종료 시각 상한보다 늦습니다.");

  for (const r of DATA) {
    if (!f.common(r)) continue;
    const miss = f.mismatch(r);
    if (miss === -2) continue;
    const state = f.finishState(r);
    if (state !== 1) {
      if (state === -1 && miss === -1) unknownFinish++;
      continue;
    }
    for (let i = 0; i < facets.length; i++) {
      if (miss !== -1 && miss !== i) continue;
      const facet = facets[i], v = r[facet.field];
      tally(facet.counts,v);
      if (miss === i && seminarUnknown(v)) facet.unknown++;
    }
  }

  for (const { id, value, counts, unknown } of facets) {
    const select = $(id);
    if (!select) continue;
    for (const option of select.options) {
      const v = option.value;
      if (!facetLabels.has(option)) {
        facetLabels.set(option, option.textContent);
        option.value = v;
      }
      const label = facetLabels.get(option);
      option.textContent = v ? `${label} (${counts.get(v) || 0}건)` : label;
      option.disabled = false;
    }
    if (names[id] && value && !seminarUnknown(value) && unknown)
      messages.push(`다른 조건에 맞지만 ${names[id]} 미공지 또는 명시 없음으로 제외된 일정이 ${unknown}건입니다.`);
  }

  if (finish && unknownFinish)
    messages.push(`종료 시각 미확인으로 제외된 일정이 ${unknownFinish}건입니다.`);
  const note = $("filter-note");
  if (note) {
    note.setAttribute("role", "status");
    note.textContent = messages.join(" ");
    note.hidden = messages.length === 0;
  }
}

function renderList() {
  const rows = filtered(true);
  $("count").textContent = `${rows.length}건 / 날짜별 ${dated.length}건`;
  if (!rows.length) {
    const past = $("future").checked ? filtered(false) : [];
    const archived = LAST < TODAY && $("future").checked;
    const message = archived ? "등록된 예정 세미나가 없습니다." :
      past.length ? "선택한 조건에는 지난 일정만 있습니다." : "조건에 맞는 세미나가 없습니다.";
    $("out").innerHTML = `<div class="empty"><strong>${message}</strong>
      <p>${archived ? "수록 기간 " + esc(FIRST) + " ~ " + esc(LAST) : "검색어나 필터를 바꿔 보세요."}</p>
      ${past.length ? '<button class="btn" type="button" id="archive">지난 일정 ' + past.length + '건 보기</button>' :
      archived ? '<button class="btn" type="button" id="archive">필터 해제하고 지난 일정 보기</button>' : ""}</div>`;
    if ($("archive")) $("archive").onclick = () => {
      if (!past.length) clearAll(false);
      $("future").checked = false;
      render();
      save();
      $("out").querySelector("summary")?.focus();
    };
    return;
  }
  $("out").replaceChildren();
  appendList(rows,0);
}
function appendList(rows,offset){
  const slice=rows.slice(offset,offset+60);
  const groups = byDay(slice);
  let html = "";
  for (const [day, items] of groups) {
    const dt = new Date(day + "T00:00:00Z");
    const md = (multiYear ? '<small>' + day.slice(0, 4) + '년</small>' : '') + `${+day.slice(5, 7)}.${+day.slice(8, 10)}`;
    html += `<section class="day"><div class="date${day === TODAY ? " today" : ""}"><div class="d">${md}</div><div class="w">${W[dt.getUTCDay()]}요일${day === TODAY ? " · 오늘" : ""}</div></div><div class="list">`;
    for (const r of items) {
      const meta = [r["연사"], r["장소"]].filter(Boolean).map(esc).join(" · ");
      html += `<details class="item"><summary><div class="time">${esc(r._time) || "시간 미정"}</div><div class="body">
        <div class="title">${esc(eventTitle(r))}</div>${meta ? `<div class="meta">${meta}</div>` : ""}
        <div class="tags"><span class="tag">${esc(r._school)}</span><span class="tag">${esc(r["주제"])}</span><span class="tag">${esc(r["주관 학과"] || r["주관 단과대학"])}</span>${r._format!=="미공지" ? '<span class="tag">'+esc(r._format)+'</span>' : ""}${decisionTags(r)}${urlsOf(r).length ? `<span class="src">원문 링크는 상세 내용에서 확인하세요</span>` : ""}</div></div></summary>
        ${detailHTML(r)}</details>`;
    }
    html += `</div></section>`;
  }
  const end=offset+slice.length;
  if(end<rows.length) html+='<button class="btn" type="button" id="more-results">일정 '+Math.min(60,rows.length-end)+'건 더 보기 ('+end+' / '+rows.length+')</button>';
  $("out").insertAdjacentHTML("beforeend",html);
  if(offset) $("out").querySelectorAll(".item > summary")[offset]?.focus();
  if($("more-results")) $("more-results").onclick=()=>{
    $("more-results").remove();
    appendList(rows,end);
  };
}

/* ---------- calendar ---------- */
function ymd(d) { return d.toISOString().slice(0, 10); }
function addDays(s, n) { const d = new Date(s + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return ymd(d); }
function dow(s) { return new Date(s + "T00:00:00Z").getUTCDay(); }
function minutes(t) { return t ? (+t.slice(0, 2)) * 60 + (+t.slice(3, 5)) : null; }
let cursor = TODAY < FIRST ? FIRST : TODAY > LAST ? LAST : TODAY;
let mode = "month";
const narrow = () => window.matchMedia("(max-width: 600px)").matches;

function evBtn(r, cls) {
  const past = r._day < TODAY ? " past" : "";
  const label = `${r._time ? r._time + " " : ""}${eventTitle(r)}`;
  if (!r._time || cls === "allday") return `<button type="button" class="ev allday${past}" style="--evc:${colorOf(r)}" data-i="${r._i}" title="${esc(label)}"><span class="n">${esc(eventTitle(r))}</span></button>`;
  return `<button type="button" class="ev${past}" data-i="${r._i}" title="${esc(label)}"><i class="dot" style="background:${colorOf(r)}"></i><span class="t">${esc(r._time)}</span><span class="n">${esc(eventTitle(r))}</span></button>`;
}
function byDay(rows) { const m = new Map(); rows.forEach(r => { if (!m.has(r._day)) m.set(r._day, []); m.get(r._day).push(r); }); return m; }

function renderMonth(rows) {
  const y = +cursor.slice(0, 4), mo = +cursor.slice(5, 7);
  const first = `${cursor.slice(0, 7)}-01`;
  const days = new Date(Date.UTC(y, mo, 0)).getUTCDate();
  const start = addDays(first, -dow(first));
  const weeks = Math.ceil((dow(first) + days) / 7);
  $("cal-title").textContent = `${y}년 ${mo}월`;
  $("period-total").textContent = "이달 시작 "+rows.filter(r=>r._day.slice(0,7)===cursor.slice(0,7)).length+"건";
  const map = byDay(rows), max = narrow() ? 2 : 3;
  let html = `<div class="month"><div class="mhead">${W.map(w => `<div>${w}</div>`).join("")}</div>`;
  for (let w = 0; w < weeks; w++) {
    html += `<div class="mrow">`;
    for (let d = 0; d < 7; d++) {
      const day = addDays(start, w * 7 + d);
      const evs = map.get(day) || [];
      const cls = ["cell", day.slice(0, 7) !== cursor.slice(0, 7) ? "out" : "", day === TODAY ? "today" : ""].join(" ");
      const show = evs.length > max + 1 ? evs.slice(0, max) : evs;
      html += `<div class="${cls}"><span class="num" aria-label="${+day.slice(5, 7)}월 ${+day.slice(8, 10)}일">${+day.slice(8, 10)}</span>${show.map(r => evBtn(r)).join("")}${evs.length > show.length ? `<button type="button" class="more-btn" data-day="${day}">${evs.length - show.length}개 더보기</button>` : ""}</div>`;
    }
    html += `</div>`;
  }
  $("cal-body").innerHTML = html + `</div>`;
}

const HOUR_PX = 48;
function weekEntry(r) {
  const s = minutes(r._time), duration = Attendance.duration(r);
  const end = duration ? (duration+s>=1440 ? r["종료 일시"] : r["종료 일시"].slice(11)) : "종료 미정";
  // Reserve one line for a point in time. Its height does not encode a duration.
  const e = Math.min(1440, s+Math.max(30,duration || 0));
  return {r,s,e,duration,label:r._time+(duration ? " ~ " : " / ")+end};
}
function renderWeek(rows) {
  const start = addDays(cursor, -dow(cursor)), end = addDays(start, 6);
  const sm = +start.slice(5, 7), em = +end.slice(5, 7);
  $("period-total").textContent = "해당 주 시작 "+rows.filter(r=>r._day>=start && r._day<=end).length+"건";
  $("cal-title").textContent = `${start.slice(0, 4)}년 ${sm}월 ${+start.slice(8, 10)}일 ~ ${start.slice(0,4)!==end.slice(0,4) ? end.slice(0,4)+"년 " : ""}${em !== sm ? em + "월 " : ""}${+end.slice(8, 10)}일`;
  const map = byDay(rows);
  const daysArr = [...Array(7)].map((_, i) => addDays(start, i));
  const timed = daysArr.flatMap(d => (map.get(d) || []).filter(r => r._time));
  let h0 = 8, h1 = 20;
  timed.map(weekEntry).forEach(({s,e})=>{ h0=Math.min(h0,Math.floor(s/60)); h1=Math.max(h1,Math.ceil(e/60)); });
  let html = `<div class="week-scroll"><div class="week"><div class="wk-h"><div></div>${daysArr.map((d, i) =>
    `<div class="${d === TODAY ? "today" : ""} ${i === 0 ? "sun" : i === 6 ? "sat" : ""}">${W[i]}<b>${+d.slice(8, 10)}</b></div>`).join("")}</div>`;
  html += `<div class="wk-ad"><div>시간 미정</div>${daysArr.map(d => `<div>${(map.get(d) || []).filter(r => !r._time).map(r => evBtn(r, "allday")).join("")}</div>`).join("")}</div>`;
  html += `<div class="wk-body"><div class="hours">${[...Array(h1 - h0)].map((_, k) => `<div>${k === 0 ? "" : String(h0 + k).padStart(2, "0") + ":00"}</div>`).join("")}</div>`;
  for (const d of daysArr) {
    const evs = (map.get(d) || []).filter(r => r._time).map(weekEntry);
    evs.sort((a, b) => a.s - b.s);
    // group overlapping events into clusters, then give each one a lane
    let cluster = [], end = -1; const clusters = [];
    evs.forEach(ev => { if (ev.s >= end && cluster.length) { clusters.push(cluster); cluster = []; } cluster.push(ev); end = Math.max(end, ev.e); });
    if (cluster.length) clusters.push(cluster);
    let blocks = "";
    clusters.forEach(cl => {
      const lanes = [];
      cl.forEach(ev => { let k = lanes.findIndex(e => e <= ev.s); if (k < 0) { k = lanes.length; lanes.push(0); } lanes[k] = ev.e; ev.lane = k; });
      cl.forEach(ev => {
        const w = 100 / lanes.length, top = (ev.s - h0 * 60) / 60 * HOUR_PX, r = ev.r;
        const label = ev.label+" "+eventTitle(r);
        const height = Math.max(22,(ev.e-ev.s)*HOUR_PX/60-2);
        blocks += `<button type="button" aria-label="${esc(label)}" class="blk${ev.duration ? "" : " point"}${r._day < TODAY ? " past" : ""}" data-i="${r._i}" style="--evc:${colorOf(r)};top:${top}px;height:${height}px;left:calc(${ev.lane * w}% + 1px);width:calc(${w}% - 3px)" title="${esc(label)}"><b>${esc(r._time)} ${esc(eventTitle(r))}</b>${height>36 ? "<span>"+esc(ev.label)+"</span>" : ""}</button>`;
      });
    });
    let now = "";
    if (d === TODAY) {
      const t = new Date(Date.now() + 9 * 3600e3), m = t.getUTCHours() * 60 + t.getUTCMinutes();
      if (m >= h0 * 60 && m <= h1 * 60) now = `<div class="nowline" style="top:${(m - h0 * 60) / 60 * HOUR_PX}px"></div>`;
    }
    html += `<div class="daycol${d === TODAY ? " today" : ""}" style="height:${(h1 - h0) * HOUR_PX}px">${blocks}${now}</div>`;
  }
  $("cal-body").innerHTML = html + `</div></div></div>`;
}

function renderCal() {
  const rows = filtered();
  $("count").textContent = `${rows.length}건 / 날짜별 ${dated.length}건`;
  $("mode-month").setAttribute("aria-pressed", mode === "month");
  $("mode-week").setAttribute("aria-pressed", mode === "week");
  (mode === "month" ? renderMonth : renderWeek)(rows);
}

/* ---------- topic view ---------- */
const TOPICS = (() => { const c = Object.create(null); dated.forEach(r => { c[r["주제"]] = (c[r["주제"]] || 0) + 1; }); return Object.entries(c).sort((a, b) => b[1] - a[1]).map(e => e[0]); })();
const WEEKS = (() => { const out = []; let w = addDays(FIRST, -dow(FIRST)); while (w <= LAST) { out.push(w); w = addDays(w, 7); } return out; })();
const weekOf = day => addDays(day, -dow(day));
let selTopic = null, selWeek = null;
function level(n, max) { if (!n) return 0; const f = n / max; return f > 0.8 ? 5 : f > 0.55 ? 4 : f > 0.3 ? 3 : f > 0.12 ? 2 : 1; }
function wkLabel(w) { const e = addDays(w, 6); return `${multiYear ? w.slice(0,4)+"/" : ""}${+w.slice(5, 7)}/${+w.slice(8, 10)}~${w.slice(0,4)!==e.slice(0,4) ? e.slice(0,4)+"/" : ""}${+e.slice(5, 7) !== +w.slice(5, 7) ? +e.slice(5, 7) + "/" : ""}${+e.slice(8, 10)}`; }
function renderTopics() {
  const rows = filtered();
  $("count").textContent = `${rows.length}건 / 날짜별 ${dated.length}건`;
  const cnt = Object.create(null), ai = Object.create(null), cell = Object.create(null);
  TOPICS.forEach(t => { cnt[t] = 0; ai[t] = 0; cell[t] = {}; });
  rows.forEach(r => { cnt[r["주제"]]++; if (r.AI) ai[r["주제"]]++; const w = weekOf(r._day); cell[r["주제"]][w] = (cell[r["주제"]][w] || 0) + 1; });
  const maxBar = Math.max(1, ...Object.values(cnt));
  const maxCell = Math.max(1, ...TOPICS.flatMap(t => Object.values(cell[t])));
  const aiTotal = rows.filter(r => r.AI).length;
  const order = [...TOPICS].sort((a, b) => cnt[b] - cnt[a] || TOPICS.indexOf(a) - TOPICS.indexOf(b));
  const thisWeek = weekOf(TODAY);

  let h = `<section><div class="tp-head"><h2>대표 분야별 일정</h2><p class="note">날짜가 확인된 회차만 대표 분야별로 한 번씩 집계합니다.</p><span class="note">AI 관련 ${aiTotal}건 (${rows.length ? Math.round(aiTotal / rows.length * 100) : 0}%) · 막대를 누르면 아래에 목록이 나옵니다</span>
    <div class="tp-legend"><span><i class="sw" style="background:var(--s-other)"></i>AI 외 주제</span><span><i class="sw" style="background:var(--s-ai)"></i>AI 관련</span></div></div><div class="bars">`;
  for (const t of order) {
    const n = cnt[t], a = ai[t], o = n - a;
    h += `<button type="button" class="brow" data-topic="${esc(t)}" aria-pressed="${selTopic === t && !selWeek}" data-tip="<b>${esc(t)}</b><br>${n}건 · AI 관련 ${a}건 · AI 외 ${o}건">
      <span class="lb">${esc(t)}</span><span class="track" style="width:${n / maxBar * 100}%">${o ? `<i class="seg-b o" style="flex:${o}"></i>` : ""}${a ? `<i class="seg-b a" style="flex:${a}"></i>` : ""}</span>
      <span class="v"><b>${n}</b>${a ? ` · ${a}` : ""}</span></button>`;
  }
  h += `</div></section>`;

  h += `<section><div class="tp-head"><h2>주별 주제 분포</h2><span class="note">칸의 숫자는 그 주에 열리는 세미나 수입니다 (일요일 시작)</span></div>
    <div class="hm-scroll"><div class="hm" style="--wk:${WEEKS.length}"><div></div>${WEEKS.map(w => `<div class="wh${w === thisWeek ? " now" : ""}">${wkLabel(w)}${w === thisWeek ? "<br>이번 주" : ""}</div>`).join("")}`;
  for (const t of order) {
    h += `<button type="button" class="rl" data-topic="${esc(t)}" aria-pressed="${selTopic === t && !selWeek}">${esc(t)}</button>`;
    for (const w of WEEKS) {
      const n = cell[t][w] || 0, lv = level(n, maxCell), sel = selTopic === t && selWeek === w;
      h += n ? `<button type="button" class="hc l${lv}${sel ? " sel" : ""}" data-topic="${esc(t)}" data-week="${w}" aria-label="${esc(t)} ${wkLabel(w)} ${n}건" aria-pressed="${sel}" data-tip="<b>${esc(t)}</b><br>${wkLabel(w)} · ${n}건">${n}</button>`
             : `<span class="hc z" aria-hidden="true"></span>`;
    }
  }
  h += `</div></div><div class="hm-scale">적음 <i style="background:var(--h1)"></i><i style="background:var(--h2)"></i><i style="background:var(--h3)"></i><i style="background:var(--h4)"></i><i style="background:var(--h5)"></i> 많음</div></section>`;

  if (selTopic) {
    const list = rows.filter(r => r["주제"] === selTopic && (!selWeek || weekOf(r._day) === selWeek));
    h += `<section><div class="tp-head"><h2>${esc(selTopic)}${selWeek ? ` · ${wkLabel(selWeek)}` : ""} (${list.length}건)</h2><button type="button" class="reset" data-clear>선택 해제</button></div><div class="tp-list">`;
    h += list.length ? list.map(r => `<button type="button" class="ev${r._day < TODAY ? " past" : ""}" data-i="${r._i}"><span class="d">${+r._day.slice(5, 7)}/${+r._day.slice(8, 10)} (${W[dow(r._day)]}) ${esc(r._time)}</span><span class="n">${r.AI ? "<i class=\"sw\" style=\"background:var(--s-ai);display:inline-block;width:8px;height:8px;margin-right:6px\" title=\"AI 관련\"></i>" : ""}${esc(eventTitle(r))}</span></button>`).join("") : `<p class="tp-empty">조건에 맞는 세미나가 없습니다.</p>`;
    h += `</div></section>`;
  } else {
    h += `<p class="tp-empty">막대나 칸을 누르면 해당 세미나 목록이 여기에 나옵니다. 한 강연에 여러 관심 태그가 붙을 수 있으며, 제목으로 추정한 유형과 태그는 실제 내용과 다를 수 있습니다.</p>`;
  }
  $("topics").innerHTML = `<div class="tp">${h}</div>`;
}
document.addEventListener("click", e => {
  const tb = e.target.closest("[data-topic]"), cl = e.target.closest("[data-clear]");
  if (cl) { selTopic = selWeek = null; render(); return; }
  if (!tb || view !== "topics") return;
  const t = tb.dataset.topic, w = tb.dataset.week || null;
  if (selTopic === t && selWeek === w) { selTopic = selWeek = null; } else { selTopic = t; selWeek = w; }
  render();
});
const tip = $("tip");
function showTip(el, x, y) { tip.textContent = el.dataset.tip.replace(/<\/?b>/g, "").replaceAll("<br>", " / "); tip.hidden = false; const r = tip.getBoundingClientRect(); tip.style.left = Math.min(x + 12, innerWidth - r.width - 8) + "px"; tip.style.top = Math.max(8, y - r.height - 10) + "px"; }
document.addEventListener("pointermove", e => { const el = e.target.closest && e.target.closest("[data-tip]"); if (el) showTip(el, e.clientX, e.clientY); else tip.hidden = true; });
document.addEventListener("focusin", e => { const el = e.target.closest && e.target.closest("[data-tip]"); if (el) { const r = el.getBoundingClientRect(); showTip(el, r.left + r.width / 2, r.top); } else tip.hidden = true; });
document.addEventListener("scroll", () => { tip.hidden = true; }, true);

/* ---------- detail panel ---------- */
// Re-evaluate time-sensitive links when a visitor opens an item or returns to the page.
function refreshGuide(box) {
  if (!box) return;
  const focused = box.querySelector(":focus");
  const html = detailHTML(DATA[Number(box.dataset.guide)]);
  const wrapper = document.createElement("div");
  wrapper.innerHTML = html;
  const updated = wrapper.firstElementChild;
  if (box.isEqualNode(updated)) return;
  box.replaceWith(updated);
  if (focused) {
    const remaining = [...updated.querySelectorAll("a,button")].find(a=>a.outerHTML===focused.outerHTML);
    (remaining || updated.closest("details")?.querySelector("summary") || $("panel")).focus();
  }
}
$("out").addEventListener("toggle", e=>{
  if (e.target.matches("details.item[open]")) refreshGuide(e.target.querySelector("[data-guide]"));
}, true);
let lastChecked = Attendance.clock();

function refreshVisible() {
  if (document.hidden) return;

  const now = Attendance.clock();
  const today = now.slice(0, 10);
  const previousToday = TODAY;
  const dateChanged = today !== previousToday;
  const ended = $('future').checked && dated.some(r =>
    !Attendance.isPast(r, lastChecked) && Attendance.isPast(r, now)
  );

  if (dateChanged) {
    TODAY = today;
    if (cursor === previousToday) cursor = today;
  }

  if (dateChanged || ended) {
    const active = document.activeElement;
    const openGuides = new Set();
    let focusState = null;

    for (const item of document.querySelectorAll('details.item[open]')) {
      const guide = item.querySelector('[data-guide]');
      if (!guide) continue;
      const key = guide.dataset.guide;
      openGuides.add(key);
      if (active && item.contains(active)) {
        const path = [];
        let node = active;
        while (node !== item) {
          const parent = node.parentElement;
          path.unshift(Array.prototype.indexOf.call(parent.children, node));
          node = parent;
        }
        focusState = { key, path, tag: active.tagName, id: active.id };
      }
    }

    const activeId = active && active.id;
    render();

    let focusTarget = null;
    for (const item of document.querySelectorAll('details.item')) {
      const guide = item.querySelector('[data-guide]');
      if (!guide || !openGuides.has(guide.dataset.guide)) continue;
      item.open = true;
      if (focusState && guide.dataset.guide === focusState.key) {
        let node = item;
        for (const index of focusState.path) {
          node = node && node.children[index];
        }
        if (node && node.tagName === focusState.tag && (!focusState.id || node.id === focusState.id)) {
          focusTarget = node;
        } else {
          focusTarget = item.querySelector('summary');
        }
      }
    }

    if (!focusTarget && activeId) {
      focusTarget = document.getElementById(activeId);
    }
    if (focusTarget && typeof focusTarget.focus === 'function') {
      focusTarget.focus({ preventScroll: true });
    }
  }

  lastChecked = now;
  document.querySelectorAll('.item[open] [data-guide], #panel [data-guide]').forEach(element => {
    refreshGuide(element);
  });
}

setInterval(refreshVisible, 30000);
document.addEventListener('visibilitychange', refreshVisible);
document.addEventListener("click",e=>{
  const link=e.target.closest(".actions a");
  if (!link) return;
  const box=link.closest("[data-guide]");
  const r=DATA[Number(box.dataset.guide)];
  if (!Attendance.guide(r).actions.some(([,url])=>url===link.getAttribute("href"))) {
    e.preventDefault();
    refreshGuide(box);
  }
},true);
let lastFocus = null;
function openPanel(html) {
  lastFocus = document.activeElement;
  $("panel").innerHTML = html; $("scrim").hidden = false; $("panel").scrollTop=0; $("panel").focus();
}
function closePanel() { clearEventLink(); $("scrim").hidden = true; $("panel").innerHTML = ""; if (lastFocus) lastFocus.focus(); }
function whenText(r) { if(r._uncertain) return r._uncertain; return `${multiYear ? r._day.slice(0,4)+"년 " : ""}${+r._day.slice(5, 7)}월 ${+r._day.slice(8, 10)}일 (${W[dow(r._day)]}) ${r._time || "시간 미정"}`; }
function showEvent(r) {
  const meta = [r["연사"], r["장소"]].filter(Boolean).map(esc).join(" · ");
  openPanel(`<div class="panel-h"><i class="dot" style="background:${colorOf(r)}"></i><h2 id="panel-title">${esc(eventTitle(r))}<div class="when">${whenText(r)}${meta ? "<br>" + meta : ""}</div><div class="tags">${r._format!=="미공지" ? '<span class="tag">'+esc(r._format)+'</span>' : ""}${decisionTags(r)}</div></h2><button type="button" class="iconbtn" data-close aria-label="닫기">&times;</button></div>${detailHTML(r)}`);
}
function showDay(day) {
  const evs = filtered().filter(r => r._day === day);
  openPanel(`<div class="panel-h"><h2 id="panel-title">${+day.slice(5, 7)}월 ${+day.slice(8, 10)}일 (${W[dow(day)]})<div class="when">${evs.length}건</div></h2><button type="button" class="iconbtn" data-close aria-label="닫기">&times;</button></div><div class="daylist">${evs.map(r => evBtn(r)).join("")}</div>`);
}
document.addEventListener("click", e => {
  const file = e.target.closest("[data-ics]");
  if (file) {
    const data = Attendance.calendar(DATA[Number(file.dataset.ics)]);
    if(!data)return;
    const a=document.createElement("a");
    a.href=URL.createObjectURL(new Blob([data],{type:"text/calendar;charset=utf-8"}));
    a.download="seminar-"+file.dataset.ics+".ics";
    document.body.append(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
    return;
  }
  const ev = e.target.closest("[data-i]"); const more = e.target.closest("[data-day]");
  if (ev) { if (!$("scrim").hidden) closePanel(); showEvent(DATA[+ev.dataset.i]); return; }
  if (more) { showDay(more.dataset.day); return; }
  if (e.target.closest("[data-close]") || e.target === $("scrim")) closePanel();
});
document.addEventListener("keydown", e => {
  if ($("scrim").hidden) return;
  if (e.key==="Escape") { e.preventDefault(); closePanel(); return; }
  if (e.key!=="Tab") return;
  const panel=$("panel");
  const targets=panel.querySelectorAll("button:not(:disabled), a[href]");
  const first=targets[0], last=targets[targets.length-1];
  const current=document.activeElement;
  if (e.shiftKey && (current===panel || current===first)) {
    e.preventDefault(); last?.focus();
  } else if (!e.shiftKey && current===last) {
    e.preventDefault(); first?.focus();
  }
});

/* ---------- tabs and state ---------- */
let view = "list";
const FLABEL = {school:"대학",format:"참여 방식",campus:"캠퍼스",language:"진행 언어",organizer:"주관기관", q:"검색",college:"단과대학",department:"학과",subject:"대표 분야",tag:"관심 태그",kind:"행사 유형",reg:"사전등록",aud:"참석 대상",from:"시작일",to:"종료일",after:"시작 시각부터",before:"시작 시각까지",finish:"당일 종료 시각까지" };
function clearAll(defaults) {
  research.reset(); geo.reset();
  for(const id of Object.keys(FLABEL)) $(id).value="";
  $("future").checked=defaults;
  selTopic=selWeek=null;
}
function weekStart(){return addDays(todayKST(), -dow(todayKST()));}
function thisWeek(){return $("from").value===weekStart() && $("to").value===addDays(weekStart(),6);}
function syncFilters(){
  $("schoolStats").textContent=schoolSummary(filtered());
  const extra = filtered(false,true);
  $("review-wrap").hidden=!extra.length;
  $("review-label").textContent="일시 확인 필요 "+extra.length+"건 보기";
  $("review-list").innerHTML=extra.map(r=>'<button type="button" data-i="'+r._i+'">'+esc(eventTitle(r))+'</button>').join("");
  $("week").setAttribute("aria-pressed", thisWeek());
  $("to").min=$("from").value;
  $("from").max=$("to").value;
  $("before").min=$("after").value;
  $("after").max=$("before").value;
}
function markFilters() {
  const on = [];
  Object.keys(FLABEL).forEach(k => { const v = $(k).value.trim(); $(k).classList.toggle("on", !!v); if (v) on.push([k, v]); });
  if ($("future").checked) on.push(["future","지난 일정 숨기기"]);
  if (selTopic && view==="topics") on.push(["selection",selTopic]);
  const box = $("active");
  box.hidden = !on.length;
  box.innerHTML = on.length ? `<b>필터 적용 중</b>` + on.map(([k, v]) => `<button type="button" class="fchip" data-fk="${k}" aria-label="${FLABEL[k] || "선택"} 필터 해제: ${esc(v)}">${FLABEL[k] || "선택"}: ${esc(v)} <span aria-hidden="true">✕</span></button>`).join("") + `<button type="button" class="fclear" data-fall>모두 해제</button>` : "";
}
function render() { refreshFacets(); geo.show(filtered(true,false,true)); research.show(filtered()); syncFilters(); markFilters(); view === "list" ? renderList() : view === "calendar" ? renderCal() : renderTopics(); }
function setView(v, push) {
  view = ["calendar", "topics"].includes(v) ? v : "list";
  const cal = view === "calendar", top = view === "topics";
  $("out").hidden = view !== "list"; $("cal").hidden = !cal; $("topics").hidden = !top;
  $("tab-list").setAttribute("aria-selected", view === "list"); $("tab-cal").setAttribute("aria-selected", cal); $("tab-topic").setAttribute("aria-selected", top);
  for(const tab of document.querySelectorAll('[role="tab"]'))
    tab.tabIndex = tab.getAttribute("aria-selected")==="true" ? 0 : -1;
  $("barwrap").classList.toggle("wide", view !== "list"); tip.hidden = true;
  if (push && location.hash !== "#" + view) { try { history.replaceState(null, "", "#" + view); } catch (e) { location.hash = view; } }
  render(); save();
}
document.querySelector('[role="tablist"]').addEventListener("keydown",e=>{
  const tabs=[...e.currentTarget.querySelectorAll('[role="tab"]')];
  const index=tabs.indexOf(e.target);
  if(index<0) return;
  const next={ArrowRight:(index+1)%tabs.length,ArrowLeft:(index+tabs.length-1)%tabs.length,Home:0,End:tabs.length-1}[e.key];
  if(next===undefined) return;
  e.preventDefault(); tabs[next].click(); tabs[next].focus();
});
$("tab-list").addEventListener("click", () => setView("list", true));
$("tab-cal").addEventListener("click", () => setView("calendar", true));
$("tab-topic").addEventListener("click", () => setView("topics", true));
window.addEventListener("hashchange", () => setView(location.hash.slice(1), false));
$("cal-prev").addEventListener("click", () => { cursor = mode === "month" ? ymd(new Date(Date.UTC(+cursor.slice(0, 4), +cursor.slice(5, 7) - 2, 1))) : addDays(cursor, -7); renderCal(); });
$("cal-next").addEventListener("click", () => { cursor = mode === "month" ? ymd(new Date(Date.UTC(+cursor.slice(0, 4), +cursor.slice(5, 7), 1))) : addDays(cursor, 7); renderCal(); });
$("cal-today").addEventListener("click", () => { cursor = TODAY; renderCal(); });
$("mode-month").addEventListener("click", () => { mode = "month"; renderCal(); save(); });
$("mode-week").addEventListener("click", () => { mode = "week"; renderCal(); save(); });

const KEY = "snu-seminar-filters";
let initialSeminarView;
const keys = Object.keys(FLABEL);
try {
  const saved=JSON.parse(localStorage.getItem(KEY)||"{}");
  for(const k of keys) if(saved[k]!=null) $(k).value=saved[k];
  if(saved.future!=null) $("future").checked=saved.future;
  if(saved.mode==="week") mode="week";
  if($("from").value) cursor=$("from").value;
  initialSeminarView=saved.view;
} catch {}
function save(){
  try {
    const fields=Object.fromEntries(keys.map(k=>[k,$(k).value]));
    localStorage.setItem(KEY,JSON.stringify({...fields,future:$("future").checked,mode,view}));
  }catch {}
}
$("more-filters").onclick=()=>{
  $("advanced").hidden=!$("advanced").hidden;
  $("more-filters").setAttribute("aria-expanded",!$("advanced").hidden);
};
$("week").onclick=()=>{
  const clear=thisWeek();
  $("from").value=clear?"":weekStart();
  $("to").value=clear?"":addDays(weekStart(),6);
  if(!clear){cursor=todayKST();mode="week";}
  render();save();
};
for(const k of [...keys,"future"]) $(k).addEventListener("input",()=>{
  if(k==="from" || k==="to") cursor=$("from").value||$("to").value||todayKST();
  render();save();
});
$("active").addEventListener("click",e=>{
  const key=e.target.closest("[data-fk]")?.dataset.fk;
  if(key==="future") $("future").checked=false;
  else if(key==="selection") selTopic=selWeek=null;
  else if(keys.includes(key)) $(key).value="";
  else if(e.target.closest("[data-fall]")) clearAll(false);
  else return;
  render();save();
});
$("reset").onclick=()=>{clearAll(true);cursor=TODAY>LAST?LAST:TODAY<FIRST?FIRST:TODAY;render();save()};
let resizeT; window.addEventListener("resize", () => { clearTimeout(resizeT); resizeT = setTimeout(() => { if (view === "calendar" && mode === "month") renderCal(); }, 150); });
setView(location.hash ? location.hash.slice(1) : (initialSeminarView || "list"), false);
initEventLinks();
}
