"use client";

// 관리자 화면(/admin): 로그인 · 관리자 권한 확인 → "사용자" / "여행지" 탭.
// 화면에서 막는 것은 안내일 뿐이고, 진짜 권한 검사는 서버(ADMIN_EMAILS → 403)가 합니다.
import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, LogOut, Plus, ShieldAlert } from "lucide-react";
import { MoreButton } from "@/components/MoreButton";
import { SearchBar } from "@/components/SearchBar";
import { Empty, ErrorBox, Loading } from "@/components/StateViews";
import { AdminAiPanel } from "@/components/admin/AdminAiPanel";
import { AdminCoastTable } from "@/components/admin/AdminCoastTable";
import { AdminSpotTable } from "@/components/admin/AdminSpotTable";
import { AdminUserTable } from "@/components/admin/AdminUserTable";
import { CoastSpotForm } from "@/components/admin/CoastSpotForm";
import { SpotForm } from "@/components/admin/SpotForm";
import { btnOutline, btnPrimary, chip } from "@/components/ui";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import { useAdminCoastSpots } from "@/hooks/useAdminCoastSpots";
import { useAdminSpots } from "@/hooks/useAdminSpots";
import { useAdminUsers } from "@/hooks/useAdminUsers";
import { useMeta } from "@/hooks/useMeta";
import type { AdminSpot, HiddenFilter } from "@/lib/admin";
import { COAST_REGION_LABELS, type AdminCoastSpot } from "@/lib/adminCoast";
import { BRAND } from "@/lib/brand";
import { parsePageSize } from "@/lib/spots";

function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col gap-5 px-4 py-6 sm:px-6 sm:py-8">
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <Link href="/" className="inline-flex items-center gap-1.5 font-semibold text-secondary hover:underline">
          <ArrowLeft size={16} aria-hidden="true" />
          {BRAND.name} 홈
        </Link>
        <Link href="/explore" className="font-semibold text-muted hover:text-ink hover:underline">
          관광지 둘러보기
        </Link>
      </div>
      {children}
    </main>
  );
}

function LoginGate({
  supabaseConfigured,
  errorText,
  onGoogleLogin,
  onTokenLogin,
}: {
  supabaseConfigured: boolean;
  errorText: string | null;
  onGoogleLogin: () => void;
  onTokenLogin: (token: string) => void;
}) {
  const [tokenInput, setTokenInput] = useState("");

  return (
    <section className="mx-auto my-6 w-full max-w-md space-y-5 rounded-card border border-line bg-surface p-6 text-center shadow-sm">
      <ShieldAlert size={34} className="mx-auto text-primary" aria-hidden="true" />
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-ink">관리자 로그인</h1>
        <p className="text-sm text-muted">
          관리자 화면을 보려면 먼저 로그인해 주세요. 관리자 여부는 서버(ADMIN_EMAILS)가 확인합니다.
        </p>
      </div>

      {errorText && (
        <p role="alert" className="rounded-xl bg-kid-coral-light px-3 py-2 text-xs font-semibold text-primary-dark">
          {errorText}
        </p>
      )}

      {supabaseConfigured ? (
        <button type="button" onClick={onGoogleLogin} className={`${btnPrimary} w-full`}>
          구글 계정으로 로그인
        </button>
      ) : (
        <p className="rounded-xl bg-sand px-3 py-2 text-xs text-muted">
          현재 Supabase 구글 로그인 설정이 비어 있어요. 아래 로컬 확인용 토큰으로 로그인할 수 있습니다.
        </p>
      )}

      <form
        onSubmit={(event) => {
          event.preventDefault();
          onTokenLogin(tokenInput);
        }}
        className="space-y-2 border-t border-line pt-4 text-left"
      >
        <label className="block space-y-1 text-xs text-muted">
          <span>액세스 토큰으로 로그인 (로컬 개발 · 테스트용)</span>
          <input
            type="password"
            value={tokenInput}
            onChange={(e) => setTokenInput(e.target.value)}
            placeholder="예: local-dev-token"
            className="w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink outline-none focus:border-primary"
          />
        </label>
        <button type="submit" disabled={!tokenInput.trim()} className={`${btnOutline} w-full`}>
          토큰으로 로그인
        </button>
      </form>
    </section>
  );
}

