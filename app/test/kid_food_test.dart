// 바당이의 허니팁: 웹에서 옮겨 온 자료가 빠짐없는지, 고르는 계산이 웹(lib/kid-food.ts)과 같은지 봅니다.
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/logic/kid_food_logic.dart';
import 'package:jeju_hanbakwi/models/lang.dart';

import 'support.dart';

void main() {
  final food = loadContent().food;

  test('content.json 에 허니팁 자료가 있어요(갈래 다섯 · 메뉴 · 식당 · 혜택)', () {
    expect(food.kinds, ['porridge', 'grill', 'soup', 'noodle', 'raw']);
    expect(food.foods, isNotEmpty);
    expect(food.places, isNotEmpty);
    expect(food.benefits, isNotEmpty);
    for (final k in food.kinds) {
      expect(food.kindIcon[k], isNotNull, reason: k);
      expect(foodsOfKind(k, food.foods), isNotEmpty, reason: '$k 갈래에 메뉴가 있어요');
    }
  });

  test('메뉴마다 식당이 하나 이상 있고, 메뉴 그림 파일이 있어요', () {
    for (final f in food.foods) {
      expect(placesFor(f.name, food.places), isNotEmpty, reason: f.name);
      expect(File('assets/explorer/art/food_${f.pic}.svg').existsSync(), isTrue, reason: f.pic);
    }
    for (final name in ['honey_pot', 'badang_wink']) {
      expect(File('assets/explorer/art/$name.svg').existsSync(), isTrue, reason: name);
    }
  });

  test('혜택 칸은 식당 · 호텔 뷔페 두 묶음, 묶음마다 한 곳 이상', () {
    expect(food.benefitGroups, ['restaurant', 'buffet']);
    for (final g in food.benefitGroups) {
      expect(benefitsIn(g, food.benefits), isNotEmpty, reason: g);
    }
  });

  test('고른 메뉴의 식당만, 없는 메뉴는 빈 목록', () {
    expect(placesFor('보말칼국수', food.places).every((p) => p.dish == '보말칼국수'), isTrue);
    expect(placesFor('없는 메뉴', food.places), isEmpty);
  });

  test('구글 지도 주소: 검색어를 안전하게 넣어요(웹과 같은 모양)', () {
    expect(googleMapUrl('a b').toString(), 'https://www.google.com/maps/search/?api=1&query=a%20b');
    expect(googleMapUrl('옥돔식당 모슬포').queryParameters['query'], '옥돔식당 모슬포');
  });

  test('떠 있는 허니-팁 단추: 약속 · 안내에서 허니팁 칸이 보일 때만 숨어요', () {
    expect(showHoneyFab(tab: 0, mannersTab: 4, tipOnScreen: true), isTrue); // 다른 탭이면 칸이 뒤에 있어도 보임
    expect(showHoneyFab(tab: 4, mannersTab: 4, tipOnScreen: false), isTrue);
    expect(showHoneyFab(tab: 4, mannersTab: 4, tipOnScreen: true), isFalse);
  });

  test('허니팁 칸이 화면에 보이는지: 위아래 여백 80 안으로 들어와야 보임', () {
    expect(tipOnScreen(top: 900, bottom: 2000, screenHeight: 844), isFalse); // 아직 아래
    expect(tipOnScreen(top: 700, bottom: 1800, screenHeight: 844), isTrue);
    expect(tipOnScreen(top: -1500, bottom: 50, screenHeight: 844), isFalse); // 이미 위로 지나감
  });

  test('노포 표시: 해가 있으면 함께, 0 이면 노포만', () {
    expect(oldShopLabel(1954, Lang.ko), '노포 · 1954년부터');
    expect(oldShopLabel(1954, Lang.en), 'Old local favorite · since 1954');
    expect(oldShopLabel(0, Lang.ja), '老舗');
  });
}
