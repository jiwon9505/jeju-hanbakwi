"""repo.SupabaseRepo 의 해안 명소 — 실제 DB 에 마이그레이션 007 칸(caution · official_url)이 없어도 멈추지 않는지.
Supabase 대신 아주 작은 가짜 질의 사슬을 끼워 확인합니다(네트워크 · 키 없음)."""

from types import SimpleNamespace

import pytest
from postgrest.exceptions import APIError

from repo import SupabaseRepo

ROW = {"id": "C001", "name": "이호테우해수욕장", "kind": "beach", "region": "north"}


class Query:
    def __init__(self, columns, has_new, has_010=None):
        # has_010 을 따로 안 주면 has_new 와 같게(007 · 010 이 함께 있거나 함께 없음)
        self.columns, self.has_new = columns, has_new
        self.has_010 = has_new if has_010 is None else has_010

    def select(self, columns, **_):
        return Query(columns, self.has_new, self.has_010)

    def eq(self, *_):
        return self

    def order(self, *_):
        return self

    def limit(self, *_):
        return self

    def execute(self):
        if "address" in self.columns and not self.has_010:
            raise APIError({"message": "column coast_spots.address does not exist", "code": "42703", "hint": None, "details": None})
        if "caution" in self.columns and not self.has_new:
            raise APIError({"message": "column coast_spots.caution does not exist", "code": "42703", "hint": None, "details": None})
        row = dict(ROW, **({"caution": "주의", "official_url": "https://example.org"} if "caution" in self.columns else {}))
        if "address" in self.columns:
            # DB 는 배열 칸을 null 로, 날짜를 문자열로 돌려줍니다
            row.update(address=None, explore_points=None, info_status="검증 필요", info_checked_at="2026-12-07")
        return SimpleNamespace(data=[row], count=1)


def repo(has_new):
    return SupabaseRepo(SimpleNamespace(table=lambda _name: Query("", has_new)))


def test_coast_spots_with_new_columns():
    items, total = repo(True).list_coast_spots()
    assert total == 1 and items[0]["caution"] == "주의"


def test_coast_spots_without_migration_007_fill_none():
    items, total = repo(False).list_coast_spots(region="north")
    assert total == 1 and items[0]["caution"] is None and items[0]["official_url"] is None
    assert repo(False).get_coast_spot("C001")["official_url"] is None


def test_other_db_errors_still_raise():
    class Broken(Query):
        def select(self, columns, **_):
            return self

        def execute(self):
            raise APIError({"message": "permission denied", "code": "42501", "hint": None, "details": None})

    broken = SupabaseRepo(SimpleNamespace(table=lambda _name: Broken("", True)))
    with pytest.raises(APIError):
        broken.list_coast_spots()


def test_coast_spots_with_007_but_without_010_keep_caution():
    # 007 만 있는 DB: 010 칸만 빼고 다시 묻습니다. 주의 한 줄은 그대로 살고, 새 칸은 기본값(검증 필요 · 빈 목록).
    only_007 = SupabaseRepo(SimpleNamespace(table=lambda _name: Query("", True, has_010=False)))
    item = only_007.list_coast_spots()[0][0]
    assert item["caution"] == "주의"
    assert item["address"] is None and item["explore_points"] == [] and item["info_status"] == "검증 필요"


def test_coast_spots_null_array_becomes_empty_list():
    item = repo(True).get_coast_spot("C001")
    assert item["explore_points"] == [] and item["info_checked_at"] == "2026-12-07"


def test_coast_spots_without_007_and_010_fill_defaults():
    item = repo(False).get_coast_spot("C001")
    assert item["caution"] is None and item["image_kind"] is None and item["info_status"] == "검증 필요"