// ---------------------------------------------------------------- 사용자 탭

function UsersTab({ token, myId, size }: { token: string; myId: string; size: number }) {
  const [q, setQ] = useState("");
  const users = useAdminUsers(token, q, size);
  const list = users.list;

  return (
    <section className="space-y-4" aria-label="사용자 관리">
      <SearchBar key={q} defaultValue={q} onSearch={setQ} placeholder="이메일 일부로 찾기" label="사용자 이메일 검색" />

      {list === null ? (
        <Loading label="사용자 목록을 불러오는 중이에요..." />
      ) : list.error && list.items.length === 0 ? (
        <ErrorBox message={list.error} onRetry={users.reload} />
      ) : list.items.length === 0 ? (
        <Empty title="조건에 맞는 사용자가 없어요" hint={q ? "검색어를 바꿔 보세요." : undefined} />
      ) : (
        <>
          {users.actionError && (
            <p
              role="alert"
              className="rounded-xl border border-primary/40 bg-kid-coral-light px-3.5 py-2.5 text-sm font-semibold text-primary-dark"
            >
              {users.actionError}
            </p>
          )}
          <AdminUserTable users={list.items} myId={myId} busyId={users.busyId} onSuspend={users.setSuspended} />
          {list.error && <ErrorBox message={list.error} onRetry={users.loadMore} />}
          <MoreButton hasMore={users.hasMore} busy={users.moreBusy} onMore={users.loadMore} />
        </>
      )}
    </section>
  );
}

// ---------------------------------------------------------------- 여행지 탭

const HIDDEN_OPTIONS: { label: string; value: HiddenFilter }[] = [
  { label: "전체", value: "" },
  { label: "보이는 곳", value: "false" },
  { label: "숨긴 곳", value: "true" },
];

