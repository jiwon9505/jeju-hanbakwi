"""DB(Supabase)에 묻고 답을 받아 오는 곳. (저장소 패턴)

서버의 다른 파일은 DB 를 직접 만지지 않고 여기 있는 함수만 부릅니다.
=> DB 가 바뀌어도 이 파일만 고치면 되고, 테스트에서는 가짜(tests/fakes.py)로 바꿔 끼울 수 있습니다.

다른 파일이 기대하는 함수는 아래가 전부입니다. 가짜 DB 도 이 이름과 모양만 맞추면 됩니다.
  list_spots(page, size) → (목록, 전체 개수)
  get_spot(spot_id) → 한 곳 또는 None
  list_coast_spots(region, kind) → (해안 명소 목록, 전체 개수)
  get_coast_spot(spot_id) → 해안 명소 한 곳 또는 None
  list_sea_life(taxon, region, season) → (마을어장 생물 요약 목록, 전체 개수)
  list_missions(spot_id, age) → 탐험 미션 목록 (순서는 services/missions.py 가 정함)
"""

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


class SupabaseRepo:
    def __init__(self, client: Client):
        self.db = client

    # ---------- 관광지 ----------
    def list_spots(self, page=1, size=20):
        """관광지를 id 순서로 쪽을 나눠 돌려줍니다. → (목록, 전체 개수)"""
        query = self.db.table("spots").select("*", count="exact")
        start = (page - 1) * size
        result = query.order("id").range(start, start + size - 1).execute()
        return result.data, result.count or 0

    def list_kid_spots(self, themes):
        """테마(theme_tags)가 하나라도 겹치고 위치가 있는 관광지. 플래너의 '가까운 어린이 갈 곳'용 → 목록"""
        columns = "id,title,category,lat,lng,indoor,theme_tags"
        result = self.db.table("spots").select(columns).overlaps("theme_tags", list(themes)).not_.is_("lat", "null").order("id").execute()
        return result.data

    def list_indoor_spots(self):
        """실내(indoor=true)이고 위치가 있는 관광지. 플래너의 '비 오는 날 코스'용 → 목록"""
        columns = "id,title,category,lat,lng,indoor"
        result = self.db.table("spots").select(columns).eq("indoor", True).not_.is_("lat", "null").order("id").execute()
        return result.data

    def get_spot(self, spot_id: int):
        result = self.db.table("spots").select("*").eq("id", spot_id).limit(1).execute()
        return result.data[0] if result.data else None

    # ---------- 해안 명소 (꼬마 탐험대) ----------
    COAST_COLUMNS = (
        "id,name,kind,region,area,lat,lng,overview,kid_tip,image_url,image_credit,image_license,image_source_url,"
        "caution,official_url,"
        "address,stay_minutes,explore_points,image_kind,info_source,info_checked_at,hours,fee,closed_days,info_status,updated_at"
    )
    # 나중 마이그레이션에서 더한 칸들(새것부터). 실제 DB 에 아직 없으면(칸 없음 42703) 새 묶음부터 하나씩 빼고 다시 묻고,
    # 뺀 칸은 기본값으로 채워요 — 해안 명소 · 플래너가 통째로 멈추지 않게.
    COAST_LATER = (
        {"address": None, "stay_minutes": None, "explore_points": [], "image_kind": None, "info_source": None,
         "info_checked_at": None, "hours": None, "fee": None, "closed_days": None, "info_status": "검증 필요",
         "updated_at": None},                                  # 008 (updated_at 은 003 에도 있지만 008 과 함께 내보내기 시작)
        {"caution": None, "official_url": None},              # 007
    )

    def _coast_rows(self, build):
        """build(고를 칸) → 질의. 새 칸이 없는 DB 에서도 답이 나오게 묶음을 하나씩 빼며 다시 묻는 곳 → result"""
        columns = self.COAST_COLUMNS.split(",")
        missing: dict = {}
        for later in (*self.COAST_LATER, None):
            try:
                result = build(",".join(columns)).execute()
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

    def list_coast_spots(self, region=None, kind=None):
        """해안 명소를 id 순서로 돌려줍니다. 20곳 남짓이라 쪽을 나누지 않습니다. → (목록, 전체 개수)"""
        def build(columns):
            query = self.db.table("coast_spots").select(columns, count="exact")
            if region:
                query = query.eq("region", region)
            if kind:
                query = query.eq("kind", kind)
            return query.order("id")

        result = self._coast_rows(build)
        return result.data, result.count or 0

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
            # 009 를 아직 넣지 않은 DB(표 없음)에서는 빈 목록 — 명소 카드가 통째로 멈추지 않게
            if getattr(exc, "code", None) in ("42P01", "PGRST205"):
                return []
            raise

    def get_coast_spot(self, spot_id: str):
        result = self._coast_rows(lambda columns: self.db.table("coast_spots").select(columns).eq("id", spot_id).limit(1))
        return result.data[0] if result.data else None


def get_repo() -> SupabaseRepo:
    return SupabaseRepo(get_client())
