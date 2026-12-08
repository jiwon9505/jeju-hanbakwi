// 웹(web/src)의 문구 · 자료 · 그림을 앱(app/assets)으로 옮기는 도구.
//
// 왜 필요한가: 꼬마 탐험대의 네 언어 문구와 직접 그린 그림은 웹에 먼저 만들어졌습니다.
// 앱에서 다시 손으로 옮겨 적으면 둘이 금방 달라지므로, 웹을 '원본'으로 두고 이 도구로 복사합니다.
// 웹의 문구나 그림을 고쳤다면 이 도구를 다시 돌리고, 바뀐 app/assets 를 함께 커밋하세요.
//
// 실행 (저장소 맨 위 폴더에서, web 에 npm ci 를 한 뒤):
//   node app/tool/export_web_content.mjs
//
// 만드는 것
//   app/assets/explorer/content.json   네 언어 문구, 해안 명소, 바다 낱말, 크루, 가까운 갈 곳 …
//   app/assets/explorer/art/*.svg      크루 · 바당이 · 쓰레기 줍기 · 물질 도구 · 해녀 영상 장면 · 플로깅 되살림 · 허니팁(꿀단지 · 음식) 그림
//   app/assets/coast/*.svg             해안 명소 그림(서버가 /coast/C001.svg 처럼 알려 주는 파일)
//   app/assets/nav/*.svg               메뉴 · 하단 탭 그림(웹 public/nav)
//   app/assets/real_coast/*.jpg        해안 명소 AI 실사화 이미지(웹 public/real/coast, 있을 때만)
//   app/assets/voice/**/*.mp3          바당이 · 크루 · 해녀 이모 녹음 목소리(웹 public/voice)
//   app/assets/haenyeo_video/*.mp4     해녀 삼춘 이야기 AI 실사 영상(웹 public/haenyeo-video)
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const WEB = join(ROOT, "web");
const SRC = join(WEB, "src");
const OUT = join(ROOT, "app", "assets");
// 옮겨 적은 JS 는 web/node_modules 아래에 두어야 react 를 찾을 수 있습니다.
const BUILD = join(WEB, "node_modules", ".cache", "app-export");

const require = createRequire(join(WEB, "package.json"));
const ts = require("typescript");

// ---------- 1) web/src 의 .ts · .tsx 를 그대로 실행할 수 있는 .mjs 로 옮겨 적기 ----------
function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : /\.tsx?$/.test(e.name) && !/\.test\./.test(e.name) ? [join(dir, e.name)] : [],
  );
}

rmSync(BUILD, { recursive: true, force: true });
for (const file of [...walk(join(SRC, "lib")), ...walk(join(SRC, "components", "explorer"))]) {
  const out = join(BUILD, relative(SRC, file)).replace(/\.tsx?$/, ".mjs");
  const { outputText } = ts.transpileModule(readFileSync(file, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
  });
  // "@/lib/x" · "./X" 처럼 확장자 없는 주소를 옮겨 적은 파일 주소로 바꿉니다.
  const fixed = outputText.replace(/from "(@\/|\.{1,2}\/)([^"]+)"/g, (_, head, rest) => {
    const target = head === "@/" ? join(BUILD, rest) : join(dirname(out), head + rest);
    let rel = relative(dirname(out), target).replaceAll("\\", "/");
    if (!rel.startsWith(".")) rel = "./" + rel;
    return `from "${rel}.mjs"`;
  });
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, fixed);
}

const load = (p) => import(pathToFileURL(join(BUILD, p)).href);
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");

// ---------- 2) 문구 · 자료 → content.json ----------
const data = await load("lib/explorer-data.mjs");
const i18n = await load("lib/explorer-i18n.mjs");
const nearby = await load("lib/explorer-nearby.mjs");
const seaNames = await load("lib/sea-names.mjs");
const planner = await load("lib/planner-i18n.mjs");

