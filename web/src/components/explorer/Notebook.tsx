"use client";

// 탐험 수첩 — 머리말 단추(NotebookButton)와 창(NotebookDialog).
// 스탬프 · 명소 배지 · 권역 배지 · 크루 성장 · 도감(낱말 · 바다 친구)을 한 창에 모았어요.
// 계산은 lib/progress.ts, 저장은 hooks/useProgress.ts(기기에만). 크루 한마디는 이미 녹음한 인사만 씁니다.
import { useEffect, useRef, useState } from "react";
import { BookOpen, Lock, Volume2, X } from "lucide-react";
import { CrewCharacter } from "./Characters";
import { PhotoAlbum } from "./PhotoLog";
import { useClosedSeasons } from "@/hooks/useClosedSeasons";
import { updateProgress, useProgress } from "@/hooks/useProgress";
import { introLine } from "@/lib/explorer";
import { CREW_SPEECH, REGION_ORDER, WORDS } from "@/lib/explorer-data";
import { CREW_TEXT, REGION_TEXT } from "@/lib/explorer-i18n";
import type { CrewId, Lang } from "@/lib/explorer-types";
import {
  badgesByRegion,
  crewLevel,
  EMPTY_PROGRESS,
  isEmptyProgress,
  nextRegion,
  NOTEBOOK_TEXT,
  placeBadges,
  REGION_CREW,
  spotProgress,
  CREW_DONE_LINE,
  unlockedLines,
  BADGE_STAMPS,
  type Progress,
} from "@/lib/progress";
import { clearPhotos } from "@/lib/photo-store";
import { closedSeasonName } from "@/lib/sea-names";
import { speakKorean, stopSpeaking } from "@/lib/speech";
import { CREW_CLIPS, CREW_PLAYBACK, playClip, stopClip } from "@/lib/voice-clip";

