// 메뉴 그림 — 웃는 지도 · 말풍선 · 물고기 · 하트(public/nav/*.svg, 앱 하단 탭과 같은 그림).
// 메뉴 글자가 이름을 읽어 주므로 그림은 화면 읽기에서 건너뜁니다(alt="").
// 앱은 app/tool/export_web_content.mjs 가 이 그림들을 app/assets/nav 로 복사해 씁니다.
import Image from "next/image";

export type NavIconName = "home" | "map" | "words" | "sea" | "promise";

export function NavIcon({ name, size = 26 }: { name: NavIconName; size?: number }) {
  return <Image src={`/nav/${name}.svg`} alt="" width={size} height={size} className="shrink-0" />;
}
