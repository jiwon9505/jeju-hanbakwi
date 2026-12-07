"use client";

// 알약 모양 검색바. 검색어를 입력하고 확인(엔터)하면 onSearch 로 넘깁니다.
import { useState } from "react";
import { Search } from "lucide-react";

type Props = {
  defaultValue?: string;
  placeholder?: string;
  label?: string;
  onSearch?: (text: string) => void;
};

export function SearchBar({
  defaultValue = "",
  placeholder = "관광지 이름이나 키워드를 검색해 보세요",
  label = "관광지 검색",
  onSearch,
}: Props) {
  const [text, setText] = useState(defaultValue);

  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        onSearch?.(text.trim());
      }}
      className="flex items-center gap-2 rounded-pill border border-line bg-surface py-1.5 pl-4 pr-1.5 shadow-sm"
    >
      <Search size={18} className="shrink-0 text-muted" aria-hidden="true" />
      <input
        type="search"
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder={placeholder}
        aria-label={label}
        className="min-w-0 flex-1 bg-transparent py-1.5 text-sm outline-none placeholder:text-muted"
      />
      <button
        type="submit"
        className="shrink-0 rounded-pill bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark"
      >
        검색
      </button>
    </form>
  );
}
