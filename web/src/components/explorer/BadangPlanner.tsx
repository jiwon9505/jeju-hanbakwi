"use client";

// 바당이 플래너 — 화면 아래를 왔다 갔다 걸어 다니는 바당이(챗봇). 누르면 대화창이 열리고,
// '하고 싶은 여행 · 며칠 · 아이 나이대 · 시작 날짜'를 고르면 서버(POST /kid-trip/plan)가 해안 명소로 일정을 짜 줘요.
// 서버를 부르는 일은 hooks/useKidTrip → lib/api.ts, 이름 바꾸기 · 요청 만들기 같은 계산은 lib/kid-trip.ts.
// 움직임 줄이기 설정이면 걷는 몸짓 없이 빈 칸으로 바로 옮겨요(globals.css).
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ExternalLink, MapPin, Navigation, RotateCcw, Sparkles, X } from "lucide-react";
import { BadangSays } from "./BadangSays";
import { BadangWink } from "./BadangWink";
import { ConsentDialog } from "./ConsentDialog";
import { useBadangDodge } from "@/hooks/useBadangDodge";
import { useKidTrip } from "@/hooks/useKidTrip";
import { readConsent, saveConsent } from "@/lib/consent";
import { REF_LINKS } from "@/lib/explorer-data";
import { HONEY_TIP_ID } from "@/lib/explorer-intro";
import { googleMapUrl } from "@/lib/kid-food";
import { KIND_TEXT, REGION_TEXT } from "@/lib/explorer-i18n";
import type { Lang, RegionKey } from "@/lib/explorer-types";
import { AGE_TEXT, ageToCompanion, PLANNER_AGES, type AgeKey, type PlannerAge } from "@/lib/age";
import {
  answerNotes, buildTripRequest, directionsUrl, hasRainyCourse, knownNotes, lunchText, MESSAGE_MAX, spotName, travelText, TRIP_DAYS, tripDate,
  type KidTripDay, type KidTripItem, type KidTripPlan,
} from "@/lib/kid-trip";
import { PLAN_TEXT, withN, type PlanText } from "@/lib/planner-i18n";

const REGION_BG: Record<RegionKey, string> = {
  north: "bg-kid-mint-light",
  east: "bg-kid-yellow-light",
  south: "bg-kid-coral-light",
  west: "bg-kid-lime-light",
};

const chip = (on: boolean) =>
  `min-h-11 rounded-pill border-2 border-kid-ink px-4 py-1.5 text-[19px] ${on ? "bg-kid-orange text-white shadow-pop" : "bg-white"}`;

