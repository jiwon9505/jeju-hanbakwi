"""DB(Supabase)에 묻고 답을 받아 오는 곳. (저장소 패턴)

서버의 다른 파일은 DB 를 직접 만지지 않고 여기 있는 함수만 부릅니다.
=> DB 가 바뀌어도 이 파일만 고치면 되고, 테스트에서는 가짜(tests/fakes.py)로 바꿔 끼울 수 있습니다.

다른 파일이 기대하는 함수는 아래가 전부입니다. 가짜 DB 도 이 이름과 모양만 맞추면 됩니다.
  list_spots(page, size) → (목록, 전체 개수)
  get_spot(spot_id) → 한 곳 또는 None
  list_coast_spots(region, kind) → (해안 명소 목록, 전체 개수)
  get_coast_spot(spot_id) → 해안 명소 한 곳 또는 None
  list_sea_life(taxon, region, season) → (마을어장 생물 요약 목록, 전체 개수)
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

    def get_spot(self, spot_id: int):
        result = self.db.table("spots").select("*").eq("id", spot_id).limit(1).execute()
        return result.data[0] if result.data else None

    # ---------- 해안 명소 (꼬마 탐험대) ----------
    # updated_at 은 화면에 필요 없어서 고르는 칸에서 뺍니다.
    COAST_COLUMNS = "id,name,kind,region,area,lat,lng,overview,kid_tip,image_url,image_credit,image_license,image_source_url,caution,official_url"
    # caution · official_url 은 마이그레이션 007 에서 더한 칸. 실제 DB 에 아직 없으면(칸 없음 42703)
    # 그 둘을 빼고 다시 묻고 빈 값(None)으로 채워요 — 해안 명소 · 플래너가 통째로 멈추지 않게.
    COAST_LATER = ("caution", "official_url")

    def _coast_rows(self, build):
        """build(고를 칸) → 질의. 새 칸이 없는 DB 에서도 답이 나오게 한 번 더 묻는 곳 → result"""
        try:
            return build(self.COAST_COLUMNS).execute()
        except APIError as exc:
            if getattr(exc, "code", None) != "42703":
                raise
            base = ",".join(c for c in self.COAST_COLUMNS.split(",") if c not in self.COAST_LATER)
            result = build(base).execute()
            for row in result.data:
                for column in self.COAST_LATER:
                    row.setdefault(column, None)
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

    def get_coast_spot(self, spot_id: str):
        result = self._coast_rows(lambda columns: self.db.table("coast_spots").select(columns).eq("id", spot_id).limit(1))
        return result.data[0] if result.data else None


def get_repo() -> SupabaseRepo:
    return SupabaseRepo(get_client())
