"use client";

// 명소 카드 위쪽의 '탐험 미션' — 고른 나이대 미션을 보여 주고, 신호등이 빨강 · 정보 없음이면
// 물가 미션을 숨긴 까닭을 한 줄로 알려 줍니다. 퀴즈 정답은 눌러야 보여요(먼저 생각해 보게).
// '완료'를 누르면 탐험 수첩에 스탬프가 찍혀요(기기에만 저장, hooks/useProgress).
import type { ReactNode } from "react";
import { BookOpen, Camera, Check, Eye, HelpCircle, RotateCcw, Search, Stamp, Waves } from "lucide-react";
import { PhotoMission } from "./PhotoLog";
import { updateProgress, useProgress } from "@/hooks/useProgress";
import type { LoadStatus } from "@/hooks/useFetched";
import { AGE_TEXT, type AgeKey } from "@/lib/age";
import { hiddenNote, MISSION_TEXT, missionsForSpot, type Mission, type MissionType } from "@/lib/missions";
import { NOTEBOOK_TEXT, stampMission, type Stamp as StampData } from "@/lib/progress";
import type { RegionKey } from "@/lib/explorer-types";
import type { SeaLevel } from "@/lib/sea-signal";
import type { Lang } from "@/lib/explorer-types";

const TYPE_ICON: Record<MissionType, typeof Eye> = { observe: Eye, find: Search, quiz: HelpCircle, photo: Camera };

type Props = {
  lang: Lang;
  age: AgeKey | null;
  onPickAge: () => void;
  status: LoadStatus;
  missions: Mission[];
  spotId: string | null;
  level: SeaLevel;
  seaLoading: boolean;
  /** 스탬프에 함께 적어 둘 권역 · 한국어 이름 (서버가 꺼져도 수첩을 그리려고) */
  region: RegionKey;
  spotName: string;
  /** 서버는 켜져 있는데 미션만 못 불러왔을 때 '다시 불러오기'(없으면 단추도 없음) */
  onRetry?: () => void;
  /** 미션을 마친 뒤 그 자리에서 탐험 수첩 열기(머리말까지 올라가지 않아도 되게) */
  onOpenNotebook: () => void;
};

export function SpotMissions({ lang, age, onPickAge, status, missions, spotId, level, seaLoading, region, spotName, onRetry, onOpenNotebook }: Props) {
  const progress = useProgress();
  const m = MISSION_TEXT[lang];
  const a = AGE_TEXT[lang];
  // 신호등을 불러오는 동안에는 물가 미션을 잠깐 숨겨 둡니다(정보 없음과 같이 — 안전하다고 넘겨짚지 않게)
  const { shown, hidden } = missionsForSpot(missions, spotId, seaLoading ? "unknown" : level);
  const note = seaLoading ? null : hiddenNote(hidden, level, lang);

  return (
    <section aria-label={m.title} className="rounded-[18px] border-[2.5px] border-kid-ink bg-kid-lime-light px-4 py-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="font-display text-xl">{m.title}</h4>
        {age && (
          <button type="button" onClick={onPickAge} className="min-h-12 rounded-pill border-2 border-kid-ink bg-white px-3 text-[18px]">
            {a.label[age]} · {a.range[age]}
          </button>
        )}
      </div>

      {!age ? (
        <button type="button" onClick={onPickAge} className="mt-2 min-h-11 rounded-pill border-2 border-kid-ink bg-white px-4 text-left text-base">
          {m.pickAge}
        </button>
      ) : status === "loading" ? (
        <p role="status" className="mt-2 text-base text-kid-ink/70">{m.loading}</p>
      ) : status === "error" || !spotId ? (
        // 서버가 꺼져 있으면 명소 id 도 미션도 없어요 — 카드 나머지는 그대로 보입니다
        <div className="mt-2 flex flex-col items-start gap-2">
          <p role="status" className="text-base">{m.error}</p>
          {onRetry && status === "error" && (
            <button type="button" onClick={onRetry} className="inline-flex min-h-11 items-center gap-1.5 rounded-pill border-2 border-kid-ink bg-white px-4 text-[19px]">
              <RotateCcw size={16} aria-hidden="true" />
              {m.retry}
            </button>
          )}
        </div>
      ) : (
        <>
          {note && (
            <p role="status" className="mt-2 flex items-start gap-1.5 rounded-xl border-2 border-kid-ink bg-white px-3 py-2 text-base">
              <Waves size={18} aria-hidden="true" className="mt-0.5 shrink-0" />
              {note}
            </p>
          )}
          {shown.length === 0 ? (
            <p className="mt-2 text-base">{m.empty}</p>
          ) : (
            <ol className="mt-2 flex flex-col gap-2">
              {shown.map((x) => {
                const stamp: StampData = { spot: x.spot_id, region, name: spotName };
                return (
                  <MissionItem
                    key={x.id}
                    mission={x}
                    lang={lang}
                    done={!!progress.stamps[x.id]}
                    onDone={() => updateProgress((p) => stampMission(p, x.id, stamp))}
                    onOpenNotebook={onOpenNotebook}
                    photo={x.type === "photo" ? <PhotoMission lang={lang} missionId={x.id} stamp={stamp} savedAt={progress.stamps[x.id]?.photo} /> : null}
                  />
                );
              })}
            </ol>
          )}
          {lang !== "ko" && <p className="mt-2 text-[17px] text-kid-ink/70">({m.koOnly})</p>}
        </>
      )}
    </section>
  );
}

