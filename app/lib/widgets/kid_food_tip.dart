// 바당이의 허니팁(웹 KidFoodTip) — 죽 · 구이·조림 · 국·탕 · 면 · 회·초밥 중에 고르면,
// 그 갈래의 제주 바다 음식과 아이와 먹기 좋은 식당(구글 지도 바로가기)이 나와요.
// 맨 끝 '🎁 어린이 혜택'을 누르면 어린이 무료 메뉴 · 뷔페 할인처럼 혜택이 확인된 식당과 호텔 뷔페가 나와요.
// 자료는 content.json 의 food(웹에서 옮겨 옴), 고르는 계산은 logic/kid_food_logic.dart.
import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';

import '../app_scope.dart';
import '../logic/explorer_logic.dart';
import '../logic/kid_food_logic.dart';
import '../models/kid_food.dart';
import '../models/lang.dart';
import '../theme.dart';
import 'kid_ui.dart';

/// 혜택 칸을 고른 상태(음식 갈래 이름과 겹치지 않게)
const _benefit = 'benefit';

class KidFoodTip extends StatefulWidget {
  const KidFoodTip({super.key, required this.lang});
  final Lang lang;

  @override
  State<KidFoodTip> createState() => _KidFoodTipState();
}

class _KidFoodTipState extends State<KidFoodTip> {
  String? _pick; // null 이면 첫 갈래
  ScrollPosition? _scroll;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    // 탭을 내릴 때마다 이 칸이 화면에 보이는지 셸에 알려, 떠 있는 '허니-팁!' 단추를 숨기거나 보여요
    final next = Scrollable.maybeOf(context)?.position;
    if (next != _scroll) {
      _scroll?.removeListener(_report);
      _scroll = next?..addListener(_report);
    }
    WidgetsBinding.instance.addPostFrameCallback((_) => _report());
  }

  @override
  void dispose() {
    _scroll?.removeListener(_report);
    super.dispose();
  }

  void _report() {
    if (!mounted) return;
    final box = context.findRenderObject();
    if (box is! RenderBox || !box.hasSize) return;
    final top = box.localToGlobal(Offset.zero).dy;
    final on = tipOnScreen(top: top, bottom: top + box.size.height, screenHeight: MediaQuery.sizeOf(context).height);
    AppScope.of(context).shell.setHoneyTipOnScreen(on);
  }

  @override
  Widget build(BuildContext context) {
    final scope = AppScope.of(context);
    final c = scope.content;
    final food = c.food;
    // 옛 content.json(허니팁 자료 없음)이면 칸을 그리지 않아요 — 화면이 죽지 않게
    if (food.isEmpty) return const SizedBox.shrink();
    final t = c.ui(widget.lang);
    final lang = widget.lang;
    final pick = _pick ?? food.kinds.first;
    final type = KidType.of(context);
    final muted = KidColors.ink.withValues(alpha: 0.75);

    return KidBox(
      // 떠 있는 '허니-팁!' 단추가 이 열쇠로 칸을 찾아 화면에 보여 줘요
      key: scope.shell.honeyTipKey,
      color: KidColors.yellowLight,
      pop: true,
      padding: const EdgeInsets.all(14),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          // 꿀단지 스티커 + 바당이의 허니팁 + 윙크하는 바당이
          Row(children: [
            const KidArt('honey_pot', width: 44),
            const SizedBox(width: 8),
            Flexible(child: Text(t['foodHoney'], style: type.display.copyWith(fontSize: 26, height: 1.15))),
            const SizedBox(width: 8),
            const KidArt('badang_wink', width: 44),
          ]),
          const SizedBox(height: 6),
          Text(t['foodTitle'], style: type.display.copyWith(fontSize: 19, height: 1.3)),
          const SizedBox(height: 8),
          Text(t['foodLead'], style: TextStyle(fontSize: 16, height: 1.4, color: KidColors.ink.withValues(alpha: 0.8))),
          const SizedBox(height: 4),
          // 식당 링크는 외국인도 아는 구글 지도로 — 한국에선 네이버 지도가 더 정확하다는 것만 알려요
          Text(t['foodNaverTip'], style: TextStyle(fontSize: 14, color: KidColors.muted)),
          const SizedBox(height: 14),

          // 갈래 고르기 — 누르면 바로 아래 내용만 바뀌어요
          Wrap(spacing: 8, runSpacing: 8, children: [
            for (final k in food.kinds)
              _KindChip(icon: food.kindIcon[k] ?? '', label: food.kindName[k]?.of(lang) ?? k, on: pick == k, onTap: () => setState(() => _pick = k)),
            _KindChip(icon: '🎁', label: t['foodBenefit'], on: pick == _benefit, onTap: () => setState(() => _pick = _benefit)),
          ]),
          const SizedBox(height: 14),

          if (pick == _benefit)
            _Card(children: [
              Row(children: [
                const Text('🎁', style: TextStyle(fontSize: 32)),
                const SizedBox(width: 8),
                Flexible(child: Text(t['foodBenefit'], style: type.display.copyWith(fontSize: 22))),
              ]),
              const SizedBox(height: 4),
              Text(t['foodBenefitLead'], style: TextStyle(fontSize: 15, height: 1.35, color: KidColors.ink.withValues(alpha: 0.8))),
              for (final g in food.benefitGroups)
                _PlaceList(
                  title: g == 'buffet' ? '🏨 ${t['foodGroupBuffet']}' : '🍽️ ${t['foodGroupRestaurant']}',
                  places: benefitsIn(g, food.benefits),
                  lang: lang,
                  googleLabel: t['foodGoogle'],
                ),
            ])
          else
            for (final f in foodsOfKind(pick, food.foods)) ...[
              _Card(children: [
                Wrap(spacing: 8, runSpacing: 4, crossAxisAlignment: WrapCrossAlignment.center, children: [
                  KidArt('food_${f.pic}', width: 52),
                  Text(f.name, style: type.display.copyWith(fontSize: 22)),
                  // 다른 언어 화면에선 그 언어 이름을 옆에 함께
                  if (lang != Lang.ko && food.names[f.name] != null) Text(food.names[f.name]!.of(lang), style: TextStyle(fontSize: 15, color: muted)),
                  if (f.seven) KidPill(t['foodSeven'], color: KidColors.yellow, fontSize: 12),
                ]),
                const SizedBox(height: 4),
                Text(f.note.of(lang), style: TextStyle(fontSize: 15, height: 1.35, color: KidColors.ink.withValues(alpha: 0.8))),
                _PlaceList(title: '👨‍👩‍👧 ${t['foodPlaces']}', places: placesFor(f.name, food.places), lang: lang, googleLabel: t['foodGoogle']),
              ]),
              const SizedBox(height: 12),
            ],

          const SizedBox(height: 4),
          Text('🌶️ ${t['foodSpicy']}', style: const TextStyle(fontSize: 14, height: 1.35)),
          const SizedBox(height: 8),
          Text(t['foodNote'], style: TextStyle(fontSize: 13, height: 1.35, color: KidColors.ink.withValues(alpha: 0.6))),
        ],
      ),
    );
  }
}

