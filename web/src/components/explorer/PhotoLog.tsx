"use client";

// 관찰 사진 기록 — 사진 미션 안의 '사진 찍기 / 고르기'(PhotoMission)와 수첩 속 사진 모음(PhotoAlbum).
// 사진은 이 기기(IndexedDB)에만 저장하고 서버로 보내지 않아요. 한 장 지우기 · 모두 지우기 모두 한 번 더 묻습니다.
// 저장 · 지우기 · 불러오기는 hooks/usePhotos.ts, 목록 계산은 lib/photo-log.ts.
import { useState, type ChangeEvent } from "react";
import { Camera, ShieldCheck, Trash2 } from "lucide-react";
import { removeAllPhotos, removePhoto, takePhoto, usePhotoUrl, useReconcilePhotos } from "@/hooks/usePhotos";
import { useProgress } from "@/hooks/useProgress";
import type { Lang } from "@/lib/explorer-types";
import { PHOTO_TEXT, photoEntries } from "@/lib/photo-log";
import type { Stamp } from "@/lib/progress";

const pill = "inline-flex min-h-11 items-center gap-1.5 rounded-pill border-2 border-kid-ink px-4 text-[15px]";

/** 두 안내: 얼굴이 나오지 않게 · 이 기기에만 */
export function PhotoNotes({ lang }: { lang: Lang }) {
  const t = PHOTO_TEXT[lang];
  return (
    <ul className="flex flex-col gap-0.5 text-[14px]">
      <li>🙈 {t.noFace}</li>
      <li className="flex items-start gap-1">
        <ShieldCheck size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
        {t.deviceOnly}
      </li>
    </ul>
  );
}

function PhotoThumb({ lang, missionId, savedAt, name }: { lang: Lang; missionId: string; savedAt: number; name: string }) {
  const t = PHOTO_TEXT[lang];
  const v = usePhotoUrl(missionId, savedAt);
  const box = "flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-xl border-2 border-kid-ink bg-kid-sky text-center text-[14px]";
  if (v.status === "ready" && v.url) {
    return (
      <div className={box}>
        {/* 기기 안 사진(blob: 주소)이라 next/image 의 서버 최적화를 쓸 수 없어요 */}
        <img src={v.url} alt={t.alt(name)} className="h-full w-full object-cover" />
      </div>
    );
  }
  return (
    <div role="status" className={`${box} px-2`}>
      {v.status === "missing" ? `📭 ${t.missing}` : v.status === "error" ? `⚠️ ${t.loadError}` : "🫧 …"}
    </div>
  );
}

/** 지우기 전에 한 번 더 묻는 작은 상자 */
function ConfirmBox({ lang, ask, onYes, onNo }: { lang: Lang; ask: string; onYes: () => void; onNo: () => void }) {
  const t = PHOTO_TEXT[lang];
  return (
    <div role="alertdialog" aria-label={ask} className="mt-2 rounded-xl border-2 border-kid-ink bg-kid-coral-light p-3">
      <p className="text-[15px]">{ask}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <button type="button" onClick={onYes} className={`${pill} bg-kid-ink text-white`}>{t.yes}</button>
        <button type="button" onClick={onNo} className={`${pill} bg-white`}>{t.no}</button>
      </div>
    </div>
  );
}

/** 사진 한 장 지우기(묻고 나서) */
function RemoveOne({ lang, missionId }: { lang: Lang; missionId: string }) {
  const t = PHOTO_TEXT[lang];
  const [asking, setAsking] = useState(false);
  const [failed, setFailed] = useState(false);
  if (asking) {
    return (
      <ConfirmBox
        lang={lang}
        ask={t.removeAsk}
        onNo={() => setAsking(false)}
        onYes={async () => {
          setAsking(false);
          setFailed(!(await removePhoto(missionId)));
        }}
      />
    );
  }
  return (
    <>
      <button type="button" onClick={() => setAsking(true)} className={`${pill} mt-2 bg-white`}>
        <Trash2 size={16} aria-hidden="true" />
        {t.remove}
      </button>
      {failed && <p role="alert" className="mt-1 text-[14px]">⚠️ {t.removeError}</p>}
    </>
  );
}