type ItemProps = { mission: Mission; lang: Lang; done: boolean; onDone: () => void; onOpenNotebook: () => void; photo: ReactNode };

function MissionItem({ mission, lang, done, onDone, onOpenNotebook, photo }: ItemProps) {
  const m = MISSION_TEXT[lang];
  const n = NOTEBOOK_TEXT[lang];
  const Icon = TYPE_ICON[mission.type];
  return (
    <li className="rounded-xl border-2 border-kid-ink bg-white px-3 py-2.5">
      <div className="flex flex-wrap items-center gap-1.5 text-[17px]">
        <span className="inline-flex items-center gap-1 rounded-pill bg-kid-ink px-2 py-0.5 text-white">
          <Icon size={14} aria-hidden="true" />
          {m.type[mission.type]}
        </span>
        {mission.near_water && <span className="rounded-pill border-2 border-kid-ink bg-kid-sky px-2 py-0.5">{m.water}</span>}
      </div>
      <p lang="ko" className="mt-1.5 text-[21px] leading-snug">{mission.prompt}</p>
      {mission.hint && (
        <p className="mt-1 text-base text-kid-ink/75">
          {m.hint} · <span lang="ko">{mission.hint}</span>
        </p>
      )}
      {mission.answer && (
        <details className="mt-1.5 text-base">
          <summary className="flex min-h-12 cursor-pointer items-center py-1 underline underline-offset-2">{m.showAnswer}</summary>
          <p>
            {m.answer}: <b lang="ko">{mission.answer}</b>
          </p>
        </details>
      )}
      {/* 사진 미션: 사진을 붙이면 스탬프도 함께 찍혀요(기기에만 저장) */}
      {photo}
      {/* 한 번 찍은 스탬프는 그대로 — 지우기는 수첩의 '처음부터' 단추로만 */}
      <button
        type="button"
        onClick={onDone}
        disabled={done}
        aria-pressed={done}
        className={`mt-2 inline-flex min-h-11 items-center gap-1.5 rounded-pill border-2 border-kid-ink px-4 text-[19px] ${
          done ? "bg-kid-mint" : "bg-kid-orange text-white shadow-pop"
        }`}
      >
        {done ? <Stamp size={18} aria-hidden="true" /> : <Check size={18} aria-hidden="true" />}
        {done ? n.doneAlready : n.done}
      </button>
      {/* 스탬프를 찍었으면 바로 수첩으로 — 배지 · 크루 성장을 그 자리에서 볼 수 있게 */}
      {done && (
        <button type="button" onClick={onOpenNotebook} className="ml-2 mt-2 inline-flex min-h-11 items-center gap-1.5 px-1 text-[19px] underline underline-offset-2">
          <BookOpen size={18} aria-hidden="true" />
          {n.open}
        </button>
      )}
    </li>
  );
}
