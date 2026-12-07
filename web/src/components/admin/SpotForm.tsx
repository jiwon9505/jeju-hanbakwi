"use client";

// 관리자 "여행지 추가 · 수정" 폼 대화상자.
// 보내기 전에 validateSpotForm 으로 빈 제목 · 제주 밖 좌표 등을 먼저 검사하고, 서버 오류도 같은 자리에 띄웁니다.
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { btnOutline, btnPrimary, chip } from "@/components/ui";
import { errorMessage } from "@/lib/api";
import {
  emptySpotForm,
  JEJU_LAT_MAX,
  JEJU_LAT_MIN,
  JEJU_LNG_MAX,
  JEJU_LNG_MIN,
  MAX_THEMES,
  spotToForm,
  toggleTheme,
  validateSpotForm,
  type AdminSpot,
  type SpotFormValues,
} from "@/lib/admin";
import type { Meta } from "@/lib/spots";

const inputClass =
  "w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink outline-none focus:border-primary";

export function SpotForm({
  meta,
  spot,
  onSubmit,
  onClose,
}: {
  meta: Meta;
  spot: AdminSpot | null;
  onSubmit: (values: SpotFormValues) => Promise<void>;
  onClose: () => void;
}) {
  const isEdit = spot !== null;
  const [values, setValues] = useState<SpotFormValues>(() => (spot ? spotToForm(spot) : emptySpotForm()));
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !busy) onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [busy, onClose]);

  function set<K extends keyof SpotFormValues>(field: K, value: SpotFormValues[K]) {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (error) setError(null);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const issue = validateSpotForm(values);
    if (issue) {
      setError(issue);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await onSubmit(values);
      onClose();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="spot-form-title"
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-card border border-line bg-surface p-5 shadow-lg sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 id="spot-form-title" className="text-lg font-bold text-ink">
            {isEdit ? `여행지 수정 (#${spot.id})` : "새 여행지 추가"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="닫기"
            className="rounded-full p-1 text-muted hover:bg-sand hover:text-ink"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {error && (
            <p
              role="alert"
              className="rounded-xl border border-primary/40 bg-kid-coral-light px-3.5 py-2.5 text-sm font-semibold text-primary-dark"
            >
              {error}
            </p>
          )}

          <label className="block space-y-1 text-sm">
            <span className="font-semibold text-ink">이름 (필수)</span>
            <input
              type="text"
              value={values.title}
              onChange={(e) => set("title", e.target.value)}
              placeholder="예: 성산일출봉"
              className={inputClass}
            />
          </label>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block space-y-1 text-sm">
              <span className="font-semibold text-ink">분류 (필수)</span>
              <select
                value={values.category}
                onChange={(e) => set("category", e.target.value)}
                className={inputClass}
              >
                <option value="">고르세요</option>
                {meta.categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1 text-sm">
              <span className="font-semibold text-ink">지역 (필수)</span>
              <select value={values.area} onChange={(e) => set("area", e.target.value)} className={inputClass}>
                <option value="">고르세요</option>
                {meta.areas.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block space-y-1 text-sm">
            <span className="font-semibold text-ink">한 줄 소개</span>
            <input
              type="text"
              value={values.one_liner}
              onChange={(e) => set("one_liner", e.target.value)}
              placeholder="짧은 특징 한 줄"
              className={inputClass}
            />
          </label>

          <label className="block space-y-1 text-sm">
            <span className="font-semibold text-ink">주소</span>
            <input
              type="text"
              value={values.address}
              onChange={(e) => set("address", e.target.value)}
              placeholder="제주특별자치도 ..."
              className={inputClass}
            />
          </label>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block space-y-1 text-sm">
              <span className="font-semibold text-ink">
                위도 ({JEJU_LAT_MIN}~{JEJU_LAT_MAX})
              </span>
              <input
                type="text"
                inputMode="decimal"
                value={values.lat}
                onChange={(e) => set("lat", e.target.value)}
                placeholder="예: 33.4581"
                className={inputClass}
              />
            </label>

            <label className="block space-y-1 text-sm">
              <span className="font-semibold text-ink">
                경도 ({JEJU_LNG_MIN}~{JEJU_LNG_MAX})
              </span>
              <input
                type="text"
                inputMode="decimal"
                value={values.lng}
                onChange={(e) => set("lng", e.target.value)}
                placeholder="예: 126.9426"
                className={inputClass}
              />
            </label>
          </div>

          <div className="space-y-1.5 text-sm">
            <span className="font-semibold text-ink">테마 (최대 {MAX_THEMES}개)</span>
            <div className="flex flex-wrap gap-1.5">
              {meta.themes.map((tag) => {
                const selected = values.theme_tags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => set("theme_tags", toggleTheme(values.theme_tags, tag))}
                    className={chip(selected)}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm text-ink">
            <input
              type="checkbox"
              checked={values.indoor}
              onChange={(e) => set("indoor", e.target.checked)}
              className="h-4 w-4 accent-primary"
            />
            <span>실내 장소예요 (비 오는 날 추천 대상)</span>
          </label>

          <label className="block space-y-1 text-sm">
            <span className="font-semibold text-ink">자세한 소개</span>
            <textarea
              rows={3}
              value={values.overview}
              onChange={(e) => set("overview", e.target.value)}
              placeholder="방문 팁이나 설명을 적어 주세요."
              className={inputClass}
            />
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} disabled={busy} className={btnOutline}>
              취소
            </button>
            <button type="submit" disabled={busy} className={btnPrimary}>
              {busy ? "저장하는 중..." : isEdit ? "수정 저장" : "추가하기"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
