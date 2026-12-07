"use client";

// 관광지 탐색 화면(/explore): 검색 · 필터 · 커서 기반 "더 보기" 목록.
// 필터 상태는 주소 쿼리(?q=&theme=&area=&category=&indoor=)와 맞춥니다.
import { Suspense, useMemo } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { MoreButton } from "@/components/MoreButton";
import { SearchBar } from "@/components/SearchBar";
import { SpotCard } from "@/components/SpotCard";
import { Empty, ErrorBox, Loading } from "@/components/StateViews";
import { chip } from "@/components/ui";
import { useMeta } from "@/hooks/useMeta";
import { useSpotSearch } from "@/hooks/useSpotSearch";
import { BRAND } from "@/lib/brand";
import { exploreHref, hasActiveFilter, parseExploreQuery } from "@/lib/spots";

function FilterSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <label className="flex items-center gap-2 text-sm text-muted">
      <span className="shrink-0">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label={label}
        className="rounded-pill border border-line bg-surface px-3 py-1.5 text-sm text-ink outline-none focus:border-primary"
      >
        <option value="">전체</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

function ExploreContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryString = searchParams.toString();

  // 주소 쿼리가 실제로 바뀔 때만 새 filters 객체를 만들어 불필요한 재요청을 막습니다.
  const state = useMemo(() => parseExploreQuery(new URLSearchParams(queryString)), [queryString]);
  const meta = useMeta();
  const { list: current, hasMore, moreBusy, loadMore, reload } = useSpotSearch(state.filters, state.size);

  function update(changes: Record<string, string>) {
    router.replace(exploreHref(pathname, state, changes), { scroll: false });
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col gap-5 px-4 py-6 sm:px-6 sm:py-8">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-secondary hover:underline">
            <ArrowLeft size={16} aria-hidden="true" />
            {BRAND.name} 홈으로
          </Link>
          <h1 className="text-2xl font-bold text-ink">제주 관광지 둘러보기</h1>
          <p className="text-sm text-muted">검색하거나 조건을 고르면 필요한 만큼만 나눠서 불러와요.</p>
        </div>
      </header>

      <SearchBar key={state.q} defaultValue={state.q} onSearch={(text) => update({ q: text })} />

      {meta && meta.themes.length > 0 && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="테마">
          {meta.themes.map((theme) => (
            <button
              key={theme}
              type="button"
              aria-pressed={state.theme === theme}
              onClick={() => update({ theme: state.theme === theme ? "" : theme })}
              className={chip(state.theme === theme)}
            >
              {theme}
            </button>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <FilterSelect label="지역" value={state.area} options={meta?.areas ?? []} onChange={(v) => update({ area: v })} />
        <FilterSelect
          label="분류"
          value={state.category}
          options={meta?.categories ?? []}
          onChange={(v) => update({ category: v })}
        />
        <div className="flex flex-wrap gap-2" role="group" aria-label="실내 실외">
          {[
            { label: "전체", value: "" },
            { label: "실내", value: "true" },
            { label: "실외", value: "false" },
          ].map((option) => (
            <button
              key={option.label}
              type="button"
              aria-pressed={state.indoorText === option.value}
              onClick={() => update({ indoor: option.value })}
              className={chip(state.indoorText === option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
        {hasActiveFilter(state.filters) && (
          <button
            type="button"
            onClick={() => update({ q: "", theme: "", area: "", category: "", indoor: "" })}
            className="text-sm text-muted underline hover:text-ink"
          >
            필터 지우기
          </button>
        )}
      </div>

      {current === null ? (
        <Loading />
      ) : current.error && current.items.length === 0 ? (
        <ErrorBox message={current.error} onRetry={reload} />
      ) : current.items.length === 0 ? (
        <Empty title="조건에 맞는 관광지가 없어요" hint="검색어나 필터를 바꿔 보세요." />
      ) : (
        <>
          <p className="text-sm text-muted">
            {current.total !== null
              ? `총 ${current.total}곳 중 ${current.items.length}곳을 보여 드려요`
              : `${current.items.length}곳을 보여 드려요`}
          </p>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {current.items.map((spot) => (
              <SpotCard key={spot.id} spot={spot} />
            ))}
          </div>

          {current.error && <ErrorBox message={current.error} onRetry={loadMore} />}

          {/* next_cursor 가 null 이면 MoreButton 이 아무것도 그리지 않습니다 */}
          <MoreButton hasMore={hasMore} busy={moreBusy} onMore={loadMore} />
        </>
      )}
    </main>
  );
}

export default function ExplorePage() {
  return (
    <Suspense fallback={<main className="mx-auto max-w-5xl px-4 py-8"><Loading /></main>}>
      <ExploreContent />
    </Suspense>
  );
}
