"""repo.SupabaseRepo 의 해안 명소 — 실제 DB 에 마이그레이션 007 칸(caution · official_url)이 없어도 멈추지 않는지.
Supabase 대신 아주 작은 가짜 질의 사슬을 끼워 확인합니다(네트워크 · 키 없음)."""

from types import SimpleNamespace

import pytest
from postgrest.exceptions import APIError

from repo import SupabaseRepo

ROW = {"id": "C001", "name": "이호테우해수욕장", "kind": "beach", "region": "north"}


class Query:
    def __init__(self, columns, has_new):
        self.columns, self.has_new = columns, has_new

    def select(self, columns, **_):
        return Query(columns, self.has_new)

    def eq(self, *_):
        return self

    def order(self, *_):
        return self

    def limit(self, *_):
        return self

    def execute(self):
        if "caution" in self.columns and not self.has_new:
            raise APIError({"message": "column coast_spots.caution does not exist", "code": "42703", "hint": None, "details": None})
        row = dict(ROW, **({"caution": "주의", "official_url": "https://example.org"} if "caution" in self.columns else {}))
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
