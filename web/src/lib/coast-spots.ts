// 서버의 해안 명소(/coast-spots) 자료 모양과, 화면에서 쓰기 좋게 꺼내는 순수 함수.
// 자료 자체는 서버(DB)에 있고, 여기에는 계산만 둡니다(화면 없이 테스트하려고).
import type { RegionKey, SpotKind } from "./explorer-types";

/** docs/api.md 의 CoastSpot 과 같은 모양 */
export interface CoastSpot {
  id: string;
  name: string;
  kind: SpotKind;
  region: RegionKey;
  area: string;
  lat: number | null;
  lng: number | null;
  overview: string;
  /** 아이와 갈 때 지킬 것 한 줄 */
  kid_tip: string;
  /** 위키미디어 사진(https://…) 또는 직접 그린 그림(/coast/C001.svg, web/public 에 있음). 없으면 null — 화면은 대체 그림을 보여 줍니다 */
  image_url: string | null;
  image_credit: string | null;
  image_license: string | null;
  image_source_url: string | null;
}

export interface SpotPhotoInfo {
  url: string;
  credit: string;
  license: string;
  sourceUrl: string;
}

/** 한국어 이름으로 사진을 찾습니다. 사진 정보가 하나라도 빠지면 없는 것으로 봅니다(출처 없이 보여 주지 않으려고). */
export function photoFor(nameKo: string, list: CoastSpot[]): SpotPhotoInfo | null {
  const s = list.find((x) => x.name === nameKo);
  if (!s?.image_url || !s.image_credit || !s.image_license || !s.image_source_url) return null;
  return { url: s.image_url, credit: s.image_credit, license: s.image_license, sourceUrl: s.image_source_url };
}
