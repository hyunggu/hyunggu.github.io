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
// 공식 공지의 담당교수 항목만 사용합니다.
const PROFESSOR_EVIDENCE = {
  "5aaf966c-e8a9-56a9-8851-b143f50e6826": {
    "name": "변순식",
    "date": "2026-12-29 16:00",
    "url": "https://www.math.snu.ac.kr/bbs/board.php?bo_table=Math_Seminar&wr_id=48372",
    "checked": "2026-12-25 21:25"
  },
  "b7fd8fde-9252-5f41-b9ad-2a262f836084": {
    "name": "김도형",
    "date": "2026-12-29 16:30",
    "url": "https://www.math.snu.ac.kr/bbs/board.php?bo_table=Math_Seminar&wr_id=48558",
    "checked": "2026-12-25 21:25"
  },
  "6419e2d1-fe39-5cd2-94a4-43136f476bf5": {
    "name": "이다빈",
    "date": "2027-01-08 10:30",
    "url": "https://www.math.snu.ac.kr/bbs/board.php?bo_table=Math_Seminar&wr_id=48554",
    "checked": "2026-12-25 21:25"
  },
  "2157fc5b-2446-5e51-b926-4bf98f14e077": {
    "name": "하승열",
    "date": "2027-01-22 09:30",
    "url": "https://www.math.snu.ac.kr/bbs/board.php?bo_table=Math_Seminar&wr_id=48538",
    "checked": "2026-12-25 21:25"
  },
  "e6afb921-7ec9-5f66-b732-da4b56e52dc9": {
    "name": "유필상",
    "date": "2027-02-15 10:00",
    "url": "https://www.math.snu.ac.kr/bbs/board.php?bo_table=Math_Seminar&wr_id=48200",
    "checked": "2026-12-25 21:25"
  },
  "6d19aa65-e030-5abd-9c67-a75bbe71ada8": {
    "name": "유필상",
    "date": "2027-02-15 14:00",
    "url": "https://www.math.snu.ac.kr/bbs/board.php?bo_table=Math_Seminar&wr_id=48201",
    "checked": "2026-12-25 21:25"
  },
  "c44740ef-5e8d-5d30-b8e7-0c83f517e239": {
    "name": "유필상",
    "date": "2027-02-17 10:00",
    "url": "https://www.math.snu.ac.kr/bbs/board.php?bo_table=Math_Seminar&wr_id=48202",
    "checked": "2026-12-25 21:25"
  }
};
function searchContent(scope, title, body, all) {
  const text = scope === "title" ? title :
    scope === "body" ? body :
    scope === "both" ? `${title ?? ""} ${body ?? ""}` : all;
  return String(text ?? "").normalize("NFC").toLowerCase().normalize("NFC");
}

