-- seed_coast_spots.sql — 꼬마 탐험대 해안 명소 26건 (권역별 대표 포구 4곳 포함)
-- 003_coast_spots.sql 다음에 실행합니다. 같은 id 는 덮어쓰므로 여러 번 실행해도 안전합니다.
-- 원본: supabase/coast_spots.json (직접 만든 샘플. 좌표는 대략값, 사진은 모두 직접 그린 그림 web/public/coast/*.svg, CC0)
-- caution · official_url: 트윈쉽스 참고자료(R1) 3절의 주의 · 공식 링크. 같은 곳만 채우고 나머지는 null (007 다음에 실행)

insert into public.coast_spots
  (id, name, kind, region, area, lat, lng, overview, kid_tip, image_url, image_credit, image_license, image_source_url, caution, official_url)
values
  ('C001', '이호테우해수욕장', 'beach', 'north', '제주시 이호일동', 33.4977, 126.453, '빨간색과 흰색 말 모양 등대로 알려진 해변입니다. 해 질 무렵 노을 사진을 찍으러 많이 찾습니다.', '말 등대까지 방파제를 걸을 땐 어른 손을 꼭 잡아요.', '/coast/C001.svg', '직접 그린 그림', 'CC0', '/coast/C001.svg', '방파제 위 파도 주의', 'https://www.visitjeju.net/kr/detail/view?contentsid=CNTS_000000000019997'),
  ('C002', '용두암', 'sight', 'north', '제주시 용담이동', 33.5163, 126.512, '용이 머리를 든 모양의 바위입니다. 공항에서 가까워 여행 첫날이나 마지막 날 잠깐 들르기 좋습니다.', '바위 위로 올라가지 말고 난간 안에서 봐요.', '/coast/C002.svg', '직접 그린 그림', 'CC0', '/coast/C002.svg', null, null),
  ('C003', '함덕해수욕장', 'beach', 'north', '제주시 조천읍', 33.5432, 126.6696, '맑고 얕은 바다와 서우봉 산책로가 이어지는 해변입니다. 해변 앞에 카페가 많아 쉬어 가기 좋습니다.', '물이 얕아도 구명조끼를 입고 놀아요.', '/coast/C003.svg', '직접 그린 그림', 'CC0', '/coast/C003.svg', null, null),
  ('C004', '월정리해변', 'beach', 'east', '제주시 구좌읍', 33.5563, 126.7956, '밝은 물빛과 해변 카페 거리로 알려진 곳입니다. 바다를 보며 쉬고 해안도로를 따라 달려 보기 좋습니다.', '해안도로 옆이라 차를 조심해요.', '/coast/C004.svg', '직접 그린 그림', 'CC0', '/coast/C004.svg', null, null),
  ('C005', '우도', 'island', 'east', '제주시 우도면', 33.506, 126.953, '성산항에서 배를 타고 들어가는 섬입니다. 해안도로를 한 바퀴 돌며 하얀 해변과 등대를 둘러봅니다. 배편은 공식 안내에서 확인하세요.', '배를 타기 전에 멀미약과 모자를 챙겨요.', '/coast/C005.svg', '직접 그린 그림', 'CC0', '/coast/C005.svg', '도항선 — 신분증·승선신고서. 렌터카 반입 제한 확인', 'https://www.visitjeju.net/kr/detail/view?contentsid=CNTS_300000000014703'),
  ('C006', '성산일출봉', 'sight', 'east', '서귀포시 성산읍', 33.4581, 126.9425, '바다 위로 솟은 분화구에 올라 일출을 보는 제주의 대표 명소입니다. 정상까지 계단길로 30분쯤 걸리며 유네스코 세계자연유산입니다.', '계단이 많으니 물과 편한 신발을 챙겨요.', '/coast/C006.svg', '직접 그린 그림', 'CC0', '/coast/C006.svg', '유산 범위와 지질공원 범위 구분', 'https://visitjeju.net/kr/detail/view?contentsid=CONT_000000000500349&menuId=DOM_000001719003000000'),
  ('C007', '섭지코지', 'sight', 'east', '서귀포시 성산읍', 33.424, 126.9306, '바다로 길게 뻗은 해안 언덕을 따라 걷는 산책로입니다. 등대와 성산일출봉이 한눈에 들어와 사진 찍기 좋습니다.', '바람이 세니 겉옷을 챙겨요.', '/coast/C007.svg', '직접 그린 그림', 'CC0', '/coast/C007.svg', null, null),
  ('C008', '표선해수욕장', 'beach', 'east', '서귀포시 표선면', 33.326, 126.841, '썰물 때 둥글고 넓은 모래밭이 드러나는 해변입니다. 물이 얕고 잔잔해 아이와 물놀이하기 좋습니다.', '밀물이 들어오는 시간을 미리 확인해요.', '/coast/C008.svg', '직접 그린 그림', 'CC0', '/coast/C008.svg', null, null),
  ('C009', '용머리해안', 'sight', 'south', '서귀포시 안덕면', 33.232, 126.3146, '파도가 깎은 층층의 사암 절벽을 따라 걷는 해안입니다. 물때와 날씨에 따라 출입이 제한되니 미리 확인해야 합니다.', '출입이 막힌 날이 있으니 가기 전에 확인해요.', '/coast/C009.svg', '직접 그린 그림', 'CC0', '/coast/C009.svg', '파도·물때로 통제될 수 있음', 'https://eticket.seogwipo.go.kr/contents?bmcode=dragon'),
  ('C010', '중문색달해수욕장', 'beach', 'south', '서귀포시 색달동', 33.2449, 126.4115, '여러 색 모래와 높은 파도로 서핑하는 사람이 많은 해변입니다. 중문 관광단지와 가까워 함께 둘러보기 좋습니다.', '파도가 높은 날은 물에 들어가지 않아요.', '/coast/C010.svg', '직접 그린 그림', 'CC0', '/coast/C010.svg', null, null),
  ('C011', '대포 주상절리대', 'sight', 'south', '서귀포시 중문동', 33.2378, 126.4253, '육각형 돌기둥이 병풍처럼 늘어선 해안 절벽입니다. 전망대에서 파도가 기둥에 부딪히는 모습을 볼 수 있습니다.', '전망대 난간 밖으로 몸을 내밀지 않아요.', '/coast/C011.svg', '직접 그린 그림', 'CC0', '/coast/C011.svg', '지정 전망대에서만', 'https://eticket.seogwipo.go.kr/contents?bmcode=joosang'),
  ('C012', '외돌개', 'sight', 'south', '서귀포시 서홍동', 33.2398, 126.545, '바다 한가운데 홀로 선 바위기둥입니다. 올레길 해안 산책로를 따라 걸으며 절벽과 바다 풍경을 봅니다.', '절벽 길은 안쪽으로 걸어요.', '/coast/C012.svg', '직접 그린 그림', 'CC0', '/coast/C012.svg', null, null),
  ('C013', '정방폭포', 'sight', 'south', '서귀포시 동홍동', 33.2448, 126.5717, '폭포수가 바다로 바로 떨어지는 보기 드문 해안 폭포입니다. 계단을 내려가면 폭포 가까이에서 물보라를 느낄 수 있습니다.', '바위가 미끄러우니 천천히 걸어요.', '/coast/C013.svg', '직접 그린 그림', 'CC0', '/coast/C013.svg', null, null),
  ('C014', '쇠소깍', 'sight', 'south', '서귀포시 하효동', 33.2522, 126.6235, '민물과 바닷물이 만나는 깊은 물웅덩이 계곡입니다. 전통 배 테우나 카약 체험으로 계곡을 가까이에서 볼 수 있습니다.', '물가 바위에서 뛰지 않아요.', '/coast/C014.svg', '직접 그린 그림', 'CC0', '/coast/C014.svg', '테우·조각배 — 비·만조 때 중단', 'https://www.visitjeju.net/kr/detail/view?contentsid=CONT_000000000500384'),
  ('C015', '한담해안산책로', 'sight', 'west', '제주시 애월읍', 33.463, 126.311, '애월 바다를 바로 옆에 두고 걷는 해안 산책로입니다. 주변 카페에서 바다를 보며 쉬어 가기 좋습니다.', '좁은 길이라 한 줄로 걸어요.', '/coast/C015.svg', '직접 그린 그림', 'CC0', '/coast/C015.svg', null, null),
  ('C016', '곽지해수욕장', 'beach', 'west', '제주시 애월읍', 33.4505, 126.3049, '넓은 모래밭과 차가운 용천수 노천탕이 있는 해변입니다. 서쪽 해안도로 드라이브 중에 들르기 좋습니다.', '용천수는 아주 차가우니 조금씩 들어가요.', '/coast/C016.svg', '직접 그린 그림', 'CC0', '/coast/C016.svg', null, null),
  ('C017', '협재해수욕장', 'beach', 'west', '제주시 한림읍', 33.394, 126.2396, '에메랄드빛 얕은 바다와 흰 모래, 건너편 비양도 풍경으로 사랑받는 해변입니다. 물이 얕아 아이와 놀기에도 좋습니다.', '해파리가 보이면 만지지 말고 어른께 알려요.', '/coast/C017.svg', '직접 그린 그림', 'CC0', '/coast/C017.svg', null, null),
  ('C018', '모슬포항', 'port', 'west', '서귀포시 대정읍', 33.217, 126.251, '겨울 방어로 유명한 항구입니다. 송악산과 마라도 여객선 터미널이 가까워 함께 들르기 좋습니다.', '배가 드나드는 부두 끝에는 가지 않아요.', '/coast/C018.svg', '직접 그린 그림', 'CC0', '/coast/C018.svg', '항만 작업 방해 금지', 'https://visitjeju.net/kr/detail/view?contentsid=CNTS_000000000020343'),
  ('C019', '송악산 둘레길', 'sight', 'west', '서귀포시 대정읍', 33.2, 126.29, '바다 절벽을 따라 한 바퀴 도는 둘레길입니다. 가파르지 않고 마라도와 산방산이 보이는 풍경이 이어집니다.', '정해진 길로만 걸어요.', '/coast/C019.svg', '직접 그린 그림', 'CC0', '/coast/C019.svg', '통제 구간·유적 진입 금지', 'https://m.visitjeju.net/kr/detail/view?contentsid=CONT_000000000500378&menuId=DOM_000001718002000000'),
  ('C020', '마라도', 'island', 'west', '서귀포시 대정읍', 33.117, 126.268, '우리나라 가장 남쪽의 작은 섬입니다. 배로 들어가 한 시간쯤이면 섬 둘레를 한 바퀴 걸을 수 있습니다.', '돌아오는 배 시간을 꼭 기억해요.', '/coast/C020.svg', '직접 그린 그림', 'CC0', '/coast/C020.svg', '여객선 — 출발 항구(운진항·송악산항) 확인, 신분증', 'http://www.maradoferry.co.kr/'),
  ('C021', '도두봉', 'sight', 'north', '제주시 도두일동', 33.5076, 126.4669, '공항 옆 바닷가에 있는 낮은 오름입니다. 10분이면 올라 비행기가 뜨고 내리는 모습과 바다 전망을 볼 수 있습니다.', '계단이 가파른 곳은 난간을 잡고 올라요.', '/coast/C021.svg', '직접 그린 그림', 'CC0', '/coast/C021.svg', null, null),
  ('C022', '수월봉', 'sight', 'west', '제주시 한경면', 33.295, 126.163, '제주 서쪽 끝의 낮은 봉우리입니다. 화산재가 쌓인 절벽 지층과 차귀도로 지는 노을을 볼 수 있습니다.', '절벽 아래 길은 돌이 떨어질 수 있으니 안쪽으로 걸어요.', '/coast/C022.svg', '직접 그린 그림', 'CC0', '/coast/C022.svg', '통제 구간 우회 금지', 'https://www.visitjeju.net/kr/detail/view?contentsid=CONT_000000000500388&menuId=DOM_000001718008000000'),
  ('C023', '김녕항', 'port', 'east', '제주시 구좌읍', 33.5582, 126.7485, '요트 계류장과 요트학교가 있는 동쪽의 요트 테마 항구입니다. 에메랄드빛 김녕 바다와 하얀 돛단배를 구경하기 좋습니다.', '정박한 배와 밧줄 가까이에는 가지 않아요.', '/coast/C023.svg', '직접 그린 그림', 'CC0', '/coast/C023.svg', '항만 작업·계류 선박 방해 금지', 'https://www.visitjeju.net/kr/detail/view?contentsid=CNTS_000000000021390'),
  ('C024', '위미항', 'port', 'south', '서귀포시 남원읍', 33.2712, 126.6596, '따뜻한 남쪽의 국가어항으로 제주올레 5코스가 지납니다. 한라산 쪽으로 지는 노을을 볼 수 있고 가까운 곳에 위미동백나무군락이 있습니다.', '방파제 끝과 어선 작업 구역은 떨어져서 구경해요.', '/coast/C024.svg', '직접 그린 그림', 'CC0', '/coast/C024.svg', '어선·항만 작업 방해 금지', 'https://www.visitjeju.net/kr/detail/view?contentsid=CNTS_000000000019194'),
  ('C025', '도두항', 'port', 'north', '제주시 도두일동', 33.5055, 126.4658, '제주공항과 가까운 작은 포구입니다. 방파제 너머로 바다와 비행기가 오가는 풍경을 함께 볼 수 있습니다.', '방파제 끝과 테트라포드 위에는 절대 올라가지 않아요.', '/coast/C025.svg', '직접 그린 그림', 'CC0', '/coast/C025.svg', '방파제 끝·테트라포드 위 출입 주의', 'https://www.visitjeju.net/kr/detail/view?contentsid=CNTS_000000000022529'),
  ('C026', '사계항', 'port', 'west', '서귀포시 안덕면', 33.2266, 126.3086, '산방산 아래 자리한 아담한 포구로 제주올레 10코스가 지납니다. 바다 건너 형제섬과 산방산이 한눈에 보입니다.', '어업 작업 중인 배와 어구에는 손을 대지 않아요.', '/coast/C026.svg', '직접 그린 그림', 'CC0', '/coast/C026.svg', '어업 작업 방해 금지', 'https://www.visitjeju.net/kr/detail/view?contentsid=CNTS_000000000021530')
on conflict (id) do update set
  name = excluded.name,
  kind = excluded.kind,
  region = excluded.region,
  area = excluded.area,
  lat = excluded.lat,
  lng = excluded.lng,
  overview = excluded.overview,
  kid_tip = excluded.kid_tip,
  image_url = excluded.image_url,
  image_credit = excluded.image_credit,
  image_license = excluded.image_license,
  image_source_url = excluded.image_source_url,
  caution = excluded.caution,
  official_url = excluded.official_url,
  updated_at = now();