const content = {
  _note: "web/src/lib 에서 app/tool/export_web_content.mjs 로 만든 파일입니다. 직접 고치지 말고 웹을 고친 뒤 다시 만드세요.",
  langOptions: i18n.LANG_OPTIONS,
  ui: i18n.UI_TEXT,
  regionOrder: data.REGION_ORDER,
  regionText: i18n.REGION_TEXT,
  kindText: i18n.KIND_TEXT,
  spots: data.SPOTS,
  words: data.WORDS,
  missionName: data.MISSION_NAME,
  haenyeoTools: data.HAENYEO_TOOLS,
  crewOrder: data.CREW_ORDER,
  crewSpeech: data.CREW_SPEECH,
  crewText: i18n.CREW_TEXT,
  badangVoice: data.BADANG_VOICE,
  wordVoice: data.WORD_VOICE,
  officialLinks: data.OFFICIAL_LINKS,
  ploggingLinks: data.PLOGGING_LINKS,
  contacts: data.CONTACTS,
  haenyeoImoLine: data.HAENYEO_IMO_LINE,
  haenyeoImoVoice: data.HAENYEO_IMO_VOICE,
  aiCoastPhotos: data.AI_COAST_PHOTOS,
  // 바당이 플래너 문구(웹 planner-i18n.ts)와 플래너 끝의 공식 링크(웹 REF_LINKS)
  planText: planner.PLAN_TEXT,
  refLinks: data.REF_LINKS,
  // 해녀 삼춘 AI 실사 영상: 웹 주소(/haenyeo-video/x.mp4) → 앱 안 파일(아래 8번에서 복사)
  realStoryVideos: Object.fromEntries(Object.entries(data.REAL_STORY_VIDEOS).map(([id, src]) => [id, `assets/haenyeo_video/${src.split("/").pop()}`])),
  kidPlaces: nearby.KID_PLACES,
  nearby: nearby.NEARBY,
  kidKindText: nearby.KID_KIND_TEXT,
  animalText: nearby.ANIMAL_TEXT,
  taxonText: i18n.TAXON_TEXT,
  seasonText: i18n.SEASON_TEXT,
  storyCaptions: i18n.STORY_CAPTIONS,
  beachItemText: i18n.BEACH_ITEM_TEXT,
  // 바닷속 친구 이름: 서버는 한국어 이름만 주므로 웹의 번역 표를 네 언어 글로 옮깁니다.
  seaNameText: Object.fromEntries(Object.entries(seaNames.SEA_NAMES).map(([ko, [en, ja, zh]]) => [ko, { ko, en, ja, zh }])),
  // 바당이의 허니팁(웹 KidFoodTip): 음식 갈래 · 메뉴 · 아이와 가기 좋은 식당 · 어린이 혜택
  food: {
    kinds: data.FOOD_KINDS,
    kindText: i18n.FOOD_KIND_TEXT,
    names: data.SEA_FOOD_NAMES,
    foods: data.SEA_FOODS,
    places: data.KID_FOOD_PLACES,
    benefitGroups: data.BENEFIT_GROUPS,
    benefits: data.KID_BENEFIT_PLACES,
  },
};
mkdirSync(join(OUT, "explorer", "art"), { recursive: true });
writeFileSync(join(OUT, "explorer", "content.json"), JSON.stringify(content, null, 1) + "\n");

