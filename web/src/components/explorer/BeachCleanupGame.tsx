"use client";

// 핵심 구성 5 — 바닷가 쓰레기 줍기 게임. 쓰레기만 눌러 줍고, 바다 친구(꽃게 · 구쟁기 · 불가사리)는 그대로 두어요.
// 규칙은 lib/beach-game.ts 순수 함수, 그림은 BeachItems.tsx, 소리는 lib/chime.ts (퐁 · 띠용 · 딩동댕).
// 처음 판은 씨앗 1 로 늘 같아서 서버 그림과 브라우저 그림이 같고, '다시 하기'부터 새 배치예요. 시간 제한은 없어요.
import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { BeachItemArt } from "./BeachItems";
import { PloggingGuide } from "./PloggingGuide";
import { isCleared, isTrash, makeRound, starsFor, tap, trashCount } from "@/lib/beach-game";
import { playBoing, playChime } from "@/lib/chime";
import { BEACH_ITEM_TEXT, type UiText } from "@/lib/explorer-i18n";
import type { Lang } from "@/lib/explorer-types";

const POP = [{ midi: 84, at: 0, len: 0.15 }];

export function BeachCleanupGame({ lang, t }: { lang: Lang; t: UiText }) {
  const [seed, setSeed] = useState(1);
  const [round, setRound] = useState(() => makeRound(1));
  // 같은 친구를 또 눌러도 '도리도리' 움직임이 처음부터 나오게 번호를 올려요
  const [nope, setNope] = useState<{ id: number; n: number } | null>(null);

  const total = trashCount(round);
  const done = isCleared(round);

  function press(id: number) {
    const next = tap(round, id);
    if (next === round) return;
    setRound(next);
    if (next.last === "friend") {
      setNope((p) => ({ id, n: (p?.n ?? 0) + 1 }));
      playBoing();
    } else if (next.last === "done") playChime();
    else playChime(POP);
  }

  function again() {
    const s = seed + 1;
    setSeed(s);
    setRound(makeRound(s));
    setNope(null);
  }

  const message = done ? "" : round.last === "friend" ? t.gameFriend : round.last === "trash" ? t.gameNice : t.gameHint;

  return (
    <section id="game" className="scroll-mt-4 border-t-[2.5px] border-kid-ink bg-kid-mint-light">
      <div className="mx-auto max-w-[1200px] px-6 py-14">
        <div className="text-base text-kid-ink/70">{t.sec5Label}</div>
        <h2 className="mt-1.5 font-display text-[clamp(30px,4vw,46px)] leading-tight">
          <span aria-hidden="true">🧹 </span>
          {t.gameTitle}
        </h2>
        <p className="mt-2.5 max-w-[680px] text-lg text-kid-ink/80">{t.gameDesc}</p>

        {/* 주운 쓰레기 세기 + 지금 상황 한마디 */}
        <div className="mx-auto mt-6 flex max-w-[900px] flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 rounded-pill border-2 border-kid-ink bg-white px-4 py-2 text-lg shadow-pop">
            <span aria-hidden="true">🗑️</span>
            <span>
              {t.gameCount} <b className="font-display text-2xl">{round.picked.length}</b> / {total}
            </span>
          </div>
          <p aria-live="polite" className={`min-h-7 text-lg ${round.last === "friend" ? "text-kid-red" : ""}`}>
            {message}
          </p>
        </div>

        {/* 모래밭: 휴대폰은 세로로 길게, 넓은 화면은 가로로 */}
        <div className="relative mx-auto mt-3 aspect-[3/4] max-w-[900px] overflow-hidden rounded-card border-[2.5px] border-kid-ink shadow-pop-lg sm:aspect-[16/10]">
          <svg viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 h-full w-full">
            <rect width="400" height="300" fill="#e9c98f" />
            <path d="M0 0 H400 V78 Q350 96 300 80 T200 82 T100 80 T0 84 Z" fill="var(--color-kid-blue)" />
            <path d="M0 84 Q50 70 100 80 T200 82 T300 80 T400 78" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" className="beach-foam" />
            <path d="M0 96 Q60 88 120 98 T240 96 T400 94" fill="none" stroke="#d8b778" strokeWidth="3" />
            {[[40, 150], [120, 230], [210, 170], [300, 250], [360, 140], [80, 270]].map(([x, y]) => (
              <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="6" ry="3" fill="#cfae74" />
            ))}
          </svg>

          {round.items.map((it) => {
            const picked = round.picked.includes(it.id);
            const trash = isTrash(it.kind);
            const name = BEACH_ITEM_TEXT[it.kind][lang];
            const style = { left: `${it.x}%`, top: `${it.y}%`, transform: `translate(-50%, -50%) rotate(${it.tilt}deg)` };
            if (picked) {
              // 주운 쓰레기는 '퐁' 하고 위로 사라져요(눌러지지 않는 그림)
              return (
                <span key={it.id} aria-hidden="true" className="beach-pick pointer-events-none absolute h-[clamp(48px,11vw,84px)] w-[clamp(48px,11vw,84px)]" style={style}>
                  <BeachItemArt kind={it.kind} />
                </span>
              );
            }
            return (
              <button
                key={it.id}
                type="button"
                disabled={done}
                onClick={() => press(it.id)}
                aria-label={trash ? `${name} — ${t.gamePickLabel}` : `${name} — ${t.gameFriendLabel}`}
                className="absolute h-[clamp(48px,11vw,84px)] w-[clamp(48px,11vw,84px)] rounded-full p-0.5 hover:scale-110 focus-visible:scale-110"
                style={style}
              >
                <span key={nope?.id === it.id ? nope.n : 0} className={`block h-full w-full ${nope?.id === it.id ? "beach-nope" : !trash ? "beach-friend" : ""}`}>
                  <BeachItemArt kind={it.kind} />
                </span>
              </button>
            );
          })}

          {/* 다 주우면: 반짝반짝 + 별 + 다시 하기 */}
          {done && (
            <div role="status" className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-white/70 p-4 text-center">
              <div aria-hidden="true" className="beach-sparkle text-5xl">✨🌊✨</div>
              <p className="font-display text-[clamp(26px,6vw,40px)] leading-tight">{t.gameDone}</p>
              <p className="text-3xl" aria-label={`${starsFor(round.mistakes)} / 3`}>
                {Array.from({ length: 3 }, (_, i) => (
                  <span key={i} className={i < starsFor(round.mistakes) ? "" : "opacity-25 grayscale"}>⭐</span>
                ))}
              </p>
              <p className="text-lg">
                {t.gameMistakes} {round.mistakes}
              </p>
              <button
                type="button"
                onClick={again}
                className="mt-1 flex items-center gap-2 rounded-pill border-[2.5px] border-kid-ink bg-kid-orange px-5 py-2.5 text-lg text-white shadow-pop"
              >
                <RotateCcw size={20} aria-hidden="true" />
                {t.gameAgain}
              </button>
            </div>
          )}
        </div>
        <p className="mx-auto mt-3 max-w-[900px] text-[15px] text-kid-ink/70">{t.gameTip}</p>

        {/* 게임 다음엔 진짜 바닷가에서 — 어린이 플로깅 안내 */}
        <PloggingGuide lang={lang} t={t} />
      </div>
    </section>
  );
}
