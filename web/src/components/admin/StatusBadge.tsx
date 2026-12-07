// 상태 표시 작은 배지. warn=true 면 정지 · 숨김(주황 강조), false 면 정상 · 보임(바다 틸).
export function StatusBadge({ warn, children }: { warn: boolean; children: React.ReactNode }) {
  return (
    <span
      className={`inline-flex items-center rounded-pill px-2.5 py-0.5 text-xs font-semibold ${
        warn ? "bg-kid-coral-light text-primary-dark" : "bg-kid-mint-light text-secondary"
      }`}
    >
      {children}
    </span>
  );
}