// ---------- 3) 그림 → art/*.svg ----------
// 웹 그림은 색을 CSS 변수(var(--color-kid-orange))로 씁니다. 앱의 SVG 그리기는 CSS 를 모르므로 실제 색으로 바꿉니다.
const css = readFileSync(join(SRC, "app", "globals.css"), "utf8");
const COLORS = Object.fromEntries([...css.matchAll(/--(color-kid-[\w-]+):\s*(#[0-9a-fA-F]{3,8})/g)].map((m) => [m[1], m[2]]));

function toSvg(element) {
  let html = renderToStaticMarkup(element);
  const start = html.indexOf("<svg");
  const end = html.lastIndexOf("</svg>");
  html = html.slice(start, end + 6);
  html = html.replace(/var\(--(color-kid-[\w-]+)\)/g, (m, name) => COLORS[name] ?? m);
  html = html.replace(/var\(--font-[\w-]+\)/g, "sans-serif");
  // 움직임(class) · 꾸밈 속성은 앱에서 쓰지 않으므로 지웁니다.
  html = html.replace(/ (class|style|aria-hidden|role|aria-label|lang)="[^"]*"/g, "");
  if (!html.includes("xmlns=")) html = html.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
  return html + "\n";
}

const art = {};
const h = React.createElement;
const { CrewCharacter } = await load("components/explorer/Characters.mjs");
for (const id of data.CREW_ORDER) art[`crew_${id}`] = h(CrewCharacter, { id });
const { IntroBoat } = await load("components/explorer/IntroBoat.mjs");
const { IntroKid } = await load("components/explorer/IntroKid.mjs");
art.intro_boat = h(IntroBoat);
// 출항 화면 전환에서 바다 위를 달릴 배(물결 띠 · 테왁 없이 배 + 바당이만)
art.intro_boat_bare = h(IntroBoat, { bare: true });
art.intro_kid = h(IntroKid);
art.intro_kid_heart = h(IntroKid, { pose: "heart" }); // 마무리 인사: 손하트
// 해녀 이모(지킬 것 구역): 웹 Manners.tsx 의 HaenyeoImo 와 같은 그림 — 테왁 옆에서 손 흔드는 삼춘
const { Samchun, Tewak } = await load("components/explorer/haenyeo/Samchun.mjs");
art.haenyeo_imo = h(
  "svg",
  { viewBox: "-62 -54 104 106", xmlns: "http://www.w3.org/2000/svg" },
  h("ellipse", { cx: -8, cy: 46, rx: 44, ry: 5, fill: "var(--color-kid-ink)", opacity: 0.12 }),
  h(Tewak, { x: -38, y: 8, s: 0.8 }),
  h(Samchun, { x: 10, y: 44, wave: true }),
);
const { BeachItemArt } = await load("components/explorer/BeachItems.mjs");
for (const kind of Object.keys(i18n.BEACH_ITEM_TEXT)) art[`beach_${kind}`] = h(BeachItemArt, { kind });
const { ToolSticker } = await load("components/explorer/HaenyeoToolStickers.mjs");
for (const id of Object.keys(data.HAENYEO_TOOLS)) art[`tool_${id}`] = h(ToolSticker, { id, lang: "ko" });
const { LookOnlyIcon } = await load("components/explorer/LookOnlyIcon.mjs");
art.look_only = h(LookOnlyIcon);
const { WalkingCrab } = await load("components/explorer/WalkingCrab.mjs");
art.crab = h(WalkingCrab);
const { SeaViewPicture } = await load("components/explorer/SeaViewPicture.mjs");
for (const view of ["benthos", "fish", "seaweed"]) art[`sea_${view}`] = h(SeaViewPicture, { view, lang: "ko" });
// 바당이의 허니팁: 꿀단지 스티커 · 윙크하는 바당이 · 메뉴 옆 음식 그림
const { HoneyPot } = await load("components/explorer/HoneyPot.mjs");
const { BadangWink } = await load("components/explorer/BadangWink.mjs");
const { SeafoodPic } = await load("components/explorer/SeafoodPic.mjs");
art.honey_pot = h(HoneyPot);
art.badang_wink = h(BadangWink);
for (const pic of new Set(data.SEA_FOODS.map((f) => f.pic))) art[`food_${pic}`] = h(SeafoodPic, { pic });

// 해녀 삼춘 그림 영상: 컷마다 한 장씩 (컷 수 = 자막 줄 수)
const SCENE_FILES = { bulteok: "BulteokScene", tewak: "TewakScene", gujaengi: "GujaengiScene", muljil: "MuljilScene" };
for (const [id, file] of Object.entries(SCENE_FILES)) {
  const Scene = (await load(`components/explorer/haenyeo/${file}.mjs`))[file];
  i18n.STORY_CAPTIONS[id].ko.forEach((_, shot) => {
    art[`story_${id}_${shot}`] = h("svg", { viewBox: "0 0 320 180", xmlns: "http://www.w3.org/2000/svg" }, h(Scene, { shot }));
  });
}

for (const [name, element] of Object.entries(art)) writeFileSync(join(OUT, "explorer", "art", `${name}.svg`), toSvg(element));

// 어린이 플로깅 칸 뒤 '바다 쓰레기 되살림' 그림 다섯 장(웹 UpcycleBackdrop): 한 묶음으로 그려진 것을 그림마다 나눠 upcycle_0~4.svg 로
const { UpcycleBackdrop } = await load("components/explorer/UpcycleBackdrop.mjs");
const upcycle = renderToStaticMarkup(h(UpcycleBackdrop)).match(/<svg[\s\S]*?<\/svg>/g) ?? [];
upcycle.forEach((svg, i) => writeFileSync(join(OUT, "explorer", "art", `upcycle_${i}.svg`), toSvg(h("div", { dangerouslySetInnerHTML: { __html: svg } }))));

// ---------- 4) 해안 명소 그림 복사 ----------
mkdirSync(join(OUT, "coast"), { recursive: true });
const coast = readdirSync(join(WEB, "public", "coast")).filter((f) => f.endsWith(".svg"));
for (const f of coast) copyFileSync(join(WEB, "public", "coast", f), join(OUT, "coast", f));

// ---------- 5) 메뉴 그림 복사(웹 메뉴 · 앱 하단 탭이 같은 그림) ----------
mkdirSync(join(OUT, "nav"), { recursive: true });
const nav = readdirSync(join(WEB, "public", "nav")).filter((f) => f.endsWith(".svg"));
for (const f of nav) copyFileSync(join(WEB, "public", "nav", f), join(OUT, "nav", f));

// ---------- 6) 해안 명소 AI 실사화 이미지 복사(사람이 만들어 넣은 것만 — docs/coast-ai-images.md) ----------
const REAL = join(WEB, "public", "real", "coast");
mkdirSync(join(OUT, "real_coast"), { recursive: true });
const real = existsSync(REAL) ? readdirSync(REAL).filter((f) => f.endsWith(".jpg")) : [];
for (const f of real) copyFileSync(join(REAL, f), join(OUT, "real_coast", f));
// 해안 지도(제주 타원) AI 실사화 이미지도 같은 폴더로
copyFileSync(join(WEB, "public", "real", "jeju-map.jpg"), join(OUT, "real_coast", "jeju-map.jpg"));

// ---------- 7) 녹음 목소리 복사(바당이 · 크루 · 해녀 이모, 웹 public/voice — 규칙은 app/lib/logic/voice_clip.dart) ----------
let voices = 0;
for (const who of ["badang", "crew", "imo"]) {
  const from = join(WEB, "public", "voice", who);
  mkdirSync(join(OUT, "voice", who), { recursive: true });
  for (const f of readdirSync(from).filter((f) => /\.(mp3|wav)$/.test(f))) {
    copyFileSync(join(from, f), join(OUT, "voice", who, f));
    voices++;
  }
}

// ---------- 7-2) 배경음악 복사(제주 밤바다 창작 어쿠스틱 BGM, 웹 public/audio) ----------
const AUDIO_DIR = join(WEB, "public", "audio");
if (existsSync(AUDIO_DIR)) {
  mkdirSync(join(OUT, "audio"), { recursive: true });
  for (const f of readdirSync(AUDIO_DIR).filter((f) => /\.(mp3|wav)$/.test(f))) {
    copyFileSync(join(AUDIO_DIR, f), join(OUT, "audio", f));
  }
}

// ---------- 8) 해녀 삼춘 AI 실사 영상 복사(웹 public/haenyeo-video 의 mp4 — 자막은 영상 안에 박혀 있어요) ----------
mkdirSync(join(OUT, "haenyeo_video"), { recursive: true });
const videos = Object.values(data.REAL_STORY_VIDEOS).map((src) => src.split("/").pop());
for (const f of videos) {
  copyFileSync(join(WEB, "public", "haenyeo-video", f), join(OUT, "haenyeo_video", f));
  // 번역 자막(en · ja · zh). 한국어는 영상에 박혀 있어 복사하지 않아요(app/lib/logic/video_caption.dart)
  for (const lang of ["en", "ja", "zh"]) {
    const vtt = f.replace(/\.mp4$/, `.${lang}.vtt`);
    if (existsSync(join(WEB, "public", "haenyeo-video", vtt))) copyFileSync(join(WEB, "public", "haenyeo-video", vtt), join(OUT, "haenyeo_video", vtt));
  }
}

rmSync(BUILD, { recursive: true, force: true });
console.log(`해녀 삼춘 AI 영상 ${videos.length}개를 app/assets/haenyeo_video 에 복사했습니다.`);
console.log(`녹음 목소리 ${voices}개를 app/assets/voice 에 복사했습니다.`);
console.log(`content.json, 그림 ${Object.keys(art).length}장, 해안 그림 ${coast.length}장, 메뉴 그림 ${nav.length}장, AI 실사화 이미지 ${real.length}장을 app/assets 에 만들었습니다.`);