function SpotsTab({ token, size }: { token: string; size: number }) {
  const [q, setQ] = useState("");
  const [hidden, setHidden] = useState<HiddenFilter>("");
  const [editing, setEditing] = useState<AdminSpot | "new" | null>(null);
  const spots = useAdminSpots(token, q, hidden, size);
  const meta = useMeta();
  const list = spots.list;

  return (
    <section className="space-y-4" aria-label="여행지 관리">
      <SearchBar key={q} defaultValue={q} onSearch={setQ} placeholder="여행지 이름이나 한 줄 소개로 찾기" label="여행지 검색" />

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex flex-wrap gap-2" role="group" aria-label="숨김 상태 보기">
          {HIDDEN_OPTIONS.map((option) => (
            <button
              key={option.label}
              type="button"
              aria-pressed={hidden === option.value}
              onClick={() => setHidden(option.value)}
              className={chip(hidden === option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          disabled={!meta}
          onClick={() => setEditing("new")}
          className={`${btnPrimary} ml-auto gap-1.5`}
        >
          <Plus size={16} aria-hidden="true" />
          여행지 추가
        </button>
      </div>

      {list === null ? (
        <Loading label="여행지 목록을 불러오는 중이에요..." />
      ) : list.error && list.items.length === 0 ? (
        <ErrorBox message={list.error} onRetry={spots.reload} />
      ) : list.items.length === 0 ? (
        <Empty title="조건에 맞는 여행지가 없어요" hint="검색어나 보기 필터를 바꿔 보세요." />
      ) : (
        <>
          {list.total !== null && (
            <p className="text-sm text-muted">
              전체 {list.total}곳 중 {list.items.length}곳을 보여 드려요 (숨긴 곳 포함)
            </p>
          )}
          {spots.actionError && (
            <p
              role="alert"
              className="rounded-xl border border-primary/40 bg-kid-coral-light px-3.5 py-2.5 text-sm font-semibold text-primary-dark"
            >
              {spots.actionError}
            </p>
          )}
          <AdminSpotTable
            spots={list.items}
            busyId={spots.busyId}
            onEdit={(spot) => setEditing(spot)}
            onSetHidden={spots.setHidden}
          />
          {list.error && <ErrorBox message={list.error} onRetry={spots.loadMore} />}
          <MoreButton hasMore={spots.hasMore} busy={spots.moreBusy} onMore={spots.loadMore} />
        </>
      )}

      {editing !== null && meta && (
        <SpotForm
          key={editing === "new" ? "new" : editing.id}
          meta={meta}
          spot={editing === "new" ? null : editing}
          onSubmit={(values) => spots.saveSpot(editing === "new" ? null : editing, values)}
          onClose={() => setEditing(null)}
        />
      )}
    </section>
  );
}

// ---------------------------------------------------------------- 해안 명소 탭 (꼬마 탐험대)

function CoastSpotsTab({ token, size }: { token: string; size: number }) {
  const [q, setQ] = useState("");
  const [region, setRegion] = useState("");
  const [hidden, setHidden] = useState<HiddenFilter>("");
  const [editing, setEditing] = useState<AdminCoastSpot | "new" | null>(null);
  const spots = useAdminCoastSpots(token, q, region, hidden, size);
  const meta = useMeta();
  const list = spots.list;

  return (
    <section className="space-y-4" aria-label="해안 명소 관리">
      <SearchBar
        key={q}
        defaultValue={q}
        onSearch={setQ}
        placeholder="해안 명소 이름 · 동네 · 소개로 찾기"
        label="해안 명소 검색"
      />

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex flex-wrap gap-2" role="group" aria-label="숨김 상태 보기">
          {HIDDEN_OPTIONS.map((option) => (
            <button
              key={option.label}
              type="button"
              aria-pressed={hidden === option.value}
              onClick={() => setHidden(option.value)}
              className={chip(hidden === option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>

        <select
          value={region}
          onChange={(event) => setRegion(event.target.value)}
          aria-label="해안 권역"
          className="rounded-pill border border-line bg-surface px-3 py-2 text-sm text-ink outline-none focus:border-primary"
        >
          <option value="">전체 권역</option>
          {(meta?.regions ?? ["east", "west", "south", "north"]).map((item) => (
            <option key={item} value={item}>
              {COAST_REGION_LABELS[item] ?? item}
            </option>
          ))}
        </select>

        <button
          type="button"
          disabled={!meta}
          onClick={() => setEditing("new")}
          className={`${btnPrimary} ml-auto gap-1.5`}
        >
          <Plus size={16} aria-hidden="true" />
          해안 명소 추가
        </button>
      </div>

      {list === null ? (
        <Loading label="해안 명소 목록을 불러오는 중이에요..." />
      ) : list.error && list.items.length === 0 ? (
        <ErrorBox message={list.error} onRetry={spots.reload} />
      ) : list.items.length === 0 ? (
        <Empty title="조건에 맞는 해안 명소가 없어요" hint="검색어나 권역 · 보기 필터를 바꿔 보세요." />
      ) : (
        <>
          {list.total !== null && (
            <p className="text-sm text-muted">
              전체 {list.total}곳 중 {list.items.length}곳을 보여 드려요 (숨긴 곳 포함)
            </p>
          )}
          {spots.actionError && (
            <p
              role="alert"
              className="rounded-xl border border-primary/40 bg-kid-coral-light px-3.5 py-2.5 text-sm font-semibold text-primary-dark"
            >
              {spots.actionError}
            </p>
          )}
          <AdminCoastTable
            spots={list.items}
            busyId={spots.busyId}
            onEdit={(spot) => setEditing(spot)}
            onSetHidden={spots.setHidden}
          />
          {list.error && <ErrorBox message={list.error} onRetry={spots.loadMore} />}
          <MoreButton hasMore={spots.hasMore} busy={spots.moreBusy} onMore={spots.loadMore} />
        </>
      )}

      {editing !== null && meta && (
        <CoastSpotForm
          key={editing === "new" ? "new" : editing.id}
          meta={meta}
          spot={editing === "new" ? null : editing}
          onSubmit={(values) => spots.saveCoastSpot(editing === "new" ? null : editing, values)}
          onClose={() => setEditing(null)}
        />
      )}
    </section>
  );
}

// ---------------------------------------------------------------- 전체 조립

function AdminContent() {
  const searchParams = useSearchParams();
  const size = parsePageSize(searchParams.get("size"));
  const auth = useAdminAuth();
  const [tab, setTab] = useState<"coast" | "spots" | "users">("coast");
  // AI 초안을 적용하면 아래 목록 탭이 즉시 최신 DB 상태로 다시 불러와지게 합니다.
  const [refreshTick, setRefreshTick] = useState(0);

  if (!auth.ready || auth.meLoading) {
    return (
      <AdminShell>
        <Loading label="권한을 확인하는 중이에요..." />
      </AdminShell>
    );
  }

  if (!auth.token || auth.meStatus === 401) {
    return (
      <AdminShell>
        <LoginGate
          supabaseConfigured={auth.supabaseConfigured}
          errorText={auth.meStatus === 401 ? auth.meError : null}
          onGoogleLogin={auth.signInWithGoogle}
          onTokenLogin={auth.loginWithToken}
        />
      </AdminShell>
    );
  }

  if (!auth.me) {
    return (
      <AdminShell>
        <ErrorBox message={auth.meError ?? "내 정보를 불러오지 못했어요."} onRetry={auth.reloadMe} />
      </AdminShell>
    );
  }

  if (!auth.me.is_admin) {
    return (
      <AdminShell>
        <section className="mx-auto my-6 w-full max-w-md space-y-4 rounded-card border border-line bg-surface p-6 text-center shadow-sm">
          <ShieldAlert size={34} className="mx-auto text-primary" aria-hidden="true" />
          <h1 className="text-xl font-bold text-ink">관리자 권한이 없어요</h1>
          <p className="text-sm text-muted">
            {auth.me.email ?? "현재 계정"} 은 관리자로 등록되어 있지 않습니다. 서버의 ADMIN_EMAILS 에 등록된 계정으로
            로그인해 주세요.
          </p>
          <button type="button" onClick={auth.signOut} className={btnOutline}>
            다른 계정으로 로그인
          </button>
        </section>
      </AdminShell>
    );
  }

  return (
    <AdminShell>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-ink">관리자 모드</h1>
          <p className="text-sm text-muted">
            {auth.me.email ?? "관리자"} · 사용자는 정지/해제, 여행지는 삭제 대신 숨김/다시 보이기로 관리합니다.
          </p>
        </div>
        <button type="button" onClick={auth.signOut} className={`${btnOutline} gap-1.5`}>
          <LogOut size={15} aria-hidden="true" />
          로그아웃
        </button>
      </header>

      <AdminAiPanel token={auth.token} onApplied={() => setRefreshTick((n) => n + 1)} />

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="관리자 탭">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "coast"}
          onClick={() => setTab("coast")}
          className={chip(tab === "coast")}
        >
          해안 명소
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "spots"}
          onClick={() => setTab("spots")}
          className={chip(tab === "spots")}
        >
          일반 관광지
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "users"}
          onClick={() => setTab("users")}
          className={chip(tab === "users")}
        >
          사용자
        </button>
      </div>

      {tab === "coast" ? (
        <CoastSpotsTab key={`coast-${refreshTick}`} token={auth.token} size={size} />
      ) : tab === "spots" ? (
        <SpotsTab key={`spots-${refreshTick}`} token={auth.token} size={size} />
      ) : (
        <UsersTab key={`users-${refreshTick}`} token={auth.token} myId={auth.me.id} size={size} />
      )}
    </AdminShell>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<AdminShell><Loading /></AdminShell>}>
      <AdminContent />
    </Suspense>
  );
}
