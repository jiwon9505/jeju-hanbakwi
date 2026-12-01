-- seed_coast_spots.sql — 꼬마 탐험대 해안 명소 20건
-- 003_coast_spots.sql 다음에 실행합니다. 같은 id 는 덮어쓰므로 여러 번 실행해도 안전합니다.
-- 원본: supabase/coast_spots.json (직접 만든 샘플. 좌표는 대략값, 사진은 CC0·퍼블릭 도메인과 직접 그린 그림 web/public/coast/*.svg)

insert into public.coast_spots
  (id, name, kind, region, area, lat, lng, overview, kid_tip, image_url, image_credit, image_license, image_source_url)
values
  ('C001', '이호테우해수욕장', 'beach', 'north', '제주시 이호일동', 33.4977, 126.453, '빨간색과 흰색 말 모양 등대로 알려진 해변입니다. 해 질 무렵 노을 사진을 찍으러 많이 찾습니다.', '말 등대까지 방파제를 걸을 땐 어른 손을 꼭 잡아요.', '/coast/C001.svg', '직접 그린 그림', 'CC0', '/coast/C001.svg'),
  ('C002', '용두암', 'sight', 'north', '제주시 용담이동', 33.5163, 126.512, '용이 머리를 든 모양의 바위입니다. 공항에서 가까워 여행 첫날이나 마지막 날 잠깐 들르기 좋습니다.', '바위 위로 올라가지 말고 난간 안에서 봐요.', 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/df/Yongduam_01.JPG/960px-Yongduam_01.JPG', 'Abasaa', '퍼블릭 도메인', 'https://commons.wikimedia.org/wiki/File:Yongduam_01.JPG'),
  ('C003', '함덕해수욕장', 'beach', 'north', '제주시 조천읍', 33.5432, 126.6696, '맑고 얕은 바다와 서우봉 산책로가 이어지는 해변입니다. 해변 앞에 카페가 많아 쉬어 가기 좋습니다.', '물이 얕아도 구명조끼를 입고 놀아요.', 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0e/Hamdeok_Beach.jpg/960px-Hamdeok_Beach.jpg', 'Hong Da Hyeon', 'CC0', 'https://commons.wikimedia.org/wiki/File:Hamdeok_Beach.jpg'),
  ('C004', '월정리해변', 'beach', 'east', '제주시 구좌읍', 33.5563, 126.7956, '밝은 물빛과 해변 카페 거리로 알려진 곳입니다. 바다를 보며 쉬고 해안도로를 따라 달려 보기 좋습니다.', '해안도로 옆이라 차를 조심해요.', '/coast/C004.svg', '직접 그린 그림', 'CC0', '/coast/C004.svg'),
  ('C005', '우도', 'island', 'east', '제주시 우도면', 33.506, 126.953, '성산항에서 배를 타고 들어가는 섬입니다. 해안도로를 한 바퀴 돌며 하얀 해변과 등대를 둘러봅니다. 배편은 공식 안내에서 확인하세요.', '배를 타기 전에 멀미약과 모자를 챙겨요.', 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/89/Udo_Island_01.JPG/960px-Udo_Island_01.JPG', 'Abasaa', '퍼블릭 도메인', 'https://commons.wikimedia.org/wiki/File:Udo_Island_01.JPG'),
  ('C006', '성산일출봉', 'sight', 'east', '서귀포시 성산읍', 33.4581, 126.9425, '바다 위로 솟은 분화구에 올라 일출을 보는 제주의 대표 명소입니다. 정상까지 계단길로 30분쯤 걸리며 유네스코 세계자연유산입니다.', '계단이 많으니 물과 편한 신발을 챙겨요.', 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c7/Seongsan_Ilchulbong_03.jpg/960px-Seongsan_Ilchulbong_03.jpg', 'Bernard Gagnon', 'CC0', 'https://commons.wikimedia.org/wiki/File:Seongsan_Ilchulbong_03.jpg'),
  ('C007', '섭지코지', 'sight', 'east', '서귀포시 성산읍', 33.424, 126.9306, '바다로 길게 뻗은 해안 언덕을 따라 걷는 산책로입니다. 등대와 성산일출봉이 한눈에 들어와 사진 찍기 좋습니다.', '바람이 세니 겉옷을 챙겨요.', '/coast/C007.svg', '직접 그린 그림', 'CC0', '/coast/C007.svg'),
  ('C008', '표선해수욕장', 'beach', 'east', '서귀포시 표선면', 33.326, 126.841, '썰물 때 둥글고 넓은 모래밭이 드러나는 해변입니다. 물이 얕고 잔잔해 아이와 물놀이하기 좋습니다.', '밀물이 들어오는 시간을 미리 확인해요.', '/coast/C008.svg', '직접 그린 그림', 'CC0', '/coast/C008.svg'),
  ('C009', '용머리해안', 'sight', 'south', '서귀포시 안덕면', 33.232, 126.3146, '파도가 깎은 층층의 사암 절벽을 따라 걷는 해안입니다. 물때와 날씨에 따라 출입이 제한되니 미리 확인해야 합니다.', '출입이 막힌 날이 있으니 가기 전에 확인해요.', 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/ba/Yongmeori_Coast.jpg/960px-Yongmeori_Coast.jpg', 'Bernard Gagnon', 'CC0', 'https://commons.wikimedia.org/wiki/File:Yongmeori_Coast.jpg'),
  ('C010', '중문색달해수욕장', 'beach', 'south', '서귀포시 색달동', 33.2449, 126.4115, '여러 색 모래와 높은 파도로 서핑하는 사람이 많은 해변입니다. 중문 관광단지와 가까워 함께 둘러보기 좋습니다.', '파도가 높은 날은 물에 들어가지 않아요.', '/coast/C010.svg', '직접 그린 그림', 'CC0', '/coast/C010.svg'),
  ('C011', '대포 주상절리대', 'sight', 'south', '서귀포시 중문동', 33.2378, 126.4253, '육각형 돌기둥이 병풍처럼 늘어선 해안 절벽입니다. 전망대에서 파도가 기둥에 부딪히는 모습을 볼 수 있습니다.', '전망대 난간 밖으로 몸을 내밀지 않아요.', 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/56/Daepo_Jusangjeolli_Cliff_01.jpg/960px-Daepo_Jusangjeolli_Cliff_01.jpg', 'Bernard Gagnon', 'CC0', 'https://commons.wikimedia.org/wiki/File:Daepo_Jusangjeolli_Cliff_01.jpg'),
  ('C012', '외돌개', 'sight', 'south', '서귀포시 서홍동', 33.2398, 126.545, '바다 한가운데 홀로 선 바위기둥입니다. 올레길 해안 산책로를 따라 걸으며 절벽과 바다 풍경을 봅니다.', '절벽 길은 안쪽으로 걸어요.', '/coast/C012.svg', '직접 그린 그림', 'CC0', '/coast/C012.svg'),
  ('C013', '정방폭포', 'sight', 'south', '서귀포시 동홍동', 33.2448, 126.5717, '폭포수가 바다로 바로 떨어지는 보기 드문 해안 폭포입니다. 계단을 내려가면 폭포 가까이에서 물보라를 느낄 수 있습니다.', '바위가 미끄러우니 천천히 걸어요.', 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/18/Jeongbang_Waterfall_01.JPG/960px-Jeongbang_Waterfall_01.JPG', 'Abasaa', '퍼블릭 도메인', 'https://commons.wikimedia.org/wiki/File:Jeongbang_Waterfall_01.JPG'),
  ('C014', '쇠소깍', 'sight', 'south', '서귀포시 하효동', 33.2522, 126.6235, '민물과 바닷물이 만나는 깊은 물웅덩이 계곡입니다. 전통 배 테우나 카약 체험으로 계곡을 가까이에서 볼 수 있습니다.', '물가 바위에서 뛰지 않아요.', '/coast/C014.svg', '직접 그린 그림', 'CC0', '/coast/C014.svg'),
  ('C015', '한담해안산책로', 'sight', 'west', '제주시 애월읍', 33.463, 126.311, '애월 바다를 바로 옆에 두고 걷는 해안 산책로입니다. 주변 카페에서 바다를 보며 쉬어 가기 좋습니다.', '좁은 길이라 한 줄로 걸어요.', '/coast/C015.svg', '직접 그린 그림', 'CC0', '/coast/C015.svg'),
  ('C016', '곽지해수욕장', 'beach', 'west', '제주시 애월읍', 33.4505, 126.3049, '넓은 모래밭과 차가운 용천수 노천탕이 있는 해변입니다. 서쪽 해안도로 드라이브 중에 들르기 좋습니다.', '용천수는 아주 차가우니 조금씩 들어가요.', 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d4/Gwakji_Beach_in_Jeju_Island%2C_2022.jpg/960px-Gwakji_Beach_in_Jeju_Island%2C_2022.jpg', 'Jeong seolah', 'CC0', 'https://commons.wikimedia.org/wiki/File:Gwakji_Beach_in_Jeju_Island,_2022.jpg'),
  ('C017', '협재해수욕장', 'beach', 'west', '제주시 한림읍', 33.394, 126.2396, '에메랄드빛 얕은 바다와 흰 모래, 건너편 비양도 풍경으로 사랑받는 해변입니다. 물이 얕아 아이와 놀기에도 좋습니다.', '해파리가 보이면 만지지 말고 어른께 알려요.', '/coast/C017.svg', '직접 그린 그림', 'CC0', '/coast/C017.svg'),
  ('C018', '모슬포항', 'port', 'west', '서귀포시 대정읍', 33.217, 126.251, '겨울 방어로 유명한 항구입니다. 송악산과 마라도 여객선 터미널이 가까워 함께 들르기 좋습니다.', '배가 드나드는 부두 끝에는 가지 않아요.', '/coast/C018.svg', '직접 그린 그림', 'CC0', '/coast/C018.svg'),
  ('C019', '송악산 둘레길', 'sight', 'west', '서귀포시 대정읍', 33.2, 126.29, '바다 절벽을 따라 한 바퀴 도는 둘레길입니다. 가파르지 않고 마라도와 산방산이 보이는 풍경이 이어집니다.', '정해진 길로만 걸어요.', '/coast/C019.svg', '직접 그린 그림', 'CC0', '/coast/C019.svg'),
  ('C020', '마라도', 'island', 'west', '서귀포시 대정읍', 33.117, 126.268, '우리나라 가장 남쪽의 작은 섬입니다. 배로 들어가 한 시간쯤이면 섬 둘레를 한 바퀴 걸을 수 있습니다.', '돌아오는 배 시간을 꼭 기억해요.', '/coast/C020.svg', '직접 그린 그림', 'CC0', '/coast/C020.svg')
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
  updated_at = now();