/** 나이대는 머리말 단추와 같은 하나의 값: 플래너에서 유아 · 초등을 고르면 머리말(과 미션)도 바뀌어요 */
export function BadangPlanner({ lang, age, onAge }: { lang: Lang; age: AgeKey | null; onAge: (a: AgeKey) => void }) {
  const p = PLAN_TEXT[lang];
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [days, setDays] = useState(2);
  // 기본은 머리말에서 고른 나이대. 중고등학생(미션 없음)과 '안 고름'만 이 창에서 따로 기억해요
  const [picked, setPicked] = useState<"teen" | null | undefined>(undefined);
  const ageChoice: PlannerAge | null = picked === undefined ? age : picked;
  const companions = ageToCompanion(ageChoice);
  function pickAge(k: PlannerAge) {
    if (ageChoice === k) return setPicked(null); // 한 번 더 누르면 고르지 않음
    if (k === "teen") return setPicked("teen");
    setPicked(undefined);
    onAge(k); // 머리말 나이대 · 미션도 함께 바뀌어요
  }
  const [date, setDate] = useState("");
  const [rainy, setRainy] = useState(false); // 비 오는 날 코스도 받기
  const [asking, setAsking] = useState(false); // 개인정보 동의 창
  const trip = useKidTrip();
  const opener = useRef<HTMLButtonElement>(null);
  const wishBox = useRef<HTMLTextAreaElement>(null);
  const bottom = useRef<HTMLDivElement>(null);
  const lane = useRef<HTMLDivElement>(null);
  const dodge = useBadangDodge(lane, !open, { w: 120, h: 104 }, 88);

  // 열리면 글 칸으로, Esc 로 닫으면 바당이 단추로 초점을 돌려줘요
  useEffect(() => {
    if (!open) return;
    wishBox.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // 답이 오면 대화창 맨 아래(일정)가 보이게
  useEffect(() => {
    if (trip.status !== "idle") bottom.current?.scrollIntoView({ block: "nearest" });
  }, [trip.status]);

  function close() {
    setOpen(false);
    opener.current?.focus();
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    // 글을 서버로 보내기 전에 개인정보 수집·이용 동의를 확인해요(없으면 동의 창)
    if (!readConsent(window.localStorage)) return setAsking(true);
    trip.submit(buildTripRequest({ message, days, companions, date, rainy }));
  }

  function onAgree(guardian: boolean) {
    saveConsent(window.localStorage, guardian);
    setAsking(false);
    trip.submit(buildTripRequest({ message, days, companions, date, rainy }));
  }

  return (
    <>
      {asking && <ConsentDialog onAgree={onAgree} onCancel={() => setAsking(false)} />}
      {/* 걸어 다니는 바당이 — 허니-팁 단추(오른쪽 아래)보다 조금 위 줄에서, 아래에 누르는 것이 없는 칸으로만 옮겨 다녀요.
          빈 칸이 없으면 흐려지고 눌리지 않게 비켜서, 아래 단추 · 링크를 그대로 누를 수 있어요(hooks/useBadangDodge). */}
      {!open && (
        <div ref={lane} className="pointer-events-none fixed inset-x-0 bottom-[calc(152px+env(safe-area-inset-bottom))] z-40 h-0 md:bottom-[88px]">
          <button
            ref={opener}
            type="button"
            aria-label={p.open}
            aria-haspopup="dialog"
            onClick={() => setOpen(true)}
            style={{ left: dodge.x }}
            className={`badang-dodge absolute bottom-0 flex w-[120px] flex-col items-center ${
              dodge.hidden ? "pointer-events-none translate-y-6 opacity-20" : "pointer-events-auto"
            }`}
          >
            {/* 말풍선은 단추(120px)보다 양옆 8px 까지만 — 걷는 칸의 화면 여백(12px) 안. 일본어처럼 길면 두 줄로 */}
            <span className="badang-bubble mb-1 w-max max-w-[136px] text-center rounded-[18px] border-2 border-kid-ink bg-white px-3 py-1 font-display text-[19px] shadow-pop">
              {p.bubble}
            </span>
            <span className="badang-walk flex h-16 w-16 items-center justify-center rounded-full border-[2.5px] border-kid-ink bg-kid-sky shadow-pop">
              <BadangWink className="h-14 w-14" />
            </span>
          </button>
        </div>
      )}

      {open && (
        <div
          role="dialog"
          aria-modal="false"
          aria-labelledby="badang-planner-title"
          className="fixed inset-x-2 bottom-2 z-50 flex max-h-[calc(100dvh-1rem)] flex-col overflow-hidden rounded-card border-[2.5px] border-kid-ink bg-white shadow-pop-lg sm:inset-x-auto sm:right-4 sm:bottom-4 sm:w-[420px] sm:max-h-[min(720px,calc(100dvh-2rem))]"
        >
          {/* 머리: 바당이 얼굴 + 제목 + 닫기 */}
          <div className="flex items-center gap-2 border-b-[2.5px] border-kid-ink bg-kid-sky px-3 py-2">
            <BadangWink className="h-11 w-11 shrink-0" />
            <h2 id="badang-planner-title" className="grow font-display text-2xl">{p.title}</h2>
            <button type="button" onClick={close} aria-label={p.close} className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-kid-ink bg-white">
              <X size={20} aria-hidden="true" />
            </button>
          </div>

          <div className="flex flex-col gap-3 overflow-y-auto p-3 sm:p-4">
            <BadangSays>{p.hello}</BadangSays>

            {trip.status === "idle" || trip.status === "error" ? (
              <form onSubmit={onSubmit} className="flex flex-col gap-3 rounded-[14px] border-2 border-kid-ink bg-kid-yellow-light p-3">
                <label className="flex flex-col gap-1.5">
                  <span className="font-display text-lg">{p.wish}</span>
                  <textarea
                    ref={wishBox}
                    value={message}
                    maxLength={MESSAGE_MAX}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={p.wishPh}
                    rows={3}
                    className="resize-none rounded-[12px] border-2 border-kid-ink bg-white px-3 py-2 text-[20px]"
                  />
                </label>

                <fieldset>
                  <legend className="font-display text-lg">{p.days}</legend>
                  <div className="mt-1.5 flex flex-wrap gap-2">
                    {TRIP_DAYS.map((n) => (
                      <button key={n} type="button" aria-pressed={days === n} onClick={() => setDays(n)} className={chip(days === n)}>
                        {withN(p.dayN, n)}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <fieldset>
                  <legend className="font-display text-lg">{p.who}</legend>
                  <div className="mt-1.5 flex flex-wrap gap-2">
                    {PLANNER_AGES.map((k) => (
                      <button key={k} type="button" aria-pressed={ageChoice === k} onClick={() => pickAge(k)} className={chip(ageChoice === k)}>
                        {k === "teen" ? p.companions.teen : `${AGE_TEXT[lang].label[k]} (${AGE_TEXT[lang].range[k]})`}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <label className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-lg">{p.date}</span>
                  {/* 브라우저 날짜 칸은 '연도-월-일'을 컴퓨터 언어로만 보여 줘서, 보이는 글은 화면 언어로 따로 적고
                      진짜 날짜 칸은 그 위에 투명하게 덮어 둬요(누르면 달력이 열려요) */}
                  <span className="relative inline-flex min-h-11 items-center gap-1.5 rounded-pill border-2 border-kid-ink bg-white px-3 text-[19px] focus-within:ring-2 focus-within:ring-kid-blue">
                    <span aria-hidden="true">📅 {tripDate(date, lang) ?? p.datePick}</span>
                    <input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      onClick={(e) => {
                        try {
                          e.currentTarget.showPicker?.();
                        } catch {
                          // showPicker 를 못 쓰는 브라우저는 원래처럼 눌러서 고르기
                        }
                      }}
                      className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                    />
                  </span>
                </label>

                <button type="button" aria-pressed={rainy} onClick={() => setRainy(!rainy)} className={`${chip(rainy)} self-start`}>
                  {p.rainy}
                </button>

                {trip.status === "error" && (
                  <p role="alert" className="rounded-[12px] border-2 border-kid-ink bg-kid-coral-light px-3 py-2 text-[19px]">⚠️ {p.error}</p>
                )}

                <button type="submit" className="flex min-h-12 items-center justify-center gap-2 self-start rounded-pill border-[2.5px] border-kid-ink bg-kid-orange px-5 font-display text-lg text-white shadow-pop active:translate-x-[2px] active:translate-y-[2px] active:shadow-none">
                  <Sparkles size={18} aria-hidden="true" />
                  {trip.status === "error" ? p.retry : p.go}
                </button>
              </form>
            ) : (
              <>
                {/* 내가 한 말 */}
                <div className="self-end rounded-[14px] rounded-br-sm border-2 border-kid-ink bg-kid-mint-light px-3 py-2 text-[19px]">
                  {trip.asked?.message || p.noWish}
                  <span className="mt-1 block text-[17px] text-kid-ink/70">
                    {[withN(p.dayN, trip.asked?.days ?? 2), trip.asked?.companions ? p.companions[trip.asked.companions] : null, tripDate(trip.asked?.start_date ?? null, lang), trip.asked?.rainy ? "☔" : null]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                </div>

                {trip.status === "loading" && (
                  <BadangSays>
                    <span role="status" className="badang-typing">{p.loading}</span>
                  </BadangSays>
                )}

                {trip.status === "ok" && trip.plan && <PlanReply plan={trip.plan} lang={lang} p={p} onLunch={() => setOpen(false)} />}

                {trip.status === "ok" && (
                  <button type="button" onClick={trip.reset} className="flex min-h-11 items-center gap-1.5 self-start rounded-pill border-2 border-kid-ink bg-white px-4 text-[19px]">
                    <RotateCcw size={16} aria-hidden="true" />
                    {p.again}
                  </button>
                )}
              </>
            )}
            <p className="text-center text-[16px] text-kid-ink/60">{p.learning}</p>
            <div ref={bottom} />
          </div>
        </div>
      )}
    </>
  );
}

/** 바당이의 답: 날마다 권역 카드 + 오전 · 점심 · 오후, 끝에 알림 */
function PlanReply({ plan, lang, p, onLunch }: { plan: KidTripPlan; lang: Lang; p: PlanText; onLunch: () => void }) {
  const notes = knownNotes(plan.notes);
  const answers = answerNotes(plan.notes);
  return (
    <BadangSays>
      {/* 글에 운항 · 안전 · 마을어장 질문이 있으면, 일정보다 먼저 참고자료(R1) 챗봇 3줄대로 답해요 */}
      {answers.length > 0 && (
        <ul className="mb-2 flex flex-col gap-1.5">
          {answers.map((n) => (
            <li key={n} className="rounded-[12px] border-2 border-kid-ink bg-kid-coral-light px-2.5 py-2 text-[19px] leading-snug">
              {n === "ask_official" ? "🔗" : n === "safety_first" ? "🩺" : "👀"} {p.notes[n]}
            </li>
          ))}
        </ul>
      )}
      <p>{p.reply}</p>
      <ol className="mt-2 flex flex-col gap-2">
        {plan.days.map((d) => (
          <li key={d.day} className={`rounded-[12px] border-2 border-kid-ink p-2.5 ${REGION_BG[d.region]}`}>
            <div className="flex flex-wrap items-baseline gap-x-2 font-display text-lg">
              {withN(p.dayTitle, d.day)}
              <span className="text-[19px]">· {REGION_TEXT[d.region][lang][1]}</span>
              {tripDate(d.date, lang) && <span className="text-[17px] text-kid-ink/70">{tripDate(d.date, lang)}</span>}
            </div>
            {d.items.length === 0 ? (
              <p className="mt-1 text-[18px]">{p.empty}</p>
            ) : (
              <ul className="mt-1.5 flex flex-col gap-1.5">
                {d.items.map((it, i) => (
                  <li key={it.spot_id}>
                    {i > 0 && <TravelLine from={d.items[i - 1]} to={it} p={p} />}
                    <SpotRow it={it} lang={lang} p={p} />
                    {/* 점심은 오전 곳 바로 뒤(하루 1곳이면 그 뒤) */}
                    {i === 0 && <LunchBlock day={d} lang={lang} p={p} onLunch={onLunch} />}
                  </li>
                ))}
              </ul>
            )}
            {hasRainyCourse(d) && <RainyCourse day={d} p={p} />}
            {/* 그날 해안 명소 가까이 어린이 갈 곳 — 서버가 DB 관광지에서만 골라 줘요. 누르면 구글 지도 */}
            {(d.nearby ?? []).length > 0 && (
              <div className="mt-1.5">
                <p className="text-[17px] font-display">🧒 {p.nearby}</p>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {d.nearby!.map((n) => (
                    <a key={n.spot_id} href={googleMapUrl(`제주 ${n.title}`)} target="_blank" rel="noreferrer" className="flex min-h-12 items-center gap-1 rounded-pill border-2 border-kid-ink bg-white px-2.5 text-[17px] no-underline">
                      {n.title}
                      <span className="text-kid-ink/70">· {n.km}km{n.indoor ? ` · ${p.indoor}` : ""}</span>
                      <ExternalLink size={12} aria-hidden="true" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </li>
        ))}
      </ol>
      {notes.length > 0 && (
        <ul className="mt-2 flex flex-col gap-1 text-[18px]">
          {notes.map((n) => (
            <li key={n}>ℹ️ {p.notes[n]}</li>
          ))}
        </ul>
      )}
      {/* 참고자료 3.7 '꼭 넣어 줄 안전 문구' — 해안 일정이라 늘 붙여요 */}
      <ul className="mt-2 flex flex-col gap-1 text-[18px]">
        <li>🛟 {p.safeWater}</li>
        <li>👀 {p.safeVillage}</li>
        <li>🩺 {p.safeHealth}</li>
      </ul>
      {/* 운항 · 바다 날씨 · 물때 · 개방은 추측하지 않고 공식 링크로(참고자료 1 · 2절) */}
      <p className="mt-2 font-display text-[19px]">{p.check}</p>
      <div className="mt-1 flex flex-wrap gap-1.5">
        {([[REF_LINKS.ferryStatus, p.linkFerry], [REF_LINKS.seaWeather, p.linkSea], [REF_LINKS.visitjeju, p.linkVisit], [REF_LINKS.tide, p.linkTide]] as const).map(([href, label]) => (
          <a key={href} href={href} target="_blank" rel="noreferrer" className="flex min-h-10 items-center gap-1 rounded-pill border-2 border-kid-ink bg-kid-mint px-3 text-[18px] no-underline">
            {label}
            <ExternalLink size={13} aria-hidden="true" />
          </a>
        ))}
      </div>
    </BadangSays>
  );
}

/** 오전 · 오후 한 곳 */
function SpotRow({ it, lang, p }: { it: KidTripItem; lang: Lang; p: PlanText }) {
  return (
    <div className="flex items-start gap-2 rounded-[10px] border-2 border-kid-ink bg-white px-2 py-1.5">
      <span className="shrink-0 rounded-pill bg-kid-ink px-2 py-0.5 text-[16px] text-white">{it.slot === "morning" ? p.morning : p.afternoon}</span>
      <span className="min-w-0">
        <span className="flex flex-wrap items-center gap-x-1.5">
          <MapPin size={14} aria-hidden="true" className="shrink-0" />
          <span className="font-display text-[21px]">{spotName(it.name, it.region, lang)}</span>
          <span className="text-[16px] text-kid-ink/70">{KIND_TEXT[it.kind]?.[lang]}</span>
        </span>
        {/* 아이와 지킬 것 한 줄 — 서버 자료가 한국어뿐이라 한국어 화면에서만 */}
        {lang === "ko" && it.kid_tip && <span className="mt-0.5 block text-[17px] leading-snug text-kid-ink/80">🛟 {it.kid_tip}</span>}
      </span>
    </div>
  );
}

/** 두 곳 사이 '→ 약 25분 (어림)' + 길찾기는 지도 앱에서. 서버가 이동 어림을 안 주면(예전 서버 · 좌표 없음) 그리지 않아요 */
function TravelLine({ from, to, p }: { from: KidTripItem; to: KidTripItem; p: PlanText }) {
  const label = travelText(to.travel, p.travel);
  if (!label) return null;
  return (
    <p className="mb-1.5 flex flex-wrap items-center gap-x-2 pl-2 text-[17px]">
      <span>→ 🚗 {label}</span>
      <a href={directionsUrl(from.name, to.name)} target="_blank" rel="noreferrer" className="inline-flex min-h-8 items-center gap-1 underline">
        <Navigation size={12} aria-hidden="true" />
        {p.directions}
      </a>
    </p>
  );
}

/** 점심 — 서버가 고른 허니팁 식당(같은 동네 · 같은 쪽 바다). 없으면(예전 서버 · 식당 없는 권역) 허니팁 목록으로 가는 링크만 */
function LunchBlock({ day, lang, p, onLunch }: { day: KidTripDay; lang: Lang; p: PlanText; onLunch: () => void }) {
  const lunch = day.lunch ?? [];
  return (
    <div className="mt-1.5 rounded-[10px] border-2 border-dashed border-kid-ink bg-white/70 px-2 py-1.5 text-[18px]">
      {lunch.length > 0 && (
        <>
          <p className="font-display">🍽️ {p.lunchTitle}</p>
          <ul className="mt-1 flex flex-col gap-1">
            {lunch.map((f) => {
              const text = lunchText(f, lang);
              return (
                <li key={f.name}>
                  <a href={googleMapUrl(f.query)} target="_blank" rel="noreferrer" className="flex flex-wrap items-center gap-x-1.5 no-underline">
                    <span className="font-display">{f.name}</span>
                    <span className="text-[16px] text-kid-ink/70">· {text.dish} · {f.match === "town" ? p.lunchTown : p.lunchRegion}</span>
                    <ExternalLink size={12} aria-hidden="true" />
                  </a>
                </li>
              );
            })}
          </ul>
        </>
      )}
      <a href={`#${HONEY_TIP_ID}`} onClick={onLunch} className={`flex items-center gap-1.5 no-underline ${lunch.length > 0 ? "mt-1 text-[17px] underline" : ""}`}>
        {lunch.length === 0 && "🍽️ "}
        <span className={lunch.length === 0 ? "font-display" : ""}>{p.lunch}</span>
      </a>
    </div>
  );
}

/** 비 오는 날 코스 — DB 의 실내 관광지만. 빈 목록이면 '가까운 실내가 자료에 없어요' */
function RainyCourse({ day, p }: { day: KidTripDay; p: PlanText }) {
  const course = day.rainy_course ?? [];
  return (
    <div className="mt-1.5 rounded-[10px] border-2 border-kid-ink bg-kid-sky px-2 py-1.5">
      <p className="font-display text-[18px]">{p.rainyTitle}</p>
      {course.length === 0 ? (
        <p className="mt-0.5 text-[17px]">{p.rainyNone}</p>
      ) : (
        <div className="mt-1 flex flex-wrap gap-1.5">
          {course.map((c) => (
            <a key={c.spot_id} href={googleMapUrl(`제주 ${c.title}`)} target="_blank" rel="noreferrer" className="flex min-h-12 items-center gap-1 rounded-pill border-2 border-kid-ink bg-white px-2.5 text-[17px] no-underline">
              {c.title}
              <span className="text-kid-ink/70">· {travelText(c, p.travel)}</span>
              <ExternalLink size={12} aria-hidden="true" />
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
