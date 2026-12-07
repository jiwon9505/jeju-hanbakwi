"use client";

// 관리자 "해안 명소 추가 · 수정" 폼 대화상자.
// 꼬마 탐험대 운영자가 아이와 지킬 것(kid_tip) · 주의 문구(caution) · 공식 안내 링크(official_url)를 직접 고칠 수 있습니다.
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { btnOutline, btnPrimary } from "@/components/ui";
import { errorMessage } from "@/lib/api";
import { JEJU_LAT_MAX, JEJU_LAT_MIN, JEJU_LNG_MAX, JEJU_LNG_MIN } from "@/lib/admin";
import {
  COAST_KIND_LABELS,
  COAST_REGION_LABELS,
  coastSpotToForm,
  emptyCoastForm,
  validateCoastForm,
  type AdminCoastSpot,
  type CoastFormValues,
} from "@/lib/adminCoast";
import type { Meta } from "@/lib/spots";

const inputClass =
  "w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink outline-none focus:border-primary";

export function CoastSpotForm({
  meta,
  spot,
  onSubmit,
  onClose,
}: {
  meta: Meta;
  spot: AdminCoastSpot | null;
  onSubmit: (values: CoastFormValues) => Promise<void>;
  onClose: () => void;
}) {
  const isEdit = spot !== null;
  const [values, setValues] = useState<CoastFormValues>(() => (spot ? coastSpotToForm(spot) : emptyCoastForm()));
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !busy) onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [busy, onClose]);

  function set<K extends keyof CoastFormValues>(field: K, value: CoastFormValues[K]) {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (error) setError(null);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const issue = validateCoastForm(values);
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
      aria-labelledby="coast-form-title"
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-card border border-line bg-surface p-5 shadow-lg sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 id="coast-form-title" className="text-lg font-bold text-ink">
            {isEdit ? `해안 명소 수정 (${spot.id})` : "새 해안 명소 추가"}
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
            <span className="font-semibold text-ink">명소 이름 (필수)</span>
            <input
              type="text"
              value={values.name}
              onChange={(e) => set("name", e.target.value)}
              placeholder="예: 김녕해수욕장"
              className={inputClass}
            />
          </label>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block space-y-1 text-sm">
              <span className="font-semibold text-ink">권역 (필수)</span>
              <select value={values.region} onChange={(e) => set("region", e.target.value)} className={inputClass}>
                <option value="">고르세요</option>
                {meta.regions.map((item) => (
                  <option key={item} value={item}>
                    {COAST_REGION_LABELS[item] ?? item}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1 text-sm">
              <span className="font-semibold text-ink">종류 (필수)</span>
              <select value={values.kind} onChange={(e) => set("kind", e.target.value)} className={inputClass}>
                <option value="">고르세요</option>
                {meta.kinds.map((item) => (
                  <option key={item} value={item}>
                    {COAST_KIND_LABELS[item] ?? item}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block space-y-1 text-sm">
            <span className="font-semibold text-ink">동네 · 위치</span>
            <input
              type="text"
              value={values.area}
              onChange={(e) => set("area", e.target.value)}
              placeholder="예: 제주시 구좌읍"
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
                placeholder="예: 33.557"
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
                placeholder="예: 126.759"
                className={inputClass}
              />
            </label>
          </div>

          <label className="block space-y-1 text-sm">
            <span className="font-semibold text-ink">아이와 지킬 것 한 줄 (kid_tip)</span>
            <input
              type="text"
              value={values.kid_tip}
              onChange={(e) => set("kid_tip", e.target.value)}
              placeholder="예: 바위 위로 올라가지 말고 난간 안에서 봐요."
              className={inputClass}
            />
          </label>

          <label className="block space-y-1 text-sm">
            <span className="font-semibold text-ink">현장 주의 문구 (선택, 비우면 지움)</span>
            <input
              type="text"
              value={values.caution}
              onChange={(e) => set("caution", e.target.value)}
              placeholder="예: 파도가 센 날에는 방파제 접근 금지"
              className={inputClass}
            />
          </label>

          <label className="block space-y-1 text-sm">
            <span className="font-semibold text-ink">공식 안내 링크 (선택, https://)</span>
            <input
              type="url"
              value={values.official_url}
              onChange={(e) => set("official_url", e.target.value)}
              placeholder="https://www.visitjeju.net/..."
              className={inputClass}
            />
          </label>

          <label className="block space-y-1 text-sm">
            <span className="font-semibold text-ink">소개 글</span>
            <textarea
              rows={3}
              value={values.overview}
              onChange={(e) => set("overview", e.target.value)}
              placeholder="해안 명소 특징을 짧게 적어 주세요."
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
