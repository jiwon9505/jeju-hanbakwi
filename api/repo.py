"""DB(Supabase)에 묻고 답을 받아 오는 곳. (저장소 패턴)

서버의 다른 파일은 DB 를 직접 만지지 않고 여기 있는 함수만 부릅니다.
=> DB 가 바뀌어도 이 파일만 고치면 되고, 테스트에서는 가짜(tests/fakes.py)로 바꿔 끼울 수 있습니다.

다른 파일이 기대하는 함수는 아래가 전부입니다. 가짜 DB 도 이 이름과 모양만 맞추면 됩니다.
  list_spots(q, theme, area, category, indoor, after_id, size, include_hidden, hidden) → (목록, 전체 개수 또는 None)
  get_spot(spot_id, include_hidden) → 한 곳 또는 None
  add_spot(row) / update_spot(spot_id, changes) → 한 곳 또는 None
  is_suspended(user_id) / list_users(q, before_no, size) / set_suspended(user_id, suspended)
  list_coast_spots(q, region, kind, after_id, size, include_hidden, hidden) → (해안 명소 목록, 전체 개수 또는 None)
  get_coast_spot(spot_id, include_hidden) → 해안 명소 한 곳 또는 None
  add_coast_spot(row) / update_coast_spot(spot_id, changes) → 한 곳 또는 None
  list_sea_life(taxon, region, season) → (마을어장 생물 요약 목록, 전체 개수)
  list_missions(spot_id, age) → 탐험 미션 목록 (순서는 services/missions.py 가 정함)
"""

import re
from functools import lru_cache

from postgrest.exceptions import APIError
from supabase import Client, create_client

from config import settings


@lru_cache
def get_client() -> Client:
    """Supabase 연결은 한 번만 만들어 계속 씁니다."""
    if not settings.supabase_url or not settings.supabase_service_role_key:
        raise RuntimeError("api/.env 에 SUPABASE_URL 과 SUPABASE_SERVICE_ROLE_KEY 를 넣어 주세요.")
    return create_client(settings.supabase_url, settings.supabase_service_role_key)


def clean_email_word(q: str) -> str:
    """이메일 검색어에는 @ . _ - 까지만 더 허용합니다."""
    return re.sub(r"[^0-9A-Za-z@._\-]", "", q).strip()[:50]


def clean_search_word(q: str) -> str:
    """검색어에서 필터 문법에 쓰이는 기호를 지웁니다. (검색어로 필터를 조작하지 못하게)"""
    return re.sub(r"[^0-9A-Za-z가-힣ㄱ-ㅎ·\- ]", "", q).strip()[:30]