export function NotebookButton({ lang, onClick }: { lang: Lang; onClick: () => void }) {
  const n = NOTEBOOK_TEXT[lang];
  const count = Object.keys(useProgress().stamps).length;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${n.open} — ${n.stampCount(count)}`}
      className="relative flex min-h-12 min-w-12 shrink-0 items-center justify-center gap-1.5 rounded-pill border-2 border-kid-ink bg-kid-yellow-light px-3 text-[17px]"
    >
      <BookOpen size={20} aria-hidden="true" />
      {/* 휴대폰에서는 그림만(머리말이 두 줄로 넘치지 않게), 넓은 화면에서는 이름까지. 스탬프 수는 모서리에 얹어요 */}
      <span className="hidden whitespace-nowrap sm:inline">{n.title}</span>
      {count > 0 && (
        <span aria-hidden="true" className="absolute -right-1.5 -top-1.5 min-w-5 rounded-pill bg-kid-ink px-1 text-center text-[14px] leading-5 text-white">
          {count}
        </span>
      )}
    </button>
  );
}

export function NotebookDialog({ lang, onClose }: { lang: Lang; onClose: () => void }) {
  const n = NOTEBOOK_TEXT[lang];
  const p = useProgress();
  const closeRef = useRef<HTMLButtonElement>(null);

  // 열리면 닫기 단추로 초점, Esc 로 닫기, 닫히면 읽던 소리 멈춤
  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      stopSpeaking();
      stopClip();
    };
  }, [onClose]);

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="notebook-title" className="fixed inset-0 z-[60] flex items-end justify-center bg-black/40 p-2 sm:items-center">
      <div className="flex max-h-[92vh] w-full max-w-[640px] flex-col overflow-hidden rounded-card border-[2.5px] border-kid-ink bg-white shadow-pop-lg">
        <div className="flex items-center justify-between gap-2 border-b-[2.5px] border-kid-ink bg-kid-yellow-light px-4 py-3">
          <h2 id="notebook-title" className="flex items-center gap-2 font-display text-2xl">
            <BookOpen size={24} aria-hidden="true" />
            {n.title}
          </h2>
          <button ref={closeRef} type="button" onClick={onClose} aria-label={n.close} className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-kid-ink bg-white">
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <div className="flex flex-col gap-5 overflow-y-auto p-4">
          <NextStory p={p} lang={lang} />
          <Stamps p={p} lang={lang} />
          <PhotoAlbum lang={lang} />
          <CrewGrowth p={p} lang={lang} />
          <Collection p={p} lang={lang} />
          <ResetRow p={p} lang={lang} />
        </div>
      </div>
    </div>
  );
}

const h3 = "font-display text-xl";

function NextStory({ p, lang }: { p: Progress; lang: Lang }) {
  const n = NOTEBOOK_TEXT[lang];
  const r = nextRegion(p);
  const crew = r ? REGION_CREW[r] : null;
  return (
    <p role="status" className="flex items-center gap-3 rounded-[16px] border-2 border-kid-ink bg-kid-sky px-3 py-2 text-[19px]">
      {crew && <CrewCharacter id={crew} size={52} />}
      <span>{r && crew ? n.next(CREW_TEXT[lang][crew].name, REGION_TEXT[r][lang][0]) : `🎉 ${n.allVisited}`}</span>
    </p>
  );
}

function Stamps({ p, lang }: { p: Progress; lang: Lang }) {
  const n = NOTEBOOK_TEXT[lang];
  const spots = spotProgress(p);
  const badges = placeBadges(p).length;
  const regionCount = badgesByRegion(p);
  return (
    <section aria-labelledby="nb-stamps">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 id="nb-stamps" className={h3}>{n.stampsTitle}</h3>
        <span className="text-[17px]">{n.stampCount(Object.keys(p.stamps).length)}</span>
      </div>
      {spots.length === 0 ? (
        <p className="mt-2 rounded-xl border-2 border-dashed border-kid-ink/60 px-3 py-3 text-base">📭 {n.noStamps}</p>
      ) : (
        <ul className="mt-2 flex flex-col gap-1.5">
          {spots.map((s) => {
            const got = s.stamps >= BADGE_STAMPS;
            return (
              <li key={s.spot} className={`flex items-center justify-between gap-2 rounded-xl border-2 border-kid-ink px-3 py-2 ${got ? "bg-kid-yellow" : "bg-white"}`}>
                <span>
                  <span lang="ko" className="text-[19px]">{s.name}</span>{" "}
                  <span className="text-[15px] text-kid-ink/70">{REGION_TEXT[s.region][lang][1]}</span>
                </span>
                <span aria-label={`${s.stamps} / ${BADGE_STAMPS}`} className="shrink-0 text-lg">
                  {got ? "🏅" : `${"⭐".repeat(Math.min(s.stamps, BADGE_STAMPS))}${"☆".repeat(Math.max(BADGE_STAMPS - s.stamps, 0))}`}
                </span>
              </li>
            );
          })}
        </ul>
      )}
      <p className="mt-2 text-[16px] text-kid-ink/70">
        {n.placeTitle} {badges} · {n.placeNote}
      </p>
      <h3 className={`${h3} mt-4`}>{n.regionTitle}</h3>
      <ul className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {REGION_ORDER.map((r) => {
          const got = regionCount[r] > 0;
          return (
            <li key={r} className={`flex min-h-12 items-center justify-center gap-1.5 rounded-xl border-2 border-kid-ink px-2 text-center text-[17px] ${got ? "bg-kid-lime" : "border-dashed bg-white text-kid-ink/60"}`}>
              <span aria-hidden="true">{got ? "🏆" : "🔒"}</span>
              {REGION_TEXT[r][lang][1]}
              <span className="sr-only">{got ? "" : n.badgeLocked}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function CrewGrowth({ p, lang }: { p: Progress; lang: Lang }) {
  const n = NOTEBOOK_TEXT[lang];
  const count = badgesByRegion(p);
  const [speaking, setSpeaking] = useState<string | null>(null);

  // 새 한마디는 녹음이 없어, 크루 카드와 같은 크루 목소리(높이 · 빠르기 · 남자 어린이)로 기기 음성이 읽어 줘요
  function sayNew(id: CrewId) {
    const done = () => setSpeaking(null);
    stopClip();
    setSpeaking(speakKorean(CREW_DONE_LINE[id].ko, CREW_SPEECH[id], done) ? `${id}-new` : null);
  }

  function greet(id: CrewId) {
    const voice = CREW_SPEECH[id];
    const done = () => setSpeaking(null);
    setSpeaking(id);
    playClip(CREW_CLIPS[id], done, () => setSpeaking(speakKorean(introLine(voice.name, voice.text), voice, done) ? id : null), CREW_PLAYBACK[id]);
  }

  return (
    <section aria-labelledby="nb-crew">
      <h3 id="nb-crew" className={h3}>{n.crewTitle}</h3>
      <p className="text-[16px] text-kid-ink/70">{n.levelHint}</p>
      <ul className="mt-2 flex flex-col gap-2">
        {REGION_ORDER.map((r) => {
          const id = REGION_CREW[r];
          const level = crewLevel(count[r]);
          // 크루마다 녹음한 인사가 하나뿐 — 탐험가에서 열리고, 대장은 단계 이름만(새 말을 지어내지 않아요)
          const open = unlockedLines(level, 1) > 0;
          const c = CREW_TEXT[lang][id];
          return (
            <li key={id} className="flex items-center gap-3 rounded-xl border-2 border-kid-ink bg-white px-3 py-2">
              <span className={level === "sprout" ? "opacity-60 grayscale" : ""}>
                <CrewCharacter id={id} size={48} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <b className="font-display text-lg">{c.name}</b>
                  <span className="rounded-pill bg-kid-ink px-2 py-0.5 text-[15px] text-white">
                    {level === "sprout" ? "🌱" : level === "explorer" ? "🧭" : "👑"} {n.level[level]}
                  </span>
                  <span className="text-[15px] text-kid-ink/70">{REGION_TEXT[r][lang][1]}</span>
                </div>
                {open ? (
                  <button
                    type="button"
                    onClick={() => greet(id)}
                    className={`mt-1 inline-flex min-h-10 items-center gap-1.5 rounded-pill border-2 border-kid-ink px-3 text-[17px] ${speaking === id ? "bg-kid-ink text-white" : "bg-kid-yellow-light"}`}
                  >
                    <Volume2 size={16} aria-hidden="true" />
                    {c.quote}
                  </button>
                ) : (
                  <p className="mt-1 flex items-center gap-1 text-[16px] text-kid-ink/70">
                    <Lock size={14} aria-hidden="true" />
                    {n.lineLocked}
                  </p>
                )}
                {level === "captain" &&
                  (lang === "ko" ? (
                    <button
                      type="button"
                      onClick={() => sayNew(id)}
                      className={`mt-1 inline-flex min-h-10 items-center gap-1.5 rounded-pill border-2 border-kid-ink px-3 text-left text-[16px] font-semibold ${speaking === `${id}-new` ? "bg-kid-ink text-white" : "bg-kid-yellow-light"}`}
                    >
                      <Volume2 size={16} aria-hidden="true" />✨ {CREW_DONE_LINE[id].ko}
                    </button>
                  ) : (
                    <p className="mt-1 text-[16px] font-semibold">✨ {CREW_DONE_LINE[id][lang]}</p>
                  ))}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Collection({ p, lang }: { p: Progress; lang: Lang }) {
  const n = NOTEBOOK_TEXT[lang];
  const seas = useClosedSeasons();
  const items = seas.data?.items ?? [];
  const chip = "flex min-h-11 items-center justify-center rounded-xl border-2 border-kid-ink px-2 text-center";
  return (
    <section aria-labelledby="nb-book">
      <h3 id="nb-book" className={h3}>{n.bookTitle}</h3>
      <h4 className="mt-2 text-[19px]">
        {n.wordsTitle} {WORDS.filter((w) => p.words.includes(w.word)).length}/{WORDS.length}
      </h4>
      <p className="text-[16px] text-kid-ink/70">{n.wordsHint}</p>
      <ul className="mt-1.5 grid grid-cols-4 gap-2">
        {WORDS.map((w) => {
          const seen = p.words.includes(w.word);
          return (
            <li key={w.word} className={`${chip} font-display text-xl ${seen ? "bg-kid-mint" : "border-dashed bg-white text-kid-ink/40"}`}>
              {seen ? <span lang="ko">{w.word}</span> : <span aria-label={n.locked}>?</span>}
            </li>
          );
        })}
      </ul>

      <h4 className="mt-3 text-[19px]">
        {n.friendsTitle} {Object.keys(p.friends).length}
        {items.length > 0 && `/${items.length}`}
      </h4>
      <p className="text-[16px] text-kid-ink/70">{n.friendsHint}</p>
      {seas.status === "loading" ? (
        <p role="status" className="mt-1.5 text-[17px]">🫧 …</p>
      ) : items.length > 0 ? (
        <ul className="mt-1.5 grid grid-cols-[repeat(auto-fill,minmax(120px,1fr))] gap-2">
          {items.map((c) => {
            const seen = !!p.friends[c.id];
            return (
              <li key={c.id} className={`${chip} text-[17px] ${seen ? "bg-kid-sky" : "border-dashed bg-white text-kid-ink/40"}`}>
                {seen ? closedSeasonName(c.name, c.local_name, lang) : <span aria-label={n.locked}>?</span>}
              </li>
            );
          })}
        </ul>
      ) : (
        // 서버가 꺼져 있으면 목록 대신, 만난 친구 이름(저장해 둔 한국어)만
        <>
          <p role="status" className="mt-1.5 text-[17px]">🔌 {n.friendsError}</p>
          {Object.keys(p.friends).length > 0 && (
            <ul className="mt-1.5 flex flex-wrap gap-2">
              {Object.entries(p.friends).map(([id, name]) => (
                <li key={id} lang="ko" className={`${chip} bg-kid-sky text-[17px]`}>{name}</li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}

function ResetRow({ p, lang }: { p: Progress; lang: Lang }) {
  const n = NOTEBOOK_TEXT[lang];
  const [asking, setAsking] = useState(false);
  if (isEmptyProgress(p)) return <p className="text-[15px] text-kid-ink/60">{n.deviceNote}</p>;
  return (
    <div className="border-t-2 border-dashed border-kid-ink/40 pt-3">
      <p className="text-[15px] text-kid-ink/60">{n.deviceNote}</p>
      {asking ? (
        <div role="alertdialog" aria-label={n.reset} className="mt-2 rounded-xl border-2 border-kid-ink bg-kid-coral-light p-3">
          <p className="text-[17px]">{n.resetAsk}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                // 관찰 사진도 함께 지워요. 저장소가 막혀 실패해도 수첩은 비우고, 남은 사진은 다음에 수첩을 열 때 정리돼요
                clearPhotos().catch(() => undefined);
                updateProgress(() => EMPTY_PROGRESS);
                setAsking(false);
              }}
              className="min-h-11 rounded-pill border-2 border-kid-ink bg-kid-ink px-4 text-[17px] text-white"
            >
              {n.resetYes}
            </button>
            <button type="button" onClick={() => setAsking(false)} className="min-h-11 rounded-pill border-2 border-kid-ink bg-white px-4 text-[17px]">
              {n.resetNo}
            </button>
          </div>
        </div>
      ) : (
        <button type="button" onClick={() => setAsking(true)} className="mt-2 min-h-11 rounded-pill border-2 border-kid-ink bg-white px-4 text-[17px]">
          {n.reset}
        </button>
      )}
    </div>
  );
}