/// 오른쪽 아래에 떠 있는 '바당이의 허니-팁!' 단추(웹 HoneyTipFab). 맨 끝까지 내리지 않는 사람도 맛집 · 혜택을 찾게 해요.
/// 약속 · 안내 탭으로 가서 허니팁 칸을 화면 위로 올려요. 떠 있는 단추와 플래너의 점심 안내가 함께 써요.
void goToHoneyTip(BuildContext context) {
  final shell = AppScope.of(context).shell;
  shell.goTab(ExplorerTab.manners);
  // 탭이 바뀐 다음 화면에서 칸을 찾아 올려요(웹 scroll-mt-4 처럼 위에 살짝 여백)
  WidgetsBinding.instance.addPostFrameCallback((_) {
    final target = shell.honeyTipKey.currentContext;
    if (target != null) Scrollable.ensureVisible(target, duration: const Duration(milliseconds: 450), curve: Curves.easeOutCubic, alignment: 0.02);
  });
}

/// 누르면 허니팁 칸으로(goToHoneyTip). 아래 글을 덜 가리게 작고 살짝 투명하게.
class HoneyTipButton extends StatelessWidget {
  const HoneyTipButton({super.key, required this.lang});
  final Lang lang;

  @override
  Widget build(BuildContext context) {
    final t = AppScope.of(context).content.ui(lang);
    return Semantics(
      button: true,
      label: t['foodFab'],
      excludeSemantics: true,
      child: GestureDetector(
        onTap: () => goToHoneyTip(context),
        child: Opacity(
          opacity: 0.85,
          child: Container(
            padding: const EdgeInsets.fromLTRB(3, 3, 12, 3),
            decoration: BoxDecoration(
              color: KidColors.yellow,
              borderRadius: BorderRadius.circular(KidRadius.pill),
              border: Border.all(color: KidColors.ink, width: 2),
              boxShadow: kidPop,
            ),
            child: Row(mainAxisSize: MainAxisSize.min, children: [
              const KidArt('honey_pot', width: 28),
              const SizedBox(width: 4),
              Text(t['foodFab'], style: KidType.of(context).display.copyWith(fontSize: 13)),
            ]),
          ),
        ),
      ),
    );
  }
}