class SupabaseRepo:
    def __init__(self, client: Client):
        self.db = client

    # ---------- 관광지 ----------
    def list_spots(
        self,
        q=None,
        theme=None,
        area=None,
        category=None,
        indoor=None,
        after_id=None,
        size=20,
        include_hidden=False,
        hidden=None,
    ):
        """조건에 맞는 관광지를 번호(id) 작은 순으로 돌려줍니다. → (목록, 전체 개수 또는 None)

        after_id 는 커서입니다. 주면 "그 번호 다음부터" size 개를 가져옵니다.
        전체 개수는 첫 묶음(after_id 없음)에서만 셉니다. 이어지는 묶음에서는 None 입니다.
        """
        first = after_id is None
        query = self.db.table("spots").select("*", count="exact" if first else None)
        word = clean_search_word(q) if q else ""
        if word:
            # 이름 또는 한 줄 소개에 검색어가 들어 있는 것 (* 는 "아무 글자")
            query = query.or_(f"title.ilike.*{word}*,one_liner.ilike.*{word}*")
        if theme:
            query = query.contains("theme_tags", [theme])
        if area:
            query = query.eq("area", area)
        if category:
            query = query.eq("category", category)
        if indoor is not None:
            query = query.eq("indoor", indoor)
        if not include_hidden:
            query = query.eq("hidden", False)  # 일반 목록에서는 숨긴 여행지를 뺍니다
        elif hidden is not None:
            query = query.eq("hidden", hidden)
        if not first:
            query = query.gt("id", after_id)
        result = query.order("id").limit(size).execute()
        return result.data, (result.count or 0) if first else None

    def list_kid_spots(self, themes):
        """테마(theme_tags)가 하나라도 겹치고 위치가 있는 관광지(숨긴 곳 제외). 플래너의 '가까운 어린이 갈 곳'용 → 목록"""
        columns = "id,title,category,lat,lng,indoor,theme_tags"
        result = (
            self.db.table("spots")
            .select(columns)
            .eq("hidden", False)
            .overlaps("theme_tags", list(themes))
            .not_.is_("lat", "null")
            .order("id")
            .execute()
        )
        return result.data

    def get_spot(self, spot_id: int, include_hidden=False):
        query = self.db.table("spots").select("*").eq("id", spot_id)
        if not include_hidden:
            query = query.eq("hidden", False)
        result = query.limit(1).execute()
        return result.data[0] if result.data else None

    def add_spot(self, row: dict):
        return self.db.table("spots").insert(row).execute().data[0]

    def update_spot(self, spot_id: int, changes: dict):
        """고친 뒤의 한 줄을 돌려줍니다. 없는 번호면 None."""
        result = self.db.table("spots").update(changes).eq("id", spot_id).execute()
        return result.data[0] if result.data else None

    # ---------- 사용자 (이용 정지 · 관리자 화면) ----------
    def is_suspended(self, user_id: str) -> bool:
        result = self.db.table("profiles").select("suspended").eq("id", user_id).limit(1).execute()
        return bool(result.data and result.data[0]["suspended"])

    def list_users(self, q=None, before_no=None, size=20):
        """최근에 가입한 순. 찜 수 · 일정 수는 admin_users 보기(view)가 한 번에 세어 줍니다."""
        query = self.db.table("admin_users").select("*")
        word = clean_email_word(q) if q else ""
        if word:
            query = query.ilike("email", f"*{word}*")
        if before_no is not None:
            query = query.lt("no", before_no)
        return query.order("no", desc=True).limit(size).execute().data

    def set_suspended(self, user_id: str, suspended: bool):
        """고친 뒤의 한 줄을 돌려줍니다. 없는 사용자면 None."""
        changed = self.db.table("profiles").update({"suspended": suspended}).eq("id", user_id).execute()
        if not changed.data:
            return None
        result = self.db.table("admin_users").select("*").eq("id", user_id).limit(1).execute()
        return result.data[0] if result.data else None

    def list_indoor_spots(self):
        """실내(indoor=true)이고 위치가 있는 관광지. 플래너의 '비 오는 날 코스'용 → 목록"""
        columns = "id,title,category,lat,lng,indoor"
        result = self.db.table("spots").select(columns).eq("indoor", True).not_.is_("lat", "null").order("id").execute()
        return result.data

    # ---------- 해안 명소 (꼬마 탐험대) ----------
    COAST_COLUMNS = (
        "id,name,kind,region,area,lat,lng,overview,kid_tip,image_url,image_credit,image_license,image_source_url,"
        "caution,official_url,"
        "address,stay_minutes,explore_points,image_kind,info_source,info_checked_at,hours,fee,closed_days,info_status,updated_at,"
        "hidden"
    )
    # 나중 마이그레이션에서 더한 칸들(새것부터). 실제 DB 에 아직 없으면(칸 없음 42703) 새 묶음부터 하나씩 빼고 다시 묻고,
    # 뺀 칸은 기본값으로 채워요 — 해안 명소 · 플래너가 통째로 멈추지 않게.
    COAST_LATER = (
        {"hidden": False},                                     # 009 (관리자 숨김)
        {"address": None, "stay_minutes": None, "explore_points": [], "image_kind": None, "info_source": None,
         "info_checked_at": None, "hours": None, "fee": None, "closed_days": None, "info_status": "검증 필요",
         "updated_at": None},                                  # 010_coast_spots_info (updated_at 은 003 에도 있지만 010 과 함께 내보내기 시작)
        {"caution": None, "official_url": None},              # 007
    )

    def _coast_rows(self, build):
        """build(고를 칸, fallback) → 질의. fallback 은 hidden 칸이 없는 DB 라 숨김 조건을 걸 수 없다는 뜻.
        새 칸이 없는 DB 에서도 답이 나오게 묶음을 하나씩 빼며 다시 묻는 곳 → result"""
        columns = self.COAST_COLUMNS.split(",")
        missing: dict = {}
        for later in (*self.COAST_LATER, None):
            try:
                result = build(",".join(columns), "hidden" not in columns).execute()
                break
            except APIError as exc:
                if getattr(exc, "code", None) != "42703" or later is None:
                    raise
                columns = [c for c in columns if c not in later]
                missing.update(later)
        for row in result.data:
            for column, default in missing.items():
                row.setdefault(column, list(default) if isinstance(default, list) else default)
            # DB 가 비워 둔 칸(null)도 화면이 다루기 쉬운 모양으로
            if row.get("explore_points") is None and "explore_points" in row:
                row["explore_points"] = []
            for column in ("info_checked_at", "updated_at"):
                if row.get(column) is not None:
                    row[column] = str(row[column])
        return result

    def list_coast_spots(
        self,
        q=None,
        region=None,
        kind=None,
        after_id=None,
        size=None,
        include_hidden=False,
        hidden=None,
    ):
        """해안 명소를 id 순서로 커서 페이징해 돌려줍니다. → (목록, 전체 개수 또는 None)"""
        first = after_id is None
        word = clean_search_word(q) if q else ""

        def build(columns, fallback):
            query = self.db.table("coast_spots").select(columns, count="exact" if first else None)
            if word:
                query = query.or_(f"name.ilike.*{word}*,area.ilike.*{word}*,overview.ilike.*{word}*")
            if region:
                query = query.eq("region", region)
            if kind:
                query = query.eq("kind", kind)
            if not fallback:
                if not include_hidden:
                    query = query.eq("hidden", False)
                elif hidden is not None:
                    query = query.eq("hidden", hidden)
            if not first:
                query = query.gt("id", after_id)
            query = query.order("id")
            if size is not None:
                query = query.limit(size)
            return query

        result = self._coast_rows(build)
        return result.data, (result.count or 0) if first else None

    def get_coast_spot(self, spot_id: str, include_hidden=False):
        def build(columns, fallback):
            query = self.db.table("coast_spots").select(columns).eq("id", spot_id)
            if not fallback and not include_hidden:
                query = query.eq("hidden", False)
            return query.limit(1)

        result = self._coast_rows(build)
        return result.data[0] if result.data else None

    def next_coast_spot_id(self) -> str:
        """기존 C001..C022 다음 번호(예: C023)를 계산합니다."""
        rows = self.db.table("coast_spots").select("id").execute().data
        nums = [int(m.group(1)) for row in rows if (m := re.fullmatch(r"C(\d+)", str(row.get("id", ""))))]
        return f"C{(max(nums) if nums else 0) + 1:03d}"

    def add_coast_spot(self, row: dict):
        return self.db.table("coast_spots").insert(row).execute().data[0]

    def update_coast_spot(self, spot_id: str, changes: dict):
        result = self.db.table("coast_spots").update(changes).eq("id", spot_id).execute()
        return result.data[0] if result.data else None

    # ---------- 마을어장 생물 조사 요약 ----------
    SEA_LIFE_COLUMNS = "taxon,region,season,samples,species_count,density,biomass,top_species,catch_species,years,fish_species,fish_count,fish_days"

    def list_sea_life(self, taxon=None, region=None, season=None):
        """권역 × 계절 요약 칸들. 32칸뿐이라 쪽을 나누지 않습니다. 순서는 화면이 정합니다. → (목록, 전체 개수)"""
        query = self.db.table("sea_life_stats").select(self.SEA_LIFE_COLUMNS, count="exact")
        for column, value in (("taxon", taxon), ("region", region), ("season", season)):
            if value:
                query = query.eq(column, value)
        result = query.execute()
        return result.data, result.count or 0

    # ---------- 탐험 미션 ----------
    MISSION_COLUMNS = "id,spot_id,age,type,prompt,hint,answer,near_water,sort_order"

    def list_missions(self, spot_id=None, age=None):
        """명소 · 나이대로 거른 미션. 130개 남짓이라 쪽을 나누지 않습니다. → 목록"""
        query = self.db.table("missions").select(self.MISSION_COLUMNS)
        if spot_id:
            query = query.eq("spot_id", spot_id)
        if age:
            query = query.eq("age", age)
        try:
            return query.execute().data
        except APIError as exc:
            # 011 을 아직 넣지 않은 DB(표 없음)에서는 빈 목록 — 명소 카드가 통째로 멈추지 않게
            if getattr(exc, "code", None) in ("42P01", "PGRST205"):
                return []
            raise


def get_repo() -> SupabaseRepo:
    return SupabaseRepo(get_client())
