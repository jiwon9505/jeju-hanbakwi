// 불러오는 중 · 결과 없음 · 오류 화면. 서버가 꺼져 있어도 화면이 죽지 않고 안내와 "다시 시도"를 보여 줍니다.
import { AlertCircle, Loader2, SearchX } from "lucide-react";
import { btnOutline } from "./ui";

export function Loading({ label = "목록을 불러오는 중이에요..." }: { label?: string }) {
  return (
    <div role="status" className="flex flex-col items-center justify-center gap-3 rounded-card border border-line bg-surface px-6 py-12 text-center">
      <Loader2 size={28} className="animate-spin text-primary" aria-hidden="true" />
      <p className="text-sm text-muted">{label}</p>
    </div>
  );
}

export function Empty({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-card border border-line bg-surface px-6 py-12 text-center">
      <SearchX size={28} className="text-muted" aria-hidden="true" />
      <p className="text-base font-bold text-ink">{title}</p>
      {hint && <p className="text-sm text-muted">{hint}</p>}
    </div>
  );
}

export function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center justify-center gap-3 rounded-card border border-line bg-surface px-6 py-8 text-center">
      <AlertCircle size={26} className="text-kid-red" aria-hidden="true" />
      <p className="text-sm font-semibold text-ink">목록을 불러오지 못했어요</p>
      <p className="text-xs text-muted">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className={btnOutline}>
          다시 시도
        </button>
      )}
    </div>
  );
}