function verifiedProfessor(evidence, urls, date) {
  const unknown = "미확인";
  if (!evidence || typeof evidence !== "object" || Array.isArray(evidence)) return unknown;
  if (!Array.isArray(urls) || typeof date !== "string" || !date.trim()) return unknown;
  if (!Object.hasOwn(evidence, "url") || !Object.hasOwn(evidence, "name") ||
      !Object.hasOwn(evidence, "date")) return unknown;
  const { url, name } = evidence;
  if (evidence.date !== date || typeof url !== "string" || !urls.includes(url)) return unknown;
  if (!/^https:\/\/[^/\\?#\s][^\\\s]*$/i.test(url)) return unknown;
  try {
    const source = new URL(url);
    if (source.protocol !== "https:" || source.username || source.password) return unknown;
  } catch {
    return unknown;
  }
  if (typeof name !== "string") return unknown;
  const value = name.trim().normalize("NFC");
  return /^(?:[가-힣]{2,}|[A-Za-z]+(?:[ '’-][A-Za-z]+)*)$/u.test(value) ? value : unknown;
}

function makeTagPicker(select, box, commit) {
  const selected = new Set(), buttons = new Map();
  select.hidden = true;

  function render() {
    select.value = selected.values().next().value ?? "";
    for (const [name, { button, mark }] of buttons) {
      const on = selected.has(name);
      button.setAttribute("aria-pressed", String(on));
      button.style.backgroundColor = on ? "var(--accent-soft)" : "";
      button.style.borderColor = on ? "var(--accent)" : "";
      mark.data = on ? "✓ " : "";
    }
  }

  function restore(names) {
    selected.clear();
    for (const name of names) if (buttons.has(name)) selected.add(name);
    render();
  }

  for (const option of select.options) {
    const name = option.value;
    if (!name || buttons.has(name)) continue;
    const button = document.createElement("button");
    const mark = document.createTextNode(""), count = document.createTextNode("");
    button.type = "button";
    button.className = "btn";
    button.dataset.tagName = name;
    button.style.cssText = "margin:3px;min-height:40px";
    button.append(mark, option.label || name, count);
    button.addEventListener("click", () => {
      if (!selected.delete(name)) selected.add(name);
      render();
      commit();
    });
    buttons.set(name, { button, mark, count });
    box.append(button);
  }

  select.addEventListener("input", () => restore([select.value]));
  restore([select.value]);

  return {
    values: () => [...selected],
    restore,
    reset: () => restore([]),
    remove(name) { selected.delete(name); render(); },
    sync(counts) {
      for (const [name, { count }] of buttons)
        count.data = ` (${counts.get(name) ?? 0})`;
    },
    isMismatch: rowTags => selected.size > 0 && !rowTags.some(t => selected.has(t))
  };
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
const SCHOOLS = [{"name": "서울대학교", "code": "snu", "domains": ["snu.ac.kr"], "aliases": ["서울대", "SNU", "Seoul National University"], "region": "서울", "publish": true, "legacyIds": ["4bb306b5-b0f5-5e9c-b3fa-ec417874e152", "a4d9f7a0-e11f-5f6e-9b74-011d0d6b6cd8"], "boards": [{"label": "SNU 캘린더", "url": "https://www.snu.ac.kr/snunow/events"}, {"label": "수리과학부", "url": "https://www.math.snu.ac.kr/bbs/board.php?bo_table=Math_Seminar"}, {"label": "화학부", "url": "https://chem.snu.ac.kr/community/seminar"}, {"label": "산업공학과 BK21 교육연구단", "url": "https://iebk21.snu.ac.kr/bbs/board.php?bo_table=sub4_2"}, {"label": "경제학부", "url": "https://econ.snu.ac.kr/research/seminars/semester-view"}, {"label": "재료공학부", "url": "https://mse.snu.ac.kr/snumse-main/notice/seminar-colloquium/"}, {"label": "기계공학부", "url": "https://me.snu.ac.kr/%EC%84%B8%EB%AF%B8%EB%82%98-%EB%B0%8F-%ED%96%89%EC%82%AC/"}, {"label": "인문대학", "url": "https://humanities.snu.ac.kr/community/department"}, {"label": "보건대학원", "url": "https://health.snu.ac.kr/%EC%84%B8%EB%AF%B8%EB%82%98%EC%A0%95%EB%B3%B4/"}, {"label": "법과대학", "url": "https://law.snu.ac.kr/bbs/board.php?bo_table=academic_event"}, {"label": "환경대학원", "url": "https://gses.snu.ac.kr/news/notice/seminars"}, {"label": "산업공학과", "url": "https://ie.snu.ac.kr/notice/"}, {"label": "통계학과", "url": "https://stat.snu.ac.kr"}, {"label": "화학생물공학부", "url": "https://cbe.snu.ac.kr/cbe/bbs/BMSR00061/list.do?menuNo=300048"}, {"label": "국제대학원", "url": "https://gsis.snu.ac.kr/upcoming-events/"}, {"label": "물리천문학부(콜로퀴움)", "url": "https://physics.snu.ac.kr/boards/colloquium"}, {"label": "약학대학", "url": "https://snupharm.snu.ac.kr/%ED%95%99%EC%88%A0%ED%96%89%EC%82%AC-%EC%84%B8%EB%AF%B8%EB%82%98-%EC%95%88%EB%82%B4-%EB%B0%8F-%EC%8B%A0%EC%B2%AD/"}, {"label": "사회복지학과", "url": "https://socialwelfare.snu.ac.kr/78"}, {"label": "간호과학연구소", "url": "https://rins.snu.ac.kr/board/notice"}, {"label": "공학전문대학원", "url": "https://gsep.snu.ac.kr"}, {"label": "간호대학 BK21 교육연구단", "url": "https://nursingbk.snu.ac.kr/community/notice"}, {"label": "지리학과", "url": "https://geog.snu.ac.kr/bbs/board.php?tbl=bbs62"}, {"label": "사회학과", "url": "https://sociology.snu.ac.kr/category/colloquium/"}, {"label": "항공우주공학과", "url": "https://aerospace.snu.ac.kr/board/seminars"}, {"label": "의과대학", "url": "https://medicine.snu.ac.kr/fnt/bbm/sbbs/selectBbsSmpleList.do?bbsId=BBSMSTR_000000000010"}, {"label": "데이터사이언스대학원", "url": "https://gsds.snu.ac.kr/news/news-seminar/"}, {"label": "음악대학", "url": "https://music.snu.ac.kr/event_in"}, {"label": "수의과대학", "url": "https://vet.snu.ac.kr/category/board-230-GN-o7dwVJOX-20231110160750/"}, {"label": "컴퓨터공학부", "url": "https://cse.snu.ac.kr/ko/community/seminar"}, {"label": "의학연구원", "url": "https://snumrc.snu.ac.kr/activity/seminars"}]}, {"name": "KAIST", "code": "kaist", "domains": ["kaist.ac.kr"], "aliases": ["한국과학기술원", "카이스트", "Korea Advanced Institute of Science and Technology"], "region": "대전", "publish": true, "boards": [{"label": "바이오및뇌공학과", "url": "https://bioeng.kaist.ac.kr/news-announcements/announcements/seminars-events/"}, {"label": "경영대학", "url": "https://www.business.kaist.ac.kr/_prog/seminar/index.php?func_dvs_cd=seminar&menu_dvs_cd=050202&mon=12&site_dvs_cd=kr&year=2026"}, {"label": "물리학과", "url": "https://physics.kaist.ac.kr/p_news_event3"}, {"label": "수리과학과", "url": "https://mathsci.kaist.ac.kr/schedules/seminar/?key_event=00"}, {"label": "뇌인지과학과", "url": "https://bcs.kaist.ac.kr/sub0602"}, {"label": "공학생물학대학원", "url": "https://eb.kaist.ac.kr/bbs/board.php?bo_table=sub7_3"}, {"label": "AI대학", "url": "https://aicollege.kaist.ac.kr/notice"}, {"label": "과학기술정책대학원", "url": "https://stp.kaist.ac.kr/events"}, {"label": "전기및전자공학부", "url": "https://ee.kaist.ac.kr/seminar/"}, {"label": "기계공학과", "url": "https://me.kaist.ac.kr/news/news_030100.html"}, {"label": "전산학부", "url": "https://cs.kaist.ac.kr/bbs/events/seminars"}, {"label": "기술경영학부", "url": "https://btm.kaist.ac.kr/doc/ko/selectDocList.do?menuSeq=3007&bbsSeq=123"}, {"label": "생명과학과", "url": "https://bio.kaist.ac.kr/doc/ko/selectDocList.do?menuSeq=3364&bbsSeq=115"}]}, {"name": "부산대학교", "code": "pnu", "domains": ["pusan.ac.kr"], "aliases": ["부산대", "PNU", "Pusan National University"], "region": "부산", "publish": false, "boards": [{"label": "수학과", "url": "https://math.pusan.ac.kr/math/11256/subview.do"}, {"label": "물리학과", "url": "https://phys.pusan.ac.kr/phys/12919/subview.do"}, {"label": "산업공학과", "url": "https://ie.pusan.ac.kr/ie/5851/subview.do"}, {"label": "생명과학과", "url": "https://biology.pusan.ac.kr/biology/5546/subview.do"}, {"label": "재료공학부", "url": "https://his.pusan.ac.kr/mse/38588/subview.do"}, {"label": "간호과학연구소", "url": "https://rins.pusan.ac.kr/rins/35714/subview.do"}, {"label": "혈관성질환유전자세포치료연구센터", "url": "https://mrc.pusan.ac.kr/mrc/40730/subview.do"}, {"label": "스마트 해양도시 인프라 교육연구단", "url": "https://his.pusan.ac.kr/i-soc/58069/subview.do"}, {"label": "SCSC 강연 및 세미나", "url": "https://scsc.pusan.ac.kr/scsc/72112/subview.do"}, {"label": "혁신융합형 물리인재 교육연구단", "url": "https://his.pusan.ac.kr/bk4-physics/58361/subview.do"}]}, {"code": "yonsei", "name": "연세대학교", "region": "서울", "aliases": ["연세대", "yonsei"], "domains": ["yonsei.ac.kr"], "publish": false, "boards": [{"label": "첨단컴퓨팅학부", "url": "https://cs.yonsei.ac.kr/csai/board/eventBoard.do"}]}, {"code": "korea", "name": "고려대학교", "region": "서울", "aliases": ["고려대", "Korea University"], "domains": ["korea.ac.kr"], "publish": true, "boards": [{"label": "수학과", "url": "https://math.korea.ac.kr/math/events/lectures-seminars.do"}, {"label": "경제학과", "url": "https://econ2.korea.ac.kr/econ/seminar/notice.do"}, {"label": "정보대학", "url": "https://info.korea.ac.kr/info/board/news.do"}]}, {"code": "postech", "name": "POSTECH", "region": "경북", "aliases": ["포스텍", "포항공대", "포항공과대학교"], "domains": ["postech.ac.kr"], "publish": true, "boards": [{"label": "수학과", "url": "https://math.postech.ac.kr/bbs/board.php?bo_table=m07_01"}]}, {"code": "skku", "name": "성균관대학교", "region": "서울·경기", "aliases": ["성균관대", "SKKU"], "domains": ["skku.edu"], "publish": true, "boards": [{"label": "양자정보공학", "url": "https://semi.skku.edu/qie/notice.do"}, {"label": "수학과", "url": "https://skb.skku.edu/math/community/seminar.do"}, {"label": "물리학과", "url": "https://physics.skku.edu/physics/notice/notice.do"}]}, {"code": "unist", "name": "UNIST", "region": "울산", "aliases": ["울산과학기술원", "유니스트"], "domains": ["unist.ac.kr"], "publish": false, "boards": [{"label": "에너지화학공학과", "url": "https://eche.unist.ac.kr/eche/community/seminar.do"}, {"label": "산업공학과", "url": "https://ie.unist.ac.kr/ie/community/seminar.do"}, {"label": "기계공학과", "url": "https://me.unist.ac.kr/me/community/data.do"}, {"label": "화학과", "url": "https://chemistry.unist.ac.kr/chemistry/community/seminar.do?article.offset=0&articleLimit=10&mode=list"}, {"label": "연구지원본부", "url": "https://ucrf.unist.ac.kr/kor/participation-space/seminar/"}]}, {"code": "hanyang", "name": "한양대학교", "region": "서울·경기", "aliases": ["한양대", "Hanyang"], "domains": ["hanyang.ac.kr"], "publish": true, "boards": [{"label": "한양양자연구원", "url": "https://iqq.hanyang.ac.kr/%EC%84%B8%EB%AF%B8%EB%82%98-%EB%B0%8F-%EC%9B%8C%ED%81%AC%EC%88%8D"}]}, {"code": "gist", "name": "GIST", "region": "광주", "aliases": ["광주과학기술원", "지스트"], "domains": ["gist.ac.kr"], "publish": true, "boards": [{"label": "인공지능 분야 세미나", "url": "https://ai.gist.ac.kr/prog/bbsArticle/BBSMSTR_000000011745/list.do"}, {"label": "수리과학과", "url": "https://mse1.gist.ac.kr/math/index.do"}]}, {"code": "knu", "name": "경북대학교", "region": "대구·경북", "aliases": ["경북대", "Kyungpook"], "domains": ["knu.ac.kr"], "publish": false, "boards": [{"label": "컴퓨터학부", "url": "https://cse.knu.ac.kr/bbs/board.php?bo_table=sub6_4"}]}, {"code": "jnu", "name": "전남대학교", "region": "광주·전남", "aliases": ["전남대", "Chonnam"], "domains": ["jnu.ac.kr"], "publish": false, "boards": [{"label": "행사일정", "url": "https://events.jnu.ac.kr/Search.aspx"}]}, {"code": "ewha", "name": "이화여자대학교", "region": "서울", "aliases": ["이화여대", "이대", "Ewha"], "domains": ["ewha.ac.kr"], "publish": true, "boards": [{"label": "물리학과", "url": "https://physics.ewha.ac.kr/physics/board/seminar-coloquium.do"}, {"label": "수학과", "url": "https://myr.ewha.ac.kr/math/board/seminar.do"}, {"label": "대학원 약학과", "url": "https://myr.ewha.ac.kr/pharmind/board/academic-event.do"}]}, {"code": "dgist", "name": "DGIST", "region": "대구", "aliases": ["대구경북과학기술원", "디지스트"], "domains": ["dgist.ac.kr"], "publish": false, "boards": [{"label": "Kwon 연구실 학술 발표", "url": "https://line.dgist.ac.kr/index.php/conferences-talks/"}]}, {"code": "sogang", "name": "서강대학교", "region": "서울", "aliases": ["서강대", "Sogang"], "domains": ["sogang.ac.kr"], "publish": false, "boards": [{"label": "전자공학과", "url": "https://ee.sogang.ac.kr/kor/community/notice02.php"}]}, {"code": "cnu", "name": "충남대학교", "region": "대전", "aliases": ["충남대", "Chungnam"], "domains": ["cnu.ac.kr"], "publish": false, "boards": [{"label": "비교과 프로그램", "url": "https://with.cnu.ac.kr/non/index.do"}]}, {"code": "kangwon", "name": "강원대학교", "region": "강원", "aliases": ["강원대", "Kangwon"], "domains": ["kangwon.ac.kr"], "publish": false, "boards": [{"label": "수리과학연구소", "url": "https://krims.kangwon.ac.kr/krims/seminar.do"}, {"label": "반도체물리학과", "url": "https://scphys.kangwon.ac.kr/physics/community/seminar.do"}, {"label": "행사안내", "url": "https://www.kangwon.ac.kr/ko/bbs/715/list.do"}]}, {"code": "jejunu", "name": "제주대학교", "region": "제주", "aliases": ["제주대", "Jeju"], "domains": ["jejunu.ac.kr"], "publish": false, "boards": [{"label": "이삭플랫폼 학술행사 공지", "url": "https://esac.jejunu.ac.kr/info/notice"}]}, {"code": "chungbuk", "name": "충북대학교", "region": "충북", "aliases": ["충북대", "Chungbuk"], "domains": ["chungbuk.ac.kr"], "publish": false, "boards": [{"label": "물리교육과", "url": "https://edu.chungbuk.ac.kr/phyedu/selectBbsNttList.do?bbsNo=67&key=351"}]}, {"code": "jbnu", "name": "전북대학교", "region": "전북", "aliases": ["전북대", "Jeonbuk"], "domains": ["jbnu.ac.kr"], "publish": false, "boards": [{"label": "특강과 세미나", "url": "https://www.jbnu.ac.kr/mobile/notice/sub4.do"}]}];
function resolveSchool(row, config) {
  const name = String(row['대학'] ?? '').trim().toLowerCase();
  if (name) {
    const hits = config.filter(s => [s.name, ...s.aliases].some(x => x.toLowerCase() === name));
    return hits.length === 1 ? hits[0].name : '미확인';
  }
  const hosts = [];
  for (const url of String(row['상세URL'] ?? '').split(/[\s|]+/)) {
    const m = url.match(/^(?:(?:https?:)?\/\/)?((?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63})\.?(?::([0-9]{1,5}))?(?=[/?#]|$)/i);
    if (m && Number(m[2] || 0) <= 65535) hosts.push(m[1].toLowerCase());
  }
  const hits = config.filter(s => s.domains.some(d => hosts.some(h => h === d || h.endsWith('.' + d))));
  return hits.length === 1 ? hits[0].name : '미확인';
}

function schoolOptions(config) {
  return [...config.map(s => s.name), '미확인'];
}


let activeSchools=[];
function buildUniversityHub(schools) {
    const hub = document.getElementById('uniHub');
    if (!hub || !Array.isArray(schools)) return;
    const $ = selector => hub.querySelector(selector);
    const query = $('.uh-query');
    const region = $('.uh-region');
    const result = $('.uh-result');
    const list = $('.uh-list');
    const make = (tag, cls, text) => {
      const el = document.createElement(tag);
      if (cls) el.className = cls;
      if (text != null) el.textContent = text;
      return el;
    };
    const normalize = value => String(value ?? '').normalize('NFKC').toLowerCase();
    const compare = new Intl.Collator('ko').compare;
    const data = schools.filter(s => s && typeof s.name === 'string' && s.name.trim()).sort((a, b) => compare(a.name, b.name));
    $('.uh-total').textContent = `${data.length}개 대학`;
    const regions = [...new Set(data.map(s => s.region).filter(Boolean))].sort(compare);
    region.replaceChildren(new Option('전체 권역', ''), ...regions.map(r => new Option(r, r)));
    query.value = '';

    const entries = data.map(school => {
      const { name, region: area, count } = school;
      const aliases = Array.isArray(school.aliases) ? school.aliases : [];
      const boards = Array.isArray(school.boards) ? school.boards.filter(Boolean) : [];
      const keywords = [name, ...aliases, ...boards.map(b => b.label)].map(v => normalize(v).replace(/\s+/g, '')).join('|');
      const card = make('li', 'uh-card');
      const head = make('div', 'uh-head');
      head.append(make('h2', '', name));
      if (area) head.append(make('span', 'uh-tag', area));
      const links = make('ul', 'uh-links');
      links.setAttribute('aria-label', `${name} 공식 게시판`);
      for (const board of boards) {
        if (typeof board.url !== 'string' || !board.url.trim().toLowerCase().startsWith('https://')) continue;
        let url;
        try { url = new URL(board.url); } catch { continue; }
        if (url.protocol !== 'https:' || !url.hostname || url.username || url.password) continue;
        const label = board.label || url.hostname;
        const link = make('a', '', label);
        link.href = url.href;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.setAttribute('aria-label', `${name} ${label} (새 탭에서 열기)`);
        const item = make('li');
        item.append(link);
        links.append(item);
      }
      if (!links.childElementCount) links.append(make('li', 'uh-muted', '표시할 공식 게시판 링크가 없습니다.'));
      const foot = make('div', 'uh-foot');
      const hasEvents = Number.isFinite(count) && count > 0;
      foot.append(make('span', '', `등록 일정 ${hasEvents ? count : 0}건`));
      if (hasEvents) {
        const button = make('button', '', '대학별 일정 보기');
        button.type = 'button';
        button.setAttribute('aria-label', `${name} 대학별 일정 보기, ${count}건`);
        button.addEventListener('click', () => {
          window.dispatchEvent(new CustomEvent('university-select', { detail: name }));
        });
        foot.append(button);
      }
      if(links.childElementCount>5){
        const fold=make("details","uh-more");
        fold.append(make("summary","", "공식 게시판 "+links.childElementCount+"곳 보기"),links);
        card.append(head,fold,foot);
      }else card.append(head,links,foot);
      return { area, keywords, card };
    });

    function render() {
      const words = normalize(query.value).trim().split(/\s+/).filter(Boolean);
      const matches = entries.filter(entry => (!region.value || entry.area === region.value) && words.every(word => entry.keywords.includes(word)));
      for(const {card} of matches){
        const fold=card.querySelector(".uh-more");
        if(fold) fold.open=words.length>0;
      }
      list.replaceChildren(...matches.map(entry => entry.card));
      result.textContent = matches.length ? `검색 결과 ${matches.length}개 대학 / 전체 ${entries.length}개 대학` : '검색 결과 0개 대학 · 검색어나 권역을 변경해 보세요.';
    }

    query.oninput = render;
    region.onchange = render;
    $('.uh-reset').onclick = () => {
      query.value = '';
      region.value = '';
      render();
      query.focus();
    };
    render();
  }


function university(r) {
  const name=resolveSchool(r,SCHOOLS);
  if(name==='미확인'&&!r.대학) return SCHOOLS.find(s=>s.legacyIds?.includes(r.id))?.name||name;
  return name;
}
function schoolSummary(rows) {
  return activeSchools.map(s=>s+' '+rows.filter(r=>r._school===s).length+'건').join(' / ');
}
function universityTerms(r) {
  return [r._school,...(SCHOOLS.find(s=>s.name===r._school)?.aliases||[])].join(' ');
}
function regionOf(r) {
  if(r._format==='온라인') return '온라인';
  return ({관악:'서울',홍릉:'서울',연건:'서울',서울:'서울',대전:'대전',수원:'경기',광주:'광주',부산:'부산',양산:'경남',밀양:'경남',포항:'경북'})[r.캠퍼스]||'미확인';
}
function suggestTerms(q) {
  if (typeof q !== "string") return [];
  const s = q.normalize("NFKC").replace(/\s+/g, "");
  const has = r => r.test(s);

  if (has(/병원|환자|진료|의료/) &&
      has(/앱|어플|모바일/) &&
      has(/헤매|헤맬|헤맨|헤맸|어렵|어려|불편|못찾|헷갈|사용|이용|혼란/))
    return ["사용성", "HCI", "디지털 헬스", "사용자 경험", "usability"];

  if (has(/사투리|방언|지역어|지역말|억양/) &&
      has(/음성인식|음성비서|스마트스피커|알아듣|알아들|말귀|인식률/))
    return ["방언", "음성인식", "ASR", "지역어",
      has(/노인|고령|어르신|할머니|할아버지/) ? "고령자" : "사회언어학"];

  if (has(/수면|잠을|잠이|잠들|숙면|불면/) &&
      has(/열섬|열대야|폭염|밤더위|야간기온|도시.*더[운위워]/))
    return ["수면", "도시열섬", "열대야", "sleep quality", "urban heat island"];

  if (has(/건강|의료|의학|질병|백신/) &&
      has(/신뢰|믿|불신|공신력/))
    return ["건강정보", "신뢰", "정보 신뢰성", "health communication", "trust"];

  if (has(/기억[하한할함합해했되된될됐]|기억[을이에는]|기억나|기억$|추억하|회상하/) &&
      !has(/기억장치|주기억|보조기억/))
    return ["기억", "memory", "구술사", "집단기억", "oral history"];

  return [];
}

function researchStatus(out, total, visible, clear) {
  const doc = out.ownerDocument;
  let panel = out.querySelector(':scope > .research-status');

  if (!panel) {
    panel = doc.createElement('div');
    panel.className = 'research-status';

    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    status.setAttribute('aria-atomic', 'true');

    const button = doc.createElement('button');
    button.type = 'button';
    button.textContent = '연구질문만 지우기';

    panel.append(status, button);
  }

  if (out.firstChild !== panel) {
    out.prepend(panel);
  }

  const [status, button] = panel.children;
  const recommended = Math.min(5, visible);

  let message =
    '연구질문 전체 일치 ' + total + '건, ' +
    '다른 필터 적용 후 ' + visible + '건, ' +
    '상위 추천 ' + recommended + '건.';

  if (total === 0) {
    message += ' 일치하는 세미나가 없습니다. 연구질문을 바꾸거나 지워 보세요.';
  } else if (visible === 0) {
    message += ' 다른 필터로 모두 제외됐습니다. 필터 조건을 완화해 보세요.';
  }

  if (status.textContent !== message) {
    status.textContent = message;
  }

  button.onclick = () => clear();
}

function buildingRoute(r, points, eligible) {
  const text = v => typeof v === "string" ? v.trim().normalize("NFC") : "";
  const missing = "건물 위치 미확인";
  const place = text(r?.장소);

  if (eligible !== true || !r ||
      /온라인|비대면|on[- ]?line|zoom|webinar/i.test(`${text(r._format)} ${place}`) ||
      /취소|cancel/i.test(text(r["행사 상태"]))) return "";

  const campus = text(r._mapId);
  const building = text(r.건물);
  if (!campus || !building || !place || !Array.isArray(points)) return missing;

  const matches = points.filter(p =>
    text(p?.campus) === campus && text(p?.building) === building
  );
  if (matches.length !== 1) return missing;

  const token = s => {
    const literal = s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(
      String.raw`(?:^|[^\p{L}\p{M}\p{N}_-])${literal}(?![\p{L}\p{M}\p{N}_-])`, "u"
    );
  };

  // 대상 토큰을 하나 제거한 뒤 다른 건물 표기가 남으면 제외한다.
  const rest = place.replace(token(building), " ");
  if (rest === place ||
      /\d+\s*동|[\p{L}\p{N}]+(?:동|관|빌딩|센터|타워)(?![\p{L}\p{N}])/u.test(rest) ||
      points.some(p => {
        const b = text(p?.building);
        return b && token(b).test(rest);
      })) return missing;

  const { lat, lon, source, checked } = matches[0];
  if (!Number.isFinite(lat) || Math.abs(lat) > 90 ||
      !Number.isFinite(lon) || Math.abs(lon) > 180) return missing;

  if (typeof checked !== "string" ||
      !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(checked)) return missing;
  const date = new Date(checked + "T00:00:00Z");
  if (!(date <= Date.now()) || date.toISOString().slice(0, 10) !== checked)
    return missing;

  if (typeof source !== "string" || !/^https:\/\/[^/?#]/i.test(source) ||
      /[\s\x00-\x1f\x7f<>"\\]/.test(source)) return missing;

  let url;
  try { url = new URL(source); } catch { return missing; }
  if (url.protocol !== "https:" || !url.hostname || url.username || url.password)
    return missing;

  const escape = s => s.replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[c]);
  const link = (href, label) =>
    `<a href="${escape(href)}" target="_blank" rel="noopener noreferrer">${label}</a>`;
  const dest = encodeURIComponent(`${lat},${lon}`);
  const route = `https://www.google.com/maps/dir/?api=1&destination=${dest}`;

  return `${link(route, "건물 길찾기 (Google Maps)")} / ${link(url.href, "좌표 출처")}`;
}

const BUILDING_POINTS = [{"campus": "gwanak", "building": "27동", "lat": 37.458051, "lon": 126.950014, "source": "https://www.openstreetmap.org/way/161950628", "checked": "2026-12-27"}, {"campus": "gwanak", "building": "14동", "lat": 37.46089, "lon": 126.955064, "source": "https://www.openstreetmap.org/way/167609164", "checked": "2026-12-27"}, {"campus": "gwanak", "building": "103동", "lat": 37.462232, "lon": 126.95019, "source": "https://www.openstreetmap.org/way/238935852", "checked": "2026-12-27"}];

function mountRecordings(root, events, approved, openEvent) {
  const el = (tag, text) => {
    const node = root.ownerDocument.createElement(tag);
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const nonempty = s => typeof s === "string" && s.trim() !== "";
  const fold = s => s.normalize("NFC").toLowerCase();
  const watch = /^https:\/\/www\.youtube\.com\/watch\?v=[A-Za-z0-9_-]{11}$/;

  function unique(records) {
    const map = new Map();
    for (const record of Array.isArray(records) ? records : []) {
      const id = record?.id;
      if (!Number.isSafeInteger(id) && !(nonempty(id) && id === id.trim())) continue;
      map.set(id, map.has(id) ? null : record);
    }
    return map;
  }

  function validSource(s) {
    if (!nonempty(s) || !/^https:\/\/[^/?#@]+(?:[/?#]|$)/i.test(s) ||
        /[\s\\\x00-\x1f\x7f]/.test(s)) return false;
    try {
      const url = new URL(s);
      return url.protocol === "https:" && !!url.hostname &&
        !url.username && !url.password;
    } catch {
      return false;
    }
  }

  function validDate(s) {
    if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(s) ||
        s.startsWith("0000")) return false;
    const iso = s.replace(" ", "T") + ":00.000Z";
    const date = new Date(iso);
    return Number.isFinite(date.getTime()) && date.toISOString() === iso;
  }

  const byId = unique(events);
  const rows = [];

  for (const [id, a] of unique(approved)) {
    const event = byId.get(id);
    if (!event || !a || a.approved !== true || a.verified !== true) continue;

    const title = event["세미나 제목"];
    const when = event.일시;
    const state = event["행사 상태"];
    const { source, video, series } = a;

    if (!nonempty(title) || !validDate(when) || !nonempty(series) ||
        !nonempty(state) || /취소|cancel/i.test(state.normalize("NFKC").replace(/\s/g, "")) ||
        event["상세URL"] !== source || !validSource(source) ||
        typeof video !== "string" || !watch.test(video)) continue;

    const item = el("li");
    const info = el("div");
    const time = el("time", when);
    time.dateTime = when.replace(" ", "T");
    info.append(el("h3", title.trim()), time, el("span", " / " + series.trim()));

    const actions = el("div");
    actions.className = "rec-actions";

    const button = el("button", "행사 상세");
    button.type = "button";
    button.setAttribute("aria-label", "행사 상세: " + title.trim());
    if (typeof openEvent === "function") {
      button.addEventListener("click", () => openEvent(event));
    } else {
      button.disabled = true;
    }

    const link = el("a", "YouTube에서 보기 (새 창)");
    link.href = video;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.referrerPolicy = "no-referrer";
    link.setAttribute("aria-label", "YouTube에서 보기 (새 창): " + title.trim());

    actions.append(button, link);
    item.append(info, actions);
    rows.push({ item, when, title: fold(title), series: series.trim() });
  }

  rows.sort((a, b) => b.when.localeCompare(a.when));

  const details = el("details");
  details.lang = "ko";
  const filters = el("div");
  filters.className = "rec-filters";
  filters.hidden = !rows.length;

  function field(label, tag, type) {
    const wrapper = el("label", label);
    const control = el(tag);
    if (type) control.type = type;
    wrapper.append(control);
    filters.append(wrapper);
    return control;
  }

  const search = field("제목 검색", "input", "search");
  const date = field("행사 날짜", "input", "date");
  const series = field("시리즈", "select");
  const names = [...new Set(rows.map(r => r.series))].sort((a, b) => a.localeCompare(b, "ko"));

  for (const name of ["", ...names]) {
    const option = el("option", name || "전체 시리즈");
    option.value = name;
    series.append(option);
  }

  const count = el("p");
  count.setAttribute("role", "status");
  count.setAttribute("aria-live", "polite");
  count.setAttribute("aria-atomic", "true");
  const list = el("ul");

  function render() {
    const query = fold(search.value.trim());
    const matches = rows.filter(r =>
      r.title.includes(query) &&
      (!date.value || r.when.slice(0, 10) === date.value) &&
      (!series.value || r.series === series.value)
    );
    list.replaceChildren(...matches.map(r => r.item));
    list.hidden = !matches.length;
    count.textContent = `${matches.length}건 / 전체 ${rows.length}건` +
      (!rows.length ? " / 공개된 녹화 자료가 없습니다." :
       !matches.length ? " / 검색 결과가 없습니다." : "");
  }

  search.addEventListener("input", render);
  date.addEventListener("input", render);
  date.addEventListener("change", render);
  series.addEventListener("change", render);

  details.append(el("summary", "공개 녹화 자료실"), filters, count, list);
  render();
  root.replaceChildren(details);
}

// end mountRecordings
// Input: lowercase, NFKC-normalized text.
// Output: distinct canonical English keys in first-mention order.
// Longer explicit phrases take precedence over their component phrases.
// No stemming, semantic expansion, external dependencies, or network access.

const academicLexicon = (() => {
  // 111 concepts. First English alternative is the canonical key.
  // Format: [English alternatives, Korean alternatives].
  // Spaces allow flexible word separation; Korean compounds may omit spaces.
  const rows = [
    // Natural and fundamental sciences (20)
    ["mathematics|math|maths", "수학"],
    ["statistics", "통계학"],
    ["physics", "물리학"],
    ["quantum mechanics", "양자 역학"],
    ["astronomy", "천문학"],
    ["chemistry", "화학"],
    ["biochemistry", "생화학"],
    ["biology", "생물학"],
    ["molecular biology", "분자 생물학"],
    ["genetics", "유전학"],
    ["genomics", "유전체학|게놈학"],
    ["microbiology", "미생물학"],
    ["ecology", "생태학"],
    ["geology", "지질학"],
    ["earth science|earth sciences", "지구 과학"],
    ["materials science|materials sciences", "재료 과학|소재 과학"],
    ["nanotechnology|nanotechnologies", "나노 기술|나노 테크놀로지"],
    ["biotechnology|biotechnologies", "생명 공학|생물 공학|바이오 테크놀로지"],
    ["neuroscience|neurosciences", "신경 과학|뇌 신경 과학"],
    ["cognitive science|cognitive sciences", "인지 과학"],

    // Engineering and computing (13)
    ["mechanical engineering", "기계 공학"],
    ["electrical engineering", "전기 공학"],
    ["chemical engineering", "화학 공학"],
    ["computer engineering", "컴퓨터 공학"],
    ["computer science|computer sciences", "컴퓨터 과학|전산학"],
    ["software engineering", "소프트웨어 공학"],
    ["data science|data sciences", "데이터 과학|데이터 사이언스"],
    ["big data", "빅 데이터"],
    ["data mining", "데이터 마이닝|데이터 채굴"],
    ["cybersecurity|cyber security", "사이버 보안"],
    ["internet of things|iot", "사물 인터넷"],
    ["quantum computing|quantum computation|quantum computations", "양자 컴퓨팅|양자 계산"],
    ["robotics", "로봇 공학|로보틱스"],

    // Artificial intelligence and human-computer interaction (18)
    ["artificial intelligence|ai", "인공 지능"],
    ["database|databases", "데이터베이스"],
    ["machine learning", "기계 학습|머신 러닝"],
    ["deep learning", "딥 러닝|심층 학습"],
    ["reinforcement learning", "강화 학습"],
    ["neural network|neural networks|artificial neural network|artificial neural networks", "신경망|인공 신경망"],
    ["natural language processing|nlp", "자연어 처리"],
    ["computer vision", "컴퓨터 비전"],
    ["large language model|large language models|llm|llms", "대규모 언어 모델|거대 언어 모델|대형 언어 모델"],
    ["generative ai|generative artificial intelligence|genai", "생성형 인공 지능|생성형 ai"],
    ["explainable ai|explainable artificial intelligence|xai", "설명 가능한 인공 지능|설명 가능한 ai"],
    ["human-computer interaction|human-computer interactions|hci", "인간 컴퓨터 상호 작용|인간과 컴퓨터의 상호 작용|휴먼 컴퓨터 인터랙션"],
    ["user experience|user experiences|ux", "사용자 경험"],
    ["user interface|user interfaces|ui", "사용자 인터페이스"],
    ["interaction design", "상호 작용 디자인|인터랙션 디자인"],
    ["usability", "사용성"],
    ["web accessibility", "웹 접근성"],
    ["virtual reality|vr", "가상 현실"],
    ["augmented reality", "증강 현실"],

    // Environment and energy (15)
    ["environmental science|environmental sciences", "환경 과학"],
    ["climate change", "기후 변화"],
    ["global warming", "지구 온난화"],
    ["renewable energy|renewable energies", "재생 에너지|재생 가능 에너지"],
    ["new and renewable energy|new & renewable energy", "신 재생 에너지|신 및 재생 에너지"],
    ["solar energy", "태양 에너지|태양광 에너지"],
    ["solar power", "태양광 발전|태양광 전력"],
    ["wind power|wind energy", "풍력 발전|풍력 에너지"],
    ["nuclear energy|nuclear power", "원자력|원자력 에너지|원자력 발전"],
    ["energy storage", "에너지 저장"],
    ["energy efficiency", "에너지 효율|에너지 효율성"],
    ["fuel cell|fuel cells", "연료 전지"],
    ["lithium-ion battery|lithium-ion batteries", "리튬 이온 전지|리튬 이온 배터리"],
    ["carbon neutrality", "탄소 중립"],
    ["sustainability", "지속 가능성"],

    // Society and economics (19)
    ["sociology", "사회학"],
    ["political science|political sciences", "정치학"],
    ["international relations", "국제 관계|국제 관계학"],
    ["anthropology", "인류학"],
    ["psychology", "심리학"],
    ["education", "교육|교육학"],
    ["social welfare", "사회 복지|사회 복지학"],
    ["public policy|public policies", "공공 정책|공공 정책학"],
    ["gender studies", "젠더 연구|젠더학"],
    ["social inequality|social inequalities", "사회 불평등|사회적 불평등"],
    ["economics", "경제학"],
    ["macroeconomics", "거시 경제학"],
    ["microeconomics", "미시 경제학"],
    ["econometrics", "계량 경제학"],
    ["finance", "금융|금융학|재무|재무학"],
    ["accounting", "회계|회계학"],
    ["business administration", "경영학|기업 경영학"],
    ["international trade", "국제 무역|국제 무역학"],
    ["circular economy|circular economies", "순환 경제"],

    // Medicine and health sciences (13)
    ["medicine", "의학"],
    ["public health", "공중 보건|공중 보건학"],
    ["infectious disease|infectious diseases", "감염병|감염성 질환"],
    ["immunology", "면역학"],
    ["pharmacology", "약리학"],
    ["nursing", "간호|간호학"],
    ["oncology", "종양학|종양 의학"],
    ["cardiology", "심장학|심장 내과학"],
    ["psychiatry", "정신 의학|정신 건강 의학"],
    ["mental health", "정신 건강"],
    ["biomedical engineering", "의공학|의생명 공학|생체 의공학"],
    ["precision medicine", "정밀 의료|정밀 의학"],
    ["medical imaging", "의료 영상|의학 영상"],

    // Humanities and arts (12)
    ["philosophy", "철학"],
    ["ethics", "윤리학|윤리"],
    ["history", "역사|역사학"],
    ["archaeology|archeology", "고고학"],
    ["linguistics", "언어학"],
    ["literature", "문학"],
    ["comparative literature", "비교 문학"],
    ["art history", "미술사|미술사학"],
    ["religious studies", "종교학"],
    ["cultural studies", "문화 연구|문화학"],
    ["digital humanities", "디지털 인문학"],
    ["musicology", "음악학"]
  ];

  // Deliberately omit ambiguous bare abbreviations such as ml, dl,
  // ar, cv, ir, cs and it. In lowercase text these can denote units,
  // ordinary words, or unrelated disciplines.
  const english = [];
  const korean = [];
  const aliases = new Map();

  const separators = /[\s·\u2010-\u2015-]+/gu;
  const fold = value => value.replace(separators, "");

  for (const [en, ko] of rows) {
    const enForms = en.split("|");
    const koForms = ko.split("|");
    const canonical = enForms[0];

    for (const phrase of enForms) {
      english.push(phrase);
      aliases.set(fold(phrase), canonical);
    }

    for (const phrase of koForms) {
      korean.push(phrase);
      aliases.set(fold(phrase), canonical);
    }
  }

  // Compile literal aliases once, with longer phrases first.
  const escapeRegex = value =>
    value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  const alternatives = (phrases, gap) =>
    phrases
      .sort((a, b) => b.length - a.length)
      .map(phrase =>
        phrase.split(/[ -]+/).map(escapeRegex).join(gap)
      )
      .join("|");

  const enPattern = alternatives(
    english,
    String.raw`[\s\u2010-\u2015-]+`
  );

  const koPattern = alternatives(
    korean,
    String.raw`[\s·\u2010-\u2015-]*`
  );

  // English uses ASCII word boundaries. This also permits AI를 and HCI는.
  // Korean requires a genuine left boundary and a recognized nominal
  // ending, rather than arbitrary Hangul substring matching.
  const koBoundary = String.raw`[^\p{L}\p{M}\p{N}_]`;

  const department = "(?:학과|학부|전공|과)?";

  const particle =
    "(?:으?로(?:부터|서|써)?|에서|에게서?|에|한테|께서|께|" +
    "과|와|하고|이?랑|이?나|이?라도|이?든지|" +
    "처럼|만큼|보다|마다|밖에|조차|마저)?";

  const auxiliary = "(?:부터|까지|만)?";

  const terminal =
    "(?:은|는|이|가|을|를|의|도|" +
    "인|이다|입니다|이며|이고|이란|이라는|이라고|이라|" +
    "란|라는|라고|라서|이라서)?";

  const koEnding = department + particle + auxiliary + terminal;

  const pattern = new RegExp(
    String.raw`\b(${enPattern})\b` +
    "|" +
    String.raw`(?:^|${koBoundary})(${koPattern})` +
    String.raw`(?=${koEnding}(?:$|${koBoundary}))`,
    "gu"
  );

  return {
    pattern,
    canonical: phrase => aliases.get(fold(phrase))
  };
})();

function validSubjectEnding(phrase, rest) {
  if (typeof phrase !== 'string' || typeof rest !== 'string' || !rest.startsWith('가')) return true;

  const code = phrase.charCodeAt(phrase.length - 1);
  return !(code >= 0xAC00 && code <= 0xD7A3 && (code - 0xAC00) % 28 !== 0);
}

function academicTerms(text) {
  const found = new Set();

  for (const match of text.matchAll(academicLexicon.pattern)) {
    const phrase = match[1] || match[2];
    if (validSubjectEnding(phrase, text.slice(match.index+match[0].length))) found.add(academicLexicon.canonical(phrase));
  }

  return [...found];
}

function mountRadius(root, campuses, render) {
  const doc = root.ownerDocument, win = doc.defaultView;
  const form = doc.createElement("form");
  form.noValidate = true;
  form.setAttribute("autocomplete", "off");
  form.innerHTML = `
    <fieldset>
      <legend>캠퍼스 거리와 시간 필터</legend>
      <p>캠퍼스 대표점까지의 직선거리 기준입니다. 실제 경로나 소요시간이 아닙니다.</p>
      <label>기준점
        <select name="source">
          <option value="campus">캠퍼스 선택</option>
          <option value="coords">위도와 경도 직접 입력</option>
          <option value="geo">현재 위치 (동의 필요)</option>
        </select>
      </label>
      <label>기준 캠퍼스 <select name="campus"></select></label>
      <div hidden>
        <label>위도 (-90~90) <input name="lat" type="number" min="-90" max="90" step="any" required></label>
        <label>경도 (-180~180) <input name="lon" type="number" min="-180" max="180" step="any" required></label>
      </div>
      <button type="button" name="locate" hidden>현재 위치 1회 사용에 동의하고 요청</button>
      <output name="note" aria-live="polite"></output>
      <p>거리와 시간 중 하나 이상 입력하세요. 둘 다 입력하면 두 조건을 모두 적용합니다.</p>
      <label>최대 직선거리 (km) <input name="km" type="number" min="0.01" max="20016" step="any"></label>
      <label>최대 예상 시간 (분) <input name="minutes" type="number" min="0.1" max="1440" step="any"></label>
      <label>이동 방식
        <select name="mode">
          <option value="walk">도보</option>
          <option value="bike">자전거</option>
        </select>
      </label>
      <label>가정 속도 (km/h) <input name="speed" type="number" min="0.1" max="60" step="any" value="4" required></label>
      <p>이동 방식 변경 시 기본 속도로 돌아갑니다. 값을 변경한 후 적용하세요.</p>
      <button type="submit" name="apply">적용</button>
      <button type="button" name="clear">필터 해제</button>
      <div role="alert"></div>
      <output name="state" aria-live="polite"></output>
      <ul aria-label="해당 캠퍼스별 직선거리와 예상 시간"></ul>
    </fieldset>`;
  root.replaceChildren(form);

  const {source, campus, lat, lon, locate, note, km, minutes, mode,
         speed, clear, state} = form.elements;
  const error = form.querySelector('[role="alert"]');
  const list = form.querySelector("ul");
  const sites = new Map();
  const key = id => String(id ?? "").trim();
  const number = v => typeof v === "number" ||
    (typeof v === "string" && v.trim()) ? Number(v) : NaN;

  function point(label, a, b) {
    a = number(a); b = number(b);
    return Math.abs(a) <= 90 && Math.abs(b) <= 180
      ? {label, lat: a, lon: b} : null;
  }

  const unavailable = /^(online|온라인|unknown|미상)$/i;
  for (const c of campuses) {
    const id = key(c.id);
    const p = point([c.school, c.name].filter(Boolean).join(" ") || id, c.lat, c.lon);
    if (id && p && !unavailable.test(id) && !unavailable.test(key(c.name)))
      sites.set(id, p);
  }
  for (const [id, p] of sites) campus.add(new win.Option(p.label, id));

  function distance(a, b) {
    const r = Math.PI / 180;
    const h = Math.sin((b.lat - a.lat) * r / 2) ** 2 +
      Math.cos(a.lat * r) * Math.cos(b.lat * r) *
      Math.sin((b.lon - a.lon) * r / 2) ** 2;
    return 2 * 6371.0088 * Math.asin(Math.min(1, Math.sqrt(h)));
  }

  let active = null, fix = null, revision = 0;

  function syncSource() {
    revision++;
    fix = null;
    locate.disabled = false;
    note.value = error.textContent = "";
    campus.parentElement.hidden = source.value !== "campus";
    lat.closest("div").hidden = source.value !== "coords";
    locate.hidden = source.value !== "geo";
  }

  source.onchange = syncSource;
  mode.onchange = () => { speed.value = mode.value === "bike" ? 15 : 4; };

  locate.onclick = () => {
    if (source.value !== "geo" || locate.disabled) return;
    syncSource();
    const ticket = revision;
    locate.disabled = true;
    note.value = "현재 위치를 확인하고 있습니다.";

    function finish(pos, err) {
      if (ticket !== revision || source.value !== "geo") return;
      revision++;
      locate.disabled = false;
      const c = pos?.coords;
      fix = point("현재 위치", c?.latitude, c?.longitude);
      note.value = fix
        ? "현재 위치를 확인했습니다. 적용을 눌러 주세요."
        : (err?.code === 1 ? "위치 권한이 거부되었습니다." : "위치를 확인할 수 없습니다.") +
          " 기준점에서 캠퍼스 선택 또는 위도와 경도 직접 입력을 이용하세요.";
    }

    try {
      win.navigator.geolocation.getCurrentPosition(
        p => finish(p), e => finish(null, e),
        {timeout: 10000, maximumAge: 0, enableHighAccuracy: false}
      );
    } catch {
      finish(null);
    }
  };

  function fail(control, message) {
    error.textContent = message;
    control.focus();
  }

  form.onsubmit = e => {
    e.preventDefault();
    error.textContent = "";
    const typed = source.value === "coords";
    for (const x of [...(typed ? [lat, lon] : []), km, minutes, speed]) {
      if (!x.validity.valid)
        return fail(x, `${x.labels[0].textContent.trim()}: ${x.min}~${x.max} 범위의 숫자를 입력하세요.`);
    }
    if (!km.value && !minutes.value)
      return fail(km, "최대 직선거리 또는 최대 예상 시간을 입력하세요.");

    const origin = typed ? point("직접 입력 좌표", lat.value, lon.value)
      : source.value === "geo" ? fix : sites.get(campus.value);
    if (!origin)
      return fail(source, "유효한 기준점이 필요합니다. 캠퍼스나 좌표를 직접 지정할 수 있습니다.");

    const maxKm = km.value ? km.valueAsNumber : Infinity;
    const maxMin = minutes.value ? minutes.valueAsNumber : Infinity;
    const v = speed.valueAsNumber;
    const hits = [];
    for (const [id, p] of sites) {
      const d = distance(origin, p), t = d * 60 / v;
      if (d <= maxKm && t <= maxMin) hits.push({id, p, d, t});
    }

    active = new Set(hits.map(x => x.id));
    const criteria = [
      km.value && `직선거리 ${maxKm} km 이하`,
      minutes.value && `예상 ${maxMin}분 이하`
    ].filter(Boolean).join(" 및 ");
    state.value = `적용 중: ${origin.label} 기준 / ${criteria} / ` +
      `${mode.options[mode.selectedIndex].text} ${v} km/h 가정 / ${hits.length}곳`;

    list.replaceChildren(...hits.sort((a, b) => a.d - b.d).map(({p, d, t}) => {
      const li = doc.createElement("li");
      li.textContent = `${p.label} / ${d.toFixed(2)} km / 약 ${t.toFixed(1)}분`;
      return li;
    }));
    render();
  };

  function reset() {
    active = null;
    form.reset();
    syncSource();
    state.value = "거리와 시간 필터 해제됨";
    list.replaceChildren();
  }

  clear.onclick = () => { reset(); render(); };
  reset();

  return {
    accept(row) {
      return active === null || (
        row?.online !== true && row?.isOnline !== true &&
        active.has(key(row?._mapId))
      );
    },
    reset
  };
}

// end mountRadius
function setupResearch(render,openEvent,allRows){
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
  const stop=new Set('세미나 세미나가 세미나를 강연 강연이 강연을 추천 추천해 주제 주제로 다루는 있나요 있을까요 어떤 있을까 talks talk seminars seminar recommend which could there any 같은 다르게 어떤 어떻게 무엇 무엇인가 왜 얼마나 영향 효과 관계 연구 방법 대한 관한 위한 통해 미치는 미치는가 주는 주는가 하는 하는가 있는 있는가 할 수 있다 그리고 또는 및 the a an and or of in on to for with from how what why does do is are can impact effect effects study research'.split(' '));
  function tokens(value){
    const text=String(value??'').normalize('NFKC').toLowerCase()
      .replace(/artificial[\s-]+intelligence|인공\s+지능/g,'ai')
      .replace(/decision[\s-]+making|의사\s+결정/g,'의사결정')
      .replace(/machine[\s-]+learning|기계\s+학습/g,'머신러닝')
      .replace(/deep[\s-]+learning|딥\s+러닝/g,'딥러닝')
      .replace(/large[\s-]+language[\s-]+models?/g,'llm');
    const set=new Set(academicTerms(String(value??"").normalize("NFKC").toLowerCase()).map(w=>aliases.get(w)||w));
    for(let w of text.match(/[a-z0-9가-힣]+/g)||[]){
      if(stop.has(w)) continue;
      if(/^기억(하|할)/.test(w)) w='기억';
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
    accept(r){return empty||(r['행사 상태']!=='공식 취소'&&match(r).score>0);},
    show(rows){
      out.textContent='';
      const hints=document.getElementById('researchHints');
      hints.textContent='';
      const suggestions=suggestTerms(input.value);
      if(suggestions.length) hints.append('관련 검색어로 다시 찾기 ');
      for(const term of suggestions){
        const chip=document.createElement('button');
        chip.type='button';chip.textContent=term;
        chip.onclick=()=>{input.value=term;sync();render();input.focus();};
        hints.append(chip);
      }
      const summary=document.getElementById('researchSummary');
      if(empty){summary.replaceChildren();return;}
      const top=rows.filter(r=>r["행사 상태"]!=="공식 취소").map(match).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,5);
      const total=allRows.filter(r=>r['행사 상태']!=='공식 취소'&&match(r).score>0).length;
      researchStatus(summary,total,rows.length,()=>{input.value='';sync();render();input.focus();});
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
const CAMPUS_CATALOG = [{"id":"gwanak","school":"서울대학교","name":"관악","lat":37.46,"lon":126.952,"url":"https://student.snu.ac.kr/wp-content/uploads/sites/361/2026/01/campusmap.pdf#page=1","checked":"2026-12-27","buildings":["관악캠퍼스","관악학생생활관","인문대학 4동","인문대학 신양관","인문대 6동","인문대학 6동","인문대학 8동","인문대학 14동","사범대학 10-1동","법학전문대학원 17동","16동 사회과학대학","25-1동","15-1동","27동","28동","33동","38동","39동","43동","43-1동","49동","50동","56동","57동","59동","61동","63동","64동","74동","75동","82동","83동","84동","85동","101동","103동","129동","137-2동","140동","140-1동","140-2동","152동","152-1동","220동","221동","223동","301동","302동","313동","500동","900동","943동","관정관","우석경제관","상산수리과학관","IBK커뮤니케이션센터","호암교수회관","Bld. 33","Bld. 39","Bld. 43","Bld. 301"],"coordUrl":"https://github.com/hyunggu/hyunggu.github.io/blob/seminars-v2.12.0/seminars/js/app.js"},{"id":"yeongeon","school":"서울대학교","name":"연건","lat":37.57849,"lon":127.00395,"url":"https://medicine.snu.ac.kr/fnt/contactMap.do","checked":"2026-12-27","buildings":["연건캠퍼스","간호대학 제2연구동","간호대학 본관","의학도서관","의과대학 교육관","의과대학 학생관","의대(연건)"],"coordUrl":"https://mapcarta.com/ko/W135131193"},{"id":"daejeon","school":"KAIST","name":"대전","lat":36.369,"lon":127.363,"url":"https://www.kaist.ac.kr/site/map/index.html?locate=E16-1\u0026mng_no=68","checked":"2026-12-27","buildings":["양분순빌딩","E16-1","창의학습관","기계공학동","자연과학동","KI빌딩","KI Building"],"coordUrl":"https://github.com/hyunggu/hyunggu.github.io/blob/seminars-v2.12.0/seminars/js/app.js"},{"id":"hongneung","school":"KAIST","name":"홍릉","lat":37.594,"lon":127.047,"url":"https://www.business.kaist.ac.kr/html/executive/down/AeG.pdf#page=8","checked":"2026-12-27","buildings":["수펙스 경영관","수펙스경영관"],"coordUrl":"https://github.com/hyunggu/hyunggu.github.io/blob/seminars-v2.12.0/seminars/js/app.js"},{"id":"gist","school":"GIST","name":"광주","lat":35.22847,"lon":126.84262,"url":"https://mse1.gist.ac.kr/prog/bbsArticle/BBSMSTR_000000012431/view.do?nttId=B000000106493Up0dR1c","checked":"2026-12-27","buildings":["대학 A동"],"coordUrl":"https://mapcarta.com/W475431872"},{"id":"korea","school":"고려대학교","name":"서울","lat":37.58802,"lon":127.02998,"url":"https://finseclab.korea.ac.kr/contact","checked":"2026-12-27","buildings":["로봇융합관"],"coordUrl":"https://mapcarta.com/W26253960"},{"id":"hanyang","school":"한양대학교","name":"서울","lat":37.55695,"lon":127.04619,"url":"https://semicon.hanyang.ac.kr/news/notice.php?category=\u0026idx=154\u0026ptype=view","checked":"2026-12-27","buildings":["HIT 6층","한양종합기술연구원"],"coordUrl":"https://mapcarta.com/W187645257"},{"id":"skkuseoul","school":"성균관대학교","name":"서울","lat":37.58705,"lon":126.99315,"url":"https://ics.skku.edu/sscience/location.do","checked":"2026-12-27","buildings":["수선관","인문사회과학캠퍼스"],"coordUrl":"https://mapcarta.com/W75546222"},{"id":"skkusuwon","school":"성균관대학교","name":"수원","lat":37.29402,"lon":126.97467,"url":"https://iris.skku.edu/contact/","checked":"2026-12-27","buildings":["반도체관","자연과학캠퍼스"],"coordUrl":"https://mapcarta.com/W70081328"},{"id":"ewha","school":"이화여자대학교","name":"서울","lat":37.56121,"lon":126.94659,"url":"https://ewha.ac.kr/ewha/intro/campus-map.do?mapNo=002","checked":"2026-12-27","buildings":["약학관 A동","연구협력관","이화캠퍼스복합단지"],"coordUrl":"https://mapcarta.com/W349149573"},{"id":"postech","school":"POSTECH","name":"포항","lat":36.01277,"lon":129.32156,"url":"https://dpsrc.postech.ac.kr/contact/","checked":"2026-12-27","buildings":["제4공학관"],"coordUrl":"https://mapcarta.com/W136188643"}];
function locateCampus(row, campuses) {
  if (!row) return "unknown";
  const norm = v => String(v ?? "").normalize("NFKC").trim();
  const key = v => norm(v).replace(/\s+/g, "");
  if (key(row["참여 방식"]) === "온라인") return "online";

  const school = key(row._school);
  if (!school) return "unknown";

  const name = key(row.캠퍼스);
  const building = key(row.건물);
  const place = norm(row.장소);
  const compact = key(place);
  const local = campuses.filter(c => key(c.school) === school);
  const aliases = new Map();

  for (const c of local) {
    for (const raw of c.buildings || []) {
      const a = key(raw);
      if (!a) continue;
      if (!aliases.has(a)) aliases.set(a, new Set());
      aliases.get(a).add(c);
    }
  }

  let found = !!name;
  let candidates = name ? local.filter(c => key(c.name) === name) : local;

  for (const [a, owners] of aliases) {
    if (building !== a) {
      if (!compact.includes(a) || /^\d{1,3}$/.test(a)) continue;
      const pattern = Array.from(a, ch =>
        ch.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
      ).join("\\s*");
      const word = "\\p{L}\\p{M}\\p{N}_";
      if (!new RegExp(`(?:^|[^${word}-])${pattern}(?![${word}])`, "u").test(place)) continue;
    }
    found = true;
    candidates = candidates.filter(c => owners.has(c));
    if (!candidates.length) return "unknown";
  }

  return found && candidates.length === 1 ? candidates[0].id : "unknown";
}

function setupGeo(render, campuses) {
  const root = document.getElementById("geo");
  const layout = root.querySelector(".geo-layout");
  const svg = layout.querySelector("svg");
  const buttons = layout.querySelector(".geo-buttons");
  const W = 360, H = 460, MAX = 32;
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

  function html(parent, tag, text = "") {
    const el = document.createElement(tag);
    el.textContent = text;
    parent.append(el);
    return el;
  }

  function button(parent, text, action) {
    const b = html(parent, "button", text);
    b.type = "button";
    b.addEventListener("click", action);
    return b;
  }

  function shape(parent, tag, attrs = {}) {
    const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    parent.append(el);
    return el;
  }

  const points = campuses.map(c => ({
    id: c.id,
    label: `${c.school} ${c.name}`,
    x: (c.lon - 124.5) * 50,
    y: (39 - c.lat) * 62
  }));
  const all = { id: "all", label: "전체" };
  const filters = [
    all, ...points,
    { id: "online", label: "온라인" },
    { id: "unknown", label: "위치 미확인" }
  ];
  const byId = new Map(filters.map(f => [f.id, f]));
  const extra = new Map();
  const caption = f => `${f.label} ${f.n}건`;

  let selected = "all", pins = [], expanded = null;
  let zoom = 1, cx = W / 2, cy = H / 2, scale = 1;

  function select(id) {
    if (selected === id) return;
    selected = id;
    refresh();
    render();
  }

  buttons.replaceChildren();
  buttons.setAttribute("role", "group");
  buttons.setAttribute("aria-label", "캠퍼스 필터");
  for (const f of filters) {
    f.n = 0;
    f.btn = button(buttons, "", () => select(f.id));
    f.btn.id = `geo-${f.id}`;
  }

  const controls = html(root, "div");
  layout.before(controls);
  controls.className = "geo-controls";
  controls.setAttribute("role", "group");
  controls.setAttribute("aria-label", "지도 조작");

  const plus = button(controls, "확대", () => view(zoom * 2));
  const minus = button(controls, "축소", () => view(zoom / 2));
  button(controls, "전체 보기", () => view(1, W / 2, H / 2));

  const directions = {
    ArrowLeft: ["왼쪽", -1, 0],
    ArrowRight: ["오른쪽", 1, 0],
    ArrowUp: ["위로", 0, -1],
    ArrowDown: ["아래로", 0, 1]
  };

  function pan(dx, dy) {
    view(zoom, cx + dx * W / (4 * zoom), cy + dy * H / (4 * zoom));
  }

  const moves = Object.values(directions).map(([label, dx, dy]) =>
    button(controls, label, () => pan(dx, dy))
  );

  const panel = html(root, "div");
  layout.after(panel);
  panel.id = "geo-members";
  panel.setAttribute("role", "group");
  panel.setAttribute("aria-label", "겹친 캠퍼스 목록");

  const sources = html(root, "details");
  html(sources, "summary", "캠퍼스 위치 출처");
  const sourceList = html(sources, "ul");

  campuses.forEach((c, i) => {
    const li = html(sourceList, "li");
    let url;
    try { url = new URL(c.url); } catch {}
    if (url?.protocol === "https:") {
      const a = html(li, "a", points[i].label);
      a.href = url.href;
      a.rel = "noopener noreferrer";
      const point = html(li, "a", " 좌표 출처");
      point.href = c.coordUrl;
      point.rel = a.rel;
    } else {
      li.textContent = points[i].label;
    }
    li.append(` 확인일 ${c.checked || "미확인"}`);
  });

  svg.removeAttribute("aria-hidden");
  svg.setAttribute("role", "group");
  svg.setAttribute("tabindex", "0");
  svg.setAttribute("aria-label", "대한민국 대학 행사 지도. 방향키로 이동, 더하기와 빼기로 확대 및 축소");
  const layer = shape(svg, "g", { class: "geo-markers" });

  function refresh() {
    for (const f of filters) {
      for (const b of [f.btn, extra.get(f)]) {
        if (!b) continue;
        b.textContent = caption(f);
        b.setAttribute("aria-pressed", String(selected === f.id));
      }
    }

    for (const { g, circle, text, title, group } of pins) {
      const single = group.length === 1;
      const active = group.some(p => p.id === selected);
      const n = group.reduce((sum, p) => sum + p.n, 0);
      const label = single
        ? caption(group[0])
        : `캠퍼스 ${group.length}곳 ${n}건, ${zoom < MAX ? "지역 확대" : "대학 목록 보기"}`;

      g.setAttribute("aria-label", label);
      title.textContent = label;
      if (single) g.setAttribute("aria-pressed", String(active));
      else if (zoom === MAX) g.setAttribute("aria-expanded", String(expanded === group));

      const fill = active ? "#b43216" : single ? "#075985" : "#58358c";
      circle.setAttribute("style",
        `fill:${fill};stroke:#fff;stroke-width:${2 / scale}px;cursor:pointer`);
      text.setAttribute("style",
        `fill:#fff;font:bold ${Math.min(15, 58 / String(n).length) / scale}px sans-serif;text-anchor:middle;dominant-baseline:central;pointer-events:none;user-select:none`);
      text.textContent = String(n);
    }
  }

  function members(group) {
    expanded = group;
    extra.clear();
    panel.replaceChildren();
    panel.hidden = !group;
    if (!group) return;

    html(panel, "strong", `겹친 캠퍼스 ${group.length}곳`);
    const ul = html(panel, "ul");
    for (const p of group) {
      const b = button(html(ul, "li"), "", () => select(p.id));
      extra.set(p, b);
    }
    refresh();
    extra.get(group[0]).focus();
  }

  function screenScale() {
    const r = svg.getBoundingClientRect();
    const s = Math.min(
      (r.width || svg.clientWidth) / W || Infinity,
      (r.height || svg.clientHeight) / H || Infinity
    );
    return zoom * (Number.isFinite(s) ? s : 1);
  }

  function view(z = zoom, x = cx, y = cy) {
    zoom = clamp(z, 1, MAX);
    const w = W / zoom, h = H / zoom;
    cx = clamp(x, w / 2, W - w / 2);
    cy = clamp(y, h / 2, H - h / 2);
    const left = cx - w / 2, top = cy - h / 2;

    svg.setAttribute("viewBox", `${left} ${top} ${w} ${h}`);
    svg.style.touchAction = zoom === 1 ? "auto" : "pinch-zoom";
    plus.disabled = zoom === MAX;
    minus.disabled = zoom === 1;
    moves.forEach(b => { b.disabled = zoom === 1; });

    scale = screenScale();
    members(null);
    layer.replaceChildren();
    pins = [];

    const pending = new Set(points.filter(p =>
      p.x >= left && p.x <= left + w && p.y >= top && p.y <= top + h
    ));

    for (const p of pending) {
      pending.delete(p);
      const group = [p];

      for (const a of group) {
        for (const b of pending) {
          if (Math.hypot(a.x - b.x, a.y - b.y) * scale < 44) {
            pending.delete(b);
            group.push(b);
          }
        }
      }

      const x = group.reduce((s, p) => s + p.x, 0) / group.length;
      const y = group.reduce((s, p) => s + p.y, 0) / group.length;
      const single = group.length === 1;
      const g = shape(layer, "g", {
        role: "button", tabindex: 0,
        class: single ? "geo-pin" : "geo-cluster"
      });

      if (single) g.id = `pin-${p.id}`;
      else if (zoom === MAX) g.setAttribute("aria-controls", panel.id);

      const title = shape(g, "title");
      const circle = shape(g, "circle", { cx: x, cy: y, r: 21 / scale });
      const text = shape(g, "text", { x, y });
      pins.push({ g, circle, text, title, group });

      function activate() {
        if (single) return select(p.id);
        if (zoom === MAX) return members(group);
        view(zoom * 2, x, y);
        const next = pins.find(m => m.group.includes(p));
        if (zoom === MAX && next?.group.length > 1) members(next.group);
        else (next?.g || svg).focus?.();
      }

      g.addEventListener("click", activate);
      g.addEventListener("keydown", e => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          if (!e.repeat) activate();
        }
      });
    }
    refresh();
  }

  svg.addEventListener("keydown", e => {
    const d = directions[e.key];
    if (d) pan(d[1], d[2]);
    else if (e.key === "+" || e.key === "=") view(zoom * 2);
    else if (e.key === "-") view(zoom / 2);
    else if (e.key === "Home") view(1);
    else return;
    e.preventDefault();
  });

  svg.addEventListener("wheel", e => {
    if (e.ctrlKey || !e.deltaY) return;
    const z = clamp(zoom * (e.deltaY < 0 ? 2 : 0.5), 1, MAX);
    if (z === zoom) return;
    e.preventDefault();
    const r = svg.getBoundingClientRect();
    const k = (1 - zoom / z) / scale;
    view(z, cx + (e.clientX - r.left - r.width / 2) * k,
            cy + (e.clientY - r.top - r.height / 2) * k);
  }, { passive: false });

  let drag = null;
  svg.addEventListener("pointerdown", e => {
    if (zoom === 1 || e.button !== 0 || e.isPrimary === false ||
        e.target.closest('[role="button"]')) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, cx, cy };
    svg.setPointerCapture?.(e.pointerId);
  });

  svg.addEventListener("pointermove", e => {
    if (!drag || drag.id !== e.pointerId) return;
    view(zoom, drag.cx - (e.clientX - drag.x) / scale,
               drag.cy - (e.clientY - drag.y) / scale);
  });

  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
    svg.addEventListener(type, e => {
      if (drag?.id === e.pointerId) drag = null;
    });
  }

  const resize = () => {
    if (screenScale() !== scale) view();
  };
  if (typeof ResizeObserver === "function") new ResizeObserver(resize).observe(svg);
  else window.addEventListener("resize", resize);

  view();

  return {
    accept(row) {
      return selected === "all" || row._mapId === selected;
    },
    show(rows) {
      for (const f of filters) f.n = 0;
      for (const row of rows) {
        all.n++;
        const id = row._mapId;
        (byId.get(id) || byId.get("unknown")).n++;
      }
      refresh();
    },
    reset() {
      select("all");
    }
  };
}

function mountTerms(root, from, to, future, terms, dates, url) {
  const el = (tag, text = '') => {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
  };

  const label = el('label', '서울대학교 학기 ');
  const select = el('select');
  select.style.maxWidth = '100%';
  select.append(el('option', '직접 날짜 선택'));
  terms.forEach(([name]) => select.append(el('option', name)));
  label.append(select);

  const note = el('p', '학기를 선택하면 해당 기간을 모든 대학의 행사에 적용하고 지난 일정도 표시합니다. ');
  const source = el('a', '서울대학교 공식 학사일정');
  source.href = url;
  source.target = '_blank';
  source.rel = 'noopener noreferrer';
  note.append(source);

  const toggle = el('label');
  const check = el('input');
  check.type = 'checkbox';
  toggle.append(check, ' 서울대학교 학사일정 표시');

  const panel = el('section');
  panel.setAttribute('aria-label', '선택 기간의 서울대학교 학사일정');
  const status = el('p');
  status.setAttribute('role', 'status');
  const list = el('ul');
  panel.append(status, list);
  root.append(label, note, toggle, panel);

  const time = iso => {
    const node = el('time', iso);
    node.dateTime = iso;
    return node;
  };

  function render() {
    panel.hidden = !check.checked;
    list.replaceChildren();
    if (panel.hidden) return;

    const a = from.value, b = to.value;
    if (a && b && a > b) {
      status.textContent = '시작일이 종료일보다 늦습니다.';
      return;
    }

    for (const [name, start, end] of dates) {
      if ((a && end < a) || (b && start > b)) continue;
      const item = el('li', name + ' ');
      item.append(time(start));
      if (start !== end) item.append(' ~ ', time(end));
      list.append(item);
    }

    const count = list.childElementCount;
    status.textContent = count
      ? `서울대학교 학사일정 ${count}건`
      : '선택 기간에 해당하는 서울대학교 학사일정이 없습니다.';
  }

  function sync() {
    select.selectedIndex = terms.findIndex(
      ([, start, end]) => start === from.value && end === to.value
    ) + 1;
    render();
  }

  select.addEventListener('change', () => {
    const term = terms[select.selectedIndex - 1];
    from.value = term ? term[1] : '';
    to.value = term ? term[2] : '';
    if (term) future.checked = false;
    from.dispatchEvent(new Event('input', { bubbles: true }));
  });

  check.addEventListener('change', render);
  from.addEventListener('input', sync);
  to.addEventListener('input', sync);
  sync();
  return sync;
}


function setupJoin() {
  const panel = document.getElementById('joinPanel');
  if (!panel || panel.dataset.initialized) return;
  panel.dataset.initialized = 'true';

  const win = panel.ownerDocument.defaultView;
  const $ = name => panel.querySelector('#join' + name);
  const kind = $('Kind'), title = $('Title'), url = $('Url'), note = $('Note');
  const status = $('Status'), manual = $('Manual');
  let revision = 0;

  function reset() {
    revision++;
    status.textContent = '';
    status.classList.remove('error');
    manual.hidden = true;
    manual.value = '';
    const invalid = panel.querySelector('[aria-invalid="true"]');
    if (invalid) {
      invalid.removeAttribute('aria-invalid');
      invalid.removeAttribute('aria-describedby');
    }
  }

  function fail(field, message) {
    status.classList.add('error');
    status.textContent = message;
    if (field) {
      field.setAttribute('aria-invalid', 'true');
      field.setAttribute('aria-describedby', status.id);
      field.focus();
    }
    return null;
  }

  function publicUrl(value) {
    try {
      const u = new win.URL(value);
      const keys = [...u.searchParams.keys(),
        ...new win.URLSearchParams(u.hash.slice(1)).keys()];
      return /^https:\/\/[^/?#\\]/i.test(value) && !/[\s\\]/.test(value)
        && u.protocol === 'https:' && !u.username && !u.password
        && /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(u.hostname)
        && !/\.(localhost|local|internal|lan)$/.test(u.hostname)
        && !keys.some(k => /token|secret|password|api[-_]?key|signature|^auth$|^session(?:id)?$/i.test(k));
    } catch {
      return false;
    }
  }

  function read() {
    reset();
    const data = {
      version: 1,
      kind: kind.value,
      title: title.value.trim(),
      url: url.value.trim(),
      note: note.value.trim()
    };
    if (!data.kind) return fail(kind, '참여 유형을 선택해 주세요.');
    if (!data.title || data.title.length > 100)
      return fail(title, '제목을 1~100자로 입력해 주세요.');
    if (!publicUrl(data.url))
      return fail(url, '인증 정보가 없는 공개 HTTPS 도메인 주소를 입력해 주세요.');
    if (!data.note || data.note.length > 300)
      return fail(note, '설명을 1~300자로 입력해 주세요.');
    return data;
  }

  panel.addEventListener('input', reset);

  $('Download').addEventListener('click', () => {
    const data = read();
    if (!data) return;
    const link = panel.ownerDocument.createElement('a');
    let href;
    try {
      const blob = new win.Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      href = win.URL.createObjectURL(blob);
      link.href = href;
      link.download = 'seminar-report.json';
      panel.append(link);
      link.click();
      status.textContent = 'JSON 다운로드를 시작했습니다. 저장한 파일을 직접 전달해 주세요.';
    } catch {
      fail(null, '파일을 저장할 수 없습니다. 내용 복사를 이용해 주세요.');
    } finally {
      link.remove();
      if (href) win.setTimeout(() => win.URL.revokeObjectURL(href), 1000);
    }
  });

  $('Copy').addEventListener('click', async () => {
    const data = read();
    if (!data) return;
    const current = revision;
    const text = `참여 유형: ${data.kind}\n제목: ${data.title}\n공식 URL: ${data.url}\n설명: ${data.note}`;
    try {
      await win.navigator.clipboard.writeText(text);
      if (current === revision)
        status.textContent = '내용을 복사했습니다. 복사한 내용을 직접 전달해 주세요.';
    } catch {
      if (current !== revision) return;
      fail(null, '자동 복사를 사용할 수 없습니다. 아래 내용을 직접 복사해 전달해 주세요.');
      manual.value = text;
      manual.hidden = false;
      manual.focus();
      manual.select();
    }
  });
}


// end setupJoin
function setupHub(rows, openEvent) {
  const byId = id => document.getElementById(id);
  const toggle = byId("hubToggle");
  const links = byId("hubLinks");
  const bar = document.querySelector(".bar");

  function setMenu(open) {
    toggle?.setAttribute("aria-expanded", `${open}`);
    links?.classList.toggle("is-open", open);
  }

  setMenu(false);
  toggle?.addEventListener("click", e => {
    e.preventDefault();
    setMenu(!links?.classList.contains("is-open"));
  });

  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && links?.classList.contains("is-open")) {
      setMenu(false);
      toggle?.focus({ preventScroll: true });
    }
  });

  function scrollToTarget(el) {
    const offset = el === bar || (bar && window.getComputedStyle(bar).position === "static") ? 0 :
      (bar?.getBoundingClientRect().height || bar?.offsetHeight || 0);
    const top = el ? window.scrollY + el.getBoundingClientRect().top - offset : 0;
    window.scrollTo({ top: window.Math.max(0, top), behavior: "auto" });
  }

  function navigate(id) {
    setMenu(false);
    if (id === "home") return scrollToTarget(null);

    const target = byId(id);
    if (!target) return;

    if (id.startsWith("tab-")) {
      target.click();
      target.focus({ preventScroll: true });
      return scrollToTarget(bar || target);
    }

    const panel = target.closest("details") || target.querySelector("details");
    for (let d = panel; d; d = d.parentElement?.closest("details")) {
      d.open = true;
    }

    const focus = (id === "research" && byId("researchQ")) ||
      panel?.querySelector("summary") || target;

    if (focus.tabIndex < 0 && !focus.hasAttribute("tabindex")) {
      focus.tabIndex = -1;
    }
    focus.focus({ preventScroll: true });
    scrollToTarget(panel || target);
  }

  document.querySelectorAll(
    "#hubNav button[data-go], #hubHero button[data-go], #hubUpcoming button[data-go]"
  ).forEach(button => {
    button.addEventListener("click", e => {
      e.preventDefault();
      navigate(button.dataset.go);
    });
  });

  renderHubCards(rows, openEvent);
}

function renderHubCards(rows, openEvent) {
  const byId = id => document.getElementById(id);
  const events = rows.map(row => {
    const raw = row.일시;
    // Interpret timezone-free Korean seminar timestamps as Seoul time.
    const value = typeof raw === "string"
      ? raw.trim().replace(/^(\d{4}-\d\d-\d\d)[ T]([\d:.]+)$/, "$1T$2+09:00")
      : raw;
    return { row, date: new window.Date(value ?? "") };
  }).filter(({ date }) => !window.isNaN(date.getTime()))
    .sort((a, b) => a.date - b.date)
    .slice(0, 3);

  const upcoming = byId("hubUpcoming");
  const cards = byId("hubCards");
  if (upcoming) upcoming.hidden = events.length === 0;
  cards?.replaceChildren();
  if (!cards || !events.length) return;

  const format = new window.Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    month: "long", day: "numeric",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23"
  });

  for (const { row, date } of events) {
    const card = document.createElement("button");
    const time = document.createElement("time");
    const title = document.createElement("strong");
    const meta = document.createElement("span");

    card.type = "button";
    card.className = "hubCard";
    time.dateTime = date.toISOString();
    time.textContent = format.format(date);
    title.textContent = row["세미나 제목"] ?? "";
    meta.textContent = [row._school, row.장소].filter(s => s).join(" / ");

    card.append(time, title, meta);
    card.addEventListener("click", () => openEvent(row));
    cards.append(card);
  }
}

// end setupHub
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
  r._mapId=locateCampus(r,CAMPUS_CATALOG);
  const mapCampus=CAMPUS_CATALOG.find(c=>c.id===r._mapId);
  if(mapCampus) r._campus=mapCampus.name;
  r._region=regionOf(mapCampus ? {...r,캠퍼스:mapCampus.name} : r);
  const flags = SOURCE_FLAGS[r.id] || {};
  r._boards = flags.boards || [];
  r._uncertain = flags.date === r["일시"] && r["확인 결과"] !== "확인 성공" &&
    (flags.undated ? "행사일 미확인" : flags.conflict ? "일시 대조 필요" : "");
  r._day = r["일시"].slice(0, 10);
  r._time = r["일시"].slice(11).trim();
  const evidence=PROFESSOR_EVIDENCE[r.id];
  r._professor=r["확인 결과"]==="확인 성공" && evidence?.checked===r["마지막 확인"]
    ? verifiedProfessor(evidence,urlsOf(r),r["일시"]) : "미확인";
  const professorName=r._professor==="미확인" ? "" : r._professor;
  const summary=checkedMaterial(r)?.summary || "";
  r._searchBody=[r["소개"],summary,r["연사"],r["장소"],r["주관기관"],r["주관 학과"],r["주관 단과대학"],professorName].join(" ");
  r._hay = [universityTerms(r),professorName,summary, r["세미나 제목"], ...r._tags, r._kind, r["주제"], r["주제"] === "HCI" ? "인간컴퓨터상호작용 인간컴퓨터 상호작용 인간 컴퓨터상호작용 인간 컴퓨터 상호작용 인간-컴퓨터 상호작용 인간-컴퓨터상호작용 인간-컴퓨터-상호작용 human computer interaction human-computer interaction human-computer-interaction humancomputerinteraction" : "", r.AI ? "AI 인공지능" : "", r["연사"], r["장소"], r["주관기관"], r["건물"], r["호실"], r["캠퍼스"], r["진행 언어"], r["소개"], r["주관 학과"], r["주관 단과대학"], r["게시된 게시판"]].join(" ").normalize("NFC").toLowerCase();
});
const bookmarks = window.makeSaved(DATA.map(r=>({
  id:r.id,title:eventTitle(r),start:r._uncertain?'':r['일시'],
  end:r['종료 일시'],cancelled:r['행사 상태']==='공식 취소'
})), $('saved-list'), id=>showEvent(DATA.find(r=>r.id===id)));
initTags($("tag"),DATA);
const tagPicker=makeTagPicker($("tag"),$("tag-picker"),()=>{render();save();});
activeSchools=schoolOptions(SCHOOLS).filter(s=>DATA.some(r=>r._school===s));
fill($("school"),"_school");
const extraFields = {professor:"_professor",region:"_region",kind:"_kind",format:"_format",campus:"_campus",language:"_language",organizer:"_host"};
for (const [id,key] of Object.entries(extraFields)) fill($(id),key);
DATA.sort((a, b) => a["일시"].localeCompare(b["일시"]));
const dated = DATA.filter(r => !r._uncertain);
const FIRST = dated[0]?._day || TODAY, LAST = dated.at(-1)?._day || TODAY;
const multiYear = FIRST.slice(0, 4) !== LAST.slice(0, 4);
const monthName = day => day.slice(0, 4) + "년 " + Number(day.slice(5, 7)) + "월";
const period = FIRST.slice(0, 7) === LAST.slice(0, 7) ? monthName(FIRST) :
  monthName(FIRST) + " ~ " + (multiYear ? monthName(LAST) : Number(LAST.slice(5, 7)) + "월");
$("page-title").textContent = document.title = "전국 대학 세미나 " + period;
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
const SOURCE_ISSUES = {
  "https://www.snu.ac.kr/snunow/events?md=v&bbsidx=178823": {
    "kind": "404",
    "day": "2026-12-27"
  },
  "https://aerospace.snu.ac.kr/board/seminars?bm=v&bbsidx=31582&page=1": {
    "kind": "404",
    "day": "2026-12-27"
  },
  "https://stat.snu.ac.kr/33112/": {
    "kind": "404",
    "day": "2026-12-27"
  },
  "https://psych.snu.ac.kr/bbs/bbs63/33.html": {
    "kind": "404",
    "day": "2026-12-27"
  }
};
function sourceAnchor(url, label, issue, esc) {
  const text = esc(String(label));
  if (issue) {
    return `<span>${text} ${esc(String(issue.day))} 검사 결과(${esc(String(issue.kind))}) 해당 주소를 확인하기 어렵습니다. 행사 취소를 뜻하지 않습니다.</span>`;
  }
  let link;
  try {
    link = new URL(url);
  } catch {
    return `<span>${text}</span>`;
  }
  if (link.protocol !== "https:") return `<span>${text}</span>`;
  return `<a href="${esc(link.href)}" target="_blank" rel="noopener noreferrer" class="source-link">${text} ↗</a>`;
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
function checkedMaterial(r){
  const m=typeof MATERIALS==="undefined" ? null : MATERIALS[r.id];
  if(!m || !urlsOf(r).includes(m.source) || r["확인 결과"]!=="확인 성공" ||
      m.checked!==r["마지막 확인"] || r["행사 상태"]==="공식 취소") return "";
  return m;
}
function materialHTML(r){
  const m=checkedMaterial(r);
  if(!m) return "";
  return '<div class="material"><b>AI 요약</b> '+esc(m.summary)+
    resourceLinks(r,m)+"</div>";
}
function detailHTML(r) {
  const urls = urlsOf(r);
  const info = Attendance.guide(r);
  info.note = Attendance.inviteOnly(r) ? '초청받은 분만 참여할 수 있습니다.' : decisionNote(r,info);
  const sources = urls.map((u,i)=>sourceAnchor(u,sourceName(r,i)+(urls.length>1 ? " "+(i+1) : ""),SOURCE_ISSUES[u],esc)).join(" ");
  const route = buildingRoute(r,BUILDING_POINTS,r["확인 결과"]==="확인 성공" && !r._uncertain &&
    !Attendance.isPast(r, Attendance.clock()));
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
    ${Attendance.abstractLink(r,esc)}
    <div class="participation">
      <section><h3>참가와 신청</h3><dl>${detailRows(info.apply)}</dl></section>
      <section><h3>장소와 진행</h3><dl>${detailRows(info.venue)}</dl></section>
    </div>
    ${route ? '<div class="building-guide">'+route+'</div>' : ""}
    ${campusMap ? '<div class="map-guide">'+campusMap+'</div>' : ""}
    ${info.note ? '<p class="advice">'+esc(info.note)+'</p>' : ""}
    ${buttons ? '<div class="actions">'+buttons+'</div>' : ""}
    ${access}
    ${bookmarks.button(r.id)}<h3>행사 정보와 출처</h3>
    <dl>
    <dt>출처</dt><dd>${sources || "링크 없음"}</dd>
    <dt>대학</dt><dd>${esc(r._school)}</dd><dt>지역</dt><dd>${esc(r._region)}</dd>
    <dt>대표 분야</dt><dd>${esc(r["주제"])}</dd>
    <dt>관심 태그</dt><dd>${esc((r._tags||[]).join(', ')||'명시적 태그 없음')}</dd><dt>행사 유형</dt><dd>${esc(r._kind||'유형 미확인')}</dd>
    <dt>담당교수</dt><dd>${esc(r._professor)}</dd>
    ${r["소개"] ? detailRows([["소개",r["소개"]]]) : ""}
    ${r["주관기관"] ? detailRows([["주관기관",r["주관기관"]]]) : ""}
    <dt>소속</dt><dd>${esc(org)}</dd>
    <dt>판단 근거</dt><dd>${esc(r["판단 근거"]) || "없음"}</dd>
    <dt>게시판</dt><dd>${esc(r["게시된 게시판"])}</dd>
    <dt>마지막 확인</dt><dd>${r["마지막 확인"] ? esc(r["마지막 확인"]) + " (한국 시간)" : "확인 기록 없음"}</dd>
  </dl>${shareHTML(r)}${Attendance.series(r, DATA, esc)}${extraHTML(r)}</div>`;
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

mountRecordings($("recordings"), dated, [], showEvent);
const radius=mountRadius($("radiusFilter"), CAMPUS_CATALOG, render);
const research = setupResearch(render, showEvent, dated);
const geo = setupGeo(render,CAMPUS_CATALOG);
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

  const scope=({"제목만":"title","본문만":"body","제목과 본문":"both"})[val("scope")];
  function matchesScope(r) {
    if(!tests.length) return true;
    const text=scope ? searchContent(scope,r["세미나 제목"],r._searchBody,r._hay) : r._hay;
    return tests.every(test=>test(text));
  }
  function common(r) {
    if (!!r._uncertain !== uncertain) return false;
    if (!uncertain) {
      if (from && r._day < from || to && r._day > to) return false;
      if ((after || before) && !r._time) return false;
      if (after && r._time < after || before && r._time > before) return false;
      if (future && Attendance.isPast(r, now)) return false;
    }
    return radius.accept(r) && research.accept(r) && (skipGeo || geo.accept(r)) && matchesScope(r);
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
      if (field==="_tags" ? tagPicker.isMismatch(r[field]) : differs(r[field],value)) {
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

function rangeIssues(get) {
  const fields = ['from', 'to', 'after', 'before', 'finish'].map(id => get(id));
  const [from, to, after, before, finish] = fields;
  const issues = [], bad = new Set();

  for (const [a, b, message] of [
    [from, to, '종료일을 시작일과 같은 날이나 그 이후로 선택해 주세요.'],
    [after, before, '가장 늦은 시작 시간을 가장 이른 시작 시간과 같거나 그보다 늦게 설정해 주세요.'],
    [after, finish, '종료 시간을 같은 날의 가장 이른 시작 시간보다 늦게 설정해 주세요.']
  ]) {
    if (a.value && b.value && (b === finish ? a.value >= b.value : a.value > b.value)) {
      bad.add(a).add(b);
      issues.push(message);
    }
  }

  for (const field of fields) {
    const refs = new Set((field.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean));
    if (bad.has(field)) {
      field.setAttribute('aria-invalid', 'true');
      refs.add('filter-note');
    } else {
      field.removeAttribute('aria-invalid');
      refs.delete('filter-note');
    }
    if (refs.size) field.setAttribute('aria-describedby', [...refs].join(' '));
    else field.removeAttribute('aria-describedby');
  }
  return issues;
}

function recoverList(get, issues) {
  if (!issues.length && !get('q').value.trim()) return;
  const out = get('out'), doc = out.ownerDocument;
  const btn = doc.createElement('button');
  btn.type = 'button';
  btn.className = 'btn';

  if (issues.length) {
    const box = doc.createElement('div');
    box.className = 'empty';
    box.textContent = issues.join(' ') + ' ';
    btn.textContent = '조건 수정하기';
    btn.addEventListener('click', () => {
      if (get('advanced').hidden) get('more-filters').click();
      ['from', 'to', 'after', 'before', 'finish']
        .map(id => get(id))
        .find(field => field.getAttribute('aria-invalid') === 'true')?.focus();
    });
    box.append(btn);
    out.replaceChildren(box);
    get('count').textContent = '검색 조건 확인';
  } else {
    const q = get('q');
    btn.textContent = '검색어만 지우기';
    btn.addEventListener('click', () => {
      q.value = '';
      q.dispatchEvent(new q.ownerDocument.defaultView.Event('input', { bubbles: true }));
      q.focus();
    });
    out.querySelector('.empty').append(btn);
  }
}

function refreshFacets() {
  const f = seminarFilters();
  const { facets, from, to, after, before, finish } = f;
  const names = { language: "언어", format: "진행 방식", aud: "참석 대상", reg: "등록" };
  const issues = rangeIssues($);
  const messages = [];
  let unknownFinish = 0;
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
    if(id==="tag") tagPicker.sync(counts);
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
    note.textContent = (issues.length ? issues : messages).join(" ");
    note.hidden = !note.textContent;
  }
  return issues;
}

function showPages(root, rows, append) {
  const doc = root.ownerDocument, win = doc.defaultView;
  const size = 60, total = Math.ceil(rows.length / size);
  const saved = new WeakMap();
  const controllers = showPages.controllers ??= new WeakMap();
  controllers.get(root)?.abort();
  const controller = new win.AbortController();
  controllers.set(root, controller);
  const options = { capture: true, signal: controller.signal };

  function focus(summary, preventScroll = false) {
    if (!summary) return;
    if (!summary.hasAttribute('tabindex')) summary.tabIndex = 0;
    summary.focus({ preventScroll });
  }

  root.addEventListener('click', e => {
    const summary = e.target.closest('details.item > summary');
    if (!summary || !root.contains(summary)) return;
    const item = summary.parentElement;
    if (!item.open) {
      saved.set(item, { summary, x: win.scrollX, y: win.scrollY });
    }
  }, options);

  root.addEventListener('toggle', e => {
    const item = e.target, pos = saved.get(item);
    if (!pos || item.open) return;
    saved.delete(item);
    focus(pos.summary, true);
    if (win.scrollX !== pos.x || win.scrollY !== pos.y) {
      win.scrollTo(pos.x, pos.y);
    }
  }, options);

  const nav = doc.createElement('nav');
  nav.setAttribute('aria-label', '세미나 목록 페이지 탐색');
  nav.style.cssText = 'display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:.5rem;width:100%;margin-top:.75rem;grid-column:1/-1';

  function render(page, add = false) {
    if (add) {
      nav.remove();
      root.querySelector('#more-results')?.remove();
    } else {
      root.replaceChildren();
    }

    append(rows, (page - 1) * size);

    const more = root.querySelector('#more-results');
    if (more) {
      more.type = 'button';
      more.classList.add('btn');
      more.onclick = () => render(page + 1, true);
    }

    if (total < 2) return;
    nav.replaceChildren();

    function button(n, label) {
      const btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'btn';
      btn.textContent = label || String(n);
      btn.setAttribute('aria-label', label ? `${label} 페이지` : `${n}페이지`);
      btn.disabled = n < 1 || n > total || n === page;
      if (n === page) btn.setAttribute('aria-current', 'page');
      btn.onclick = () => {
        render(n);
        focus(root.querySelector('details.item > summary'));
      };
      nav.append(btn);
    }

    function gap() {
      const span = doc.createElement('span');
      span.textContent = '…';
      span.setAttribute('aria-hidden', 'true');
      nav.append(span);
    }

    const start = Math.max(2, Math.min(page - 2, total - 5));
    const end = Math.min(total - 1, start + 4);

    button(page - 1, '이전');
    button(1);
    if (start > 2) gap();
    for (let n = start; n <= end; n++) button(n);
    if (end < total - 1) gap();
    button(total);
    button(page + 1, '다음');
    root.append(nav);
  }

  render(1);
}

function renderList(issues) {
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
    recoverList($, issues);
    return;
  }
  $("out").replaceChildren();
  showPages($("out"),rows,appendList);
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
  if (dated.some(r => r["일시"] >= lastChecked && r["일시"] < now)) {
    renderHubCards(upcomingRows(now), showEvent);
  }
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
const FLABEL = {professor:"담당교수",scope:"검색 범위",region:"지역",school:"대학",format:"참여 방식",campus:"캠퍼스",language:"진행 언어",organizer:"주관기관", q:"검색",college:"단과대학",department:"학과",subject:"대표 분야",tag:"관심 태그",kind:"행사 유형",reg:"사전등록",aud:"참석 대상",from:"시작일",to:"종료일",after:"시작 시각부터",before:"시작 시각까지",finish:"당일 종료 시각까지" };
function clearAll(defaults) {
  tagPicker.reset();
  research.reset(); radius.reset(); geo.reset();
  for(const id of Object.keys(FLABEL)) $(id).value="";
  $("future").checked=defaults;
  selTopic=selWeek=null;
}
function weekStart(){return addDays(todayKST(), -dow(todayKST()));}
function thisWeek(){return $("from").value===weekStart() && $("to").value===addDays(weekStart(),6);}
const syncTerms=mountTerms($("term-list"),$("from"),$("to"),$("future"),[["2026학년도 2학기 전체", "2026-09-01", "2027-02-28"], ["2026학년도 2학기 정규 수업", "2026-09-01", "2026-12-14"], ["2026학년도 동계 계절수업", "2026-12-22", "2027-01-25"]],
[["개강부터 종강까지", "2026-09-01", "2026-12-14"], ["보강", "2026-12-15", "2026-12-21"], ["동계휴가", "2026-12-22", "2027-02-28"], ["동계 계절수업", "2026-12-22", "2027-01-25"], ["성적제출 마감", "2027-01-02", "2027-01-02"], ["계절수업 취소 마감", "2027-01-07", "2027-01-07"], ["2027학년도 1학기 수강신청", "2027-01-26", "2027-02-02"], ["계절수업 성적제출 마감", "2027-01-28", "2027-01-28"], ["2027학년도 1학기 재학생 등록", "2027-02-19", "2027-02-25"], ["전기 학위수여식", "2027-02-24", "2027-02-24"], ["2027학년도 1학기 입학식", "2027-02-25", "2027-02-25"]],"https://www.snu.ac.kr/academics/resources/calendar?year=2026");
function syncFilters(){
  syncTerms();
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
  const scope=$("scope").value;
  $("q").placeholder=scope ? scope+" 검색" : "제목, 주제, 연사, 장소, 주관기관 검색";
  $("q").setAttribute("aria-label","세미나 "+(scope || "통합")+" 검색");
  const on = [];
  Object.keys(FLABEL).forEach(k => { const v = $(k).value.trim(); $(k).classList.toggle("on", !!v); if (k==="tag") {for(const t of tagPicker.values()) on.push([k,t]);} else if (v) on.push([k, v]); });
  if ($("future").checked) on.push(["future","지난 일정 숨기기"]);
  if (selTopic && view==="topics") on.push(["selection",selTopic]);
  const box = $("active");
  box.hidden = !on.length;
  box.innerHTML = on.length ? `<b>필터 적용 중</b>` + on.map(([k, v]) => `<button type="button" class="fchip" data-fk="${k}"${k==="tag"?` data-tag-name="${esc(v)}"`:""} aria-label="${FLABEL[k] || "선택"} 필터 해제: ${esc(v)}">${FLABEL[k] || "선택"}: ${esc(v)} <span aria-hidden="true">✕</span></button>`).join("") + `<button type="button" class="fclear" data-fall>모두 해제</button>` : "";
}
function render() { const issues = refreshFacets(); geo.show(filtered(true,false,true)); research.show(filtered()); syncFilters(); markFilters(); view === "list" ? renderList(issues) : view === "calendar" ? renderCal() : renderTopics(); }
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
  tagPicker.restore(Array.isArray(saved.tags)?saved.tags:[saved.tag]);
  if(saved.future!=null) $("future").checked=saved.future;
  if(saved.mode==="week") mode="week";
  if($("from").value) cursor=$("from").value;
  initialSeminarView=saved.view;
} catch {}
function save(){
  try {
    const fields=Object.fromEntries(keys.map(k=>[k,$(k).value]));
    fields.tags=tagPicker.values();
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
  else if(key==="tag") tagPicker.remove(e.target.closest("[data-fk]").dataset.tagName);
  else if(keys.includes(key)) $(key).value="";
  else if(e.target.closest("[data-fall]")) clearAll(false);
  else return;
  render();save();
});
buildUniversityHub(SCHOOLS.map(s=>({...s,count:DATA.filter(r=>r._school===s.name).length})));
window.addEventListener("university-select",({detail})=>{
 if(!activeSchools.includes(detail)) return;
 clearAll(true);
 $("school").value=detail;
 $("future").checked=false;
 $("uniHub").open=false;
 setView("list",true);
 render();save();$("school").focus();
});
$("reset").onclick=()=>{clearAll(true);cursor=TODAY>LAST?LAST:TODAY<FIRST?FIRST:TODAY;render();save()};
let resizeT; window.addEventListener("resize", () => { clearTimeout(resizeT); resizeT = setTimeout(() => { if (view === "calendar" && mode === "month") renderCal(); }, 150); });
setupJoin();
function upcomingRows(now) { return dated.filter(r=>r["일시"]>=now && r["행사 상태"]!=="공식 취소" && !["접속 실패","공지 삭제"].includes(r["확인 결과"])); }
setupHub(upcomingRows(Attendance.clock()),showEvent);
setView(location.hash ? location.hash.slice(1) : (initialSeminarView || "list"), false);
initEventLinks();
}