type MissionProps = { lang: Lang; missionId: string; stamp: Stamp; savedAt: number | undefined };

/** 사진 미션 칸: 안내 → (붙인 사진 · 지우기) → 찍기 / 고르기 */
export function PhotoMission({ lang, missionId, stamp, savedAt }: MissionProps) {
  const t = PHOTO_TEXT[lang];
  const [state, setState] = useState<"idle" | "saving" | "ok" | "not-image" | "error">("idle");

  async function onPick(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ""; // 같은 사진을 다시 골라도 바뀜이 일어나게
    if (!file) return;
    setState("saving");
    setState(await takePhoto(missionId, stamp, file));
  }

  return (
    <div className="mt-2 rounded-xl border-2 border-dashed border-kid-ink/60 bg-kid-yellow-light px-3 py-2">
      <PhotoNotes lang={lang} />
      {savedAt !== undefined && (
        <div className="mt-2 max-w-[260px]">
          <PhotoThumb lang={lang} missionId={missionId} savedAt={savedAt} name={stamp.name} />
          <RemoveOne lang={lang} missionId={missionId} />
        </div>
      )}
      {/* 휴대폰에서는 capture 로 뒤 카메라가 바로 열리고, 컴퓨터에서는 파일 고르기가 열려요 */}
      <label className={`${pill} mt-2 cursor-pointer bg-kid-blue text-white shadow-pop focus-within:outline-2 focus-within:outline-offset-2`}>
        <Camera size={18} aria-hidden="true" />
        {savedAt !== undefined ? t.retake : t.take}
        <input type="file" accept="image/*" capture="environment" onChange={onPick} disabled={state === "saving"} className="sr-only" />
      </label>
      {state !== "idle" && (
        <p role={state === "error" || state === "not-image" ? "alert" : "status"} className="mt-1.5 text-[14px]">
          {state === "saving" ? `🫧 ${t.saving}` : state === "ok" ? `📸 ${t.saved}` : state === "not-image" ? `⚠️ ${t.notImage}` : `⚠️ ${t.saveError}`}
        </p>
      )}
    </div>
  );
}

/** 탐험 수첩 속 '관찰 사진' — 최근 사진부터, 한 장 · 모두 지우기 */
export function PhotoAlbum({ lang }: { lang: Lang }) {
  const t = PHOTO_TEXT[lang];
  const p = useProgress();
  const list = photoEntries(p);
  const [asking, setAsking] = useState(false);
  const [failed, setFailed] = useState(false);
  useReconcilePhotos();

  return (
    <section aria-labelledby="nb-photos">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 id="nb-photos" className="font-display text-xl">{t.title}</h3>
        <span className="text-[15px]">{t.count(list.length)}</span>
      </div>
      <PhotoNotes lang={lang} />
      {list.length === 0 ? (
        <p className="mt-2 rounded-xl border-2 border-dashed border-kid-ink/60 px-3 py-3 text-base">📷 {t.empty}</p>
      ) : (
        <>
          <ul className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {list.map((e) => (
              <li key={e.missionId} className="flex flex-col">
                <PhotoThumb lang={lang} missionId={e.missionId} savedAt={e.savedAt} name={e.name} />
                <span lang="ko" className="mt-1 text-[15px]">{e.name}</span>
                <RemoveOne lang={lang} missionId={e.missionId} />
              </li>
            ))}
          </ul>
          {asking ? (
            <ConfirmBox
              lang={lang}
              ask={t.removeAllAsk(list.length)}
              onNo={() => setAsking(false)}
              onYes={async () => {
                setAsking(false);
                setFailed(!(await removeAllPhotos()));
              }}
            />
          ) : (
            <button type="button" onClick={() => setAsking(true)} className={`${pill} mt-3 bg-white`}>
              <Trash2 size={16} aria-hidden="true" />
              {t.removeAll}
            </button>
          )}
          {failed && <p role="alert" className="mt-1 text-[14px]">⚠️ {t.removeError}</p>}
        </>
      )}
    </section>
  );
}
