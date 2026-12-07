"""커서 페이징 도우미(services/paging.py)와 검색어 정리(repo.clean_search_word) 단위 테스트."""

from repo import clean_search_word
from services.paging import cut_page


def test_cut_page_has_more():
    rows = [{"id": 10}, {"id": 20}, {"id": 30}]
    items, next_cursor = cut_page(rows, 2, lambda r: r["id"])
    assert [r["id"] for r in items] == [10, 20]
    assert next_cursor == 20


def test_cut_page_exact_size_means_no_more():
    rows = [{"id": 10}, {"id": 20}]
    items, next_cursor = cut_page(rows, 2, lambda r: r["id"])
    assert [r["id"] for r in items] == [10, 20]
    assert next_cursor is None


def test_cut_page_empty():
    items, next_cursor = cut_page([], 20, lambda r: r["id"])
    assert items == []
    assert next_cursor is None


def test_clean_search_word_strips_filter_operators():
    assert clean_search_word("성산일출봉") == "성산일출봉"
    assert clean_search_word("바다,title.ilike.*foo*") == "바다titleilikefoo"
    assert clean_search_word("  한라산-오름 · 123  ") == "한라산-오름 · 123"
    assert len(clean_search_word("가" * 50)) == 30