/// 갈래 칩 — 고른 것은 주황 바탕 + 그림자(웹과 같음)
class _KindChip extends StatelessWidget {
  const _KindChip({required this.icon, required this.label, required this.on, required this.onTap});
  final String icon;
  final String label;
  final bool on;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Semantics(
      button: true,
      selected: on,
      child: GestureDetector(
        onTap: onTap,
        child: Container(
          padding: const EdgeInsets.fromLTRB(5, 4, 14, 4),
          decoration: BoxDecoration(
            color: on ? KidColors.orange : Colors.white,
            borderRadius: BorderRadius.circular(KidRadius.pill),
            border: Border.all(color: KidColors.ink, width: 2),
            boxShadow: on ? kidPop : null,
          ),
          child: Row(mainAxisSize: MainAxisSize.min, children: [
            Container(
              width: 30,
              height: 30,
              alignment: Alignment.center,
              decoration: const BoxDecoration(color: Colors.white, shape: BoxShape.circle),
              child: Text(icon, style: const TextStyle(fontSize: 17)),
            ),
            const SizedBox(width: 6),
            Text(label, style: KidType.of(context).display.copyWith(fontSize: 17, color: on ? Colors.white : KidColors.ink)),
          ]),
        ),
      ),
    );
  }
}

/// 메뉴 한 장 · 혜택 칸의 흰 상자
class _Card extends StatelessWidget {
  const _Card({required this.children});
  final List<Widget> children;

  @override
  Widget build(BuildContext context) => KidBox(
        radius: KidRadius.box,
        padding: const EdgeInsets.all(12),
        child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: children),
      );
}

/// 식당 목록. 한 줄 = 구글 지도 바로가기 하나(이름 · 동네 · 혜택 · 근거 한 줄)
class _PlaceList extends StatelessWidget {
  const _PlaceList({required this.title, required this.places, required this.lang, required this.googleLabel});
  final String title;
  final List<FoodPlace> places;
  final Lang lang;
  final String googleLabel;

  @override
  Widget build(BuildContext context) {
    final muted = KidColors.ink.withValues(alpha: 0.7);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        const SizedBox(height: 14),
        Text(title, style: KidType.of(context).display.copyWith(fontSize: 18)),
        const SizedBox(height: 8),
        for (final p in places) ...[
          Semantics(
            link: true,
            label: '${p.name} $googleLabel',
            child: GestureDetector(
              onTap: () => launchUrl(googleMapUrl(p.query), mode: LaunchMode.externalApplication),
              child: KidBox(
                color: KidColors.sky,
                radius: 12,
                pop: true,
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
                child: Row(children: [
                  const Icon(Icons.place_outlined, size: 18),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      Wrap(spacing: 6, runSpacing: 2, crossAxisAlignment: WrapCrossAlignment.center, children: [
                        Text(p.name, style: const TextStyle(fontSize: 18)),
                        // 노포(오래된 동네 맛집) 표시
                        if (p.since != null) KidPill('🏮 ${oldShopLabel(p.since!, lang)}', color: KidColors.coralLight, fontSize: 12),
                      ]),
                      Text(p.area.of(lang), style: TextStyle(fontSize: 14, color: muted)),
                      if (p.benefit != null) Text('🎁 ${p.benefit!.of(lang)}', style: const TextStyle(fontSize: 14, height: 1.35)),
                      // 근거 한 줄 — 평점 · 후기, 확인 못 한 것은 그렇다고
                      if (p.note != null) Text('ℹ️ ${p.note!.of(lang)}', style: TextStyle(fontSize: 13, height: 1.35, color: KidColors.ink.withValues(alpha: 0.75))),
                    ]),
                  ),
                  const SizedBox(width: 6),
                  // 휴대폰 폭에선 아이콘만 — 동네 이름이 접히지 않게(읽어 주기는 위 label 로)
                  Container(
                    padding: const EdgeInsets.all(6),
                    decoration: BoxDecoration(color: KidColors.mint, borderRadius: BorderRadius.circular(KidRadius.pill)),
                    child: const Icon(Icons.open_in_new, size: 14),
                  ),
                ]),
              ),
            ),
          ),
          const SizedBox(height: 8),
        ],
      ],
    );
  }
}
