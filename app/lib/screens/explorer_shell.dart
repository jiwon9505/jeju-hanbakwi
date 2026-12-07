import 'package:flutter/material.dart';
import 'package:flutter_svg/flutter_svg.dart';

import '../app_scope.dart';
import '../brand.dart';
import '../theme.dart';
import 'tabs/coast_tab.dart';
import 'tabs/home_tab.dart';
import 'tabs/manners_tab.dart';
import 'tabs/sea_life_tab.dart';
import 'tabs/words_tab.dart';
import '../logic/explorer_logic.dart';
import '../logic/kid_food_logic.dart';
import '../widgets/age_picker.dart';
import '../widgets/badang_planner.dart';
import '../widgets/guardian_sheet.dart';
import '../widgets/kid_food_tip.dart';
import '../widgets/lang_switch.dart';

/// 탭 다섯 개를 담는 틀. 웹은 한 페이지를 내려 보며 구역을 옮기지만, 앱은 웹의 메뉴(해안 지도 · 바다 낱말 · 바닷속 친구 ·
/// 약속 · 안내)를 하단 탭으로 나눴습니다. 쓰레기 줍기 게임은 웹처럼 '약속 · 안내' 아래에 이어 둡니다.
class ExplorerShell extends StatelessWidget {
  const ExplorerShell({super.key});

  @override
  Widget build(BuildContext context) {
    final scope = AppScope.of(context);
    final shell = scope.shell;
    return ListenableBuilder(
      listenable: Listenable.merge([shell, scope.data.age]),
      builder: (context, _) {
        final lang = shell.lang;
        final t = scope.content.ui(lang);
        final tabs = [
          // 그림은 assets/nav/*.svg — 웹 그림처럼 굵은 테두리에 웃는 얼굴(초가집 · 지도 · 말풍선 · 물고기 · 하트)
          (icon: 'home', label: Brand.homeTab[lang]!),
          (icon: 'map', label: t['navCoast']),
          (icon: 'words', label: t['navWords']),
          (icon: 'sea', label: t['navSea']),
          (icon: 'promise', label: t['navManners']),
        ];
        return Scaffold(
          appBar: AppBar(
            titleSpacing: 16,
            // 이름은 모든 언어에서 같은 22 크기. 영어처럼 길어 오른쪽 단추(나이대 · 보호자 · 언어)와 겹칠 만하면
            // 글자를 줄이지 않고 두 줄로 바꿉니다('Little / Explorers').
            // 일본어 · 중국어는 띄어쓰기가 없어 두 줄로 꺾으면 낱말 중간이 잘려('ちびっ/こ探…') 예전처럼 별 · 이름을 함께 작게.
            // 두 줄로도 안 들어갈 만큼 자리가 아주 좁을 때(아주 작은 폰 · 글자 확대)도 마찬가지.
            title: LayoutBuilder(builder: (context, box) {
              final name = Text(t['brand'], maxLines: 2, style: KidType.of(context).display.copyWith(fontSize: 22, height: 1.05));
              const star = [_BrandStar(), SizedBox(width: 8)];
              if (KidFonts.korean(lang) && box.maxWidth >= 110) return Row(children: [...star, Flexible(child: name)]);
              return FittedBox(
                fit: BoxFit.scaleDown,
                alignment: Alignment.centerLeft,
                child: Row(mainAxisSize: MainAxisSize.min, children: [...star, name]),
              );
            }),
            // 오른쪽 위: 나이대 · 보호자 한눈 보기(오늘 신호등 · 안전수칙 · 긴급 전화) + 언어
            // 휴대폰 폭(480 미만)에서는 보호자 단추를 그림만 — 세 단추가 한 줄에 들어가게
            actions: [
              AgeButton(lang: lang),
              GuardianButton(lang: lang, compact: MediaQuery.sizeOf(context).width < 480),
              LangMenu(),
            ],
          ),
          // IndexedStack: 탭을 바꿔도 각 화면이 상태(고른 권역, 퀴즈 번호, 게임 판)를 유지합니다.
          body: Stack(
            children: [
              IndexedStack(
                index: shell.tab,
                children: [
                  // 보이지 않는 탭의 움직임(배 · 꽃게 같은 꾸밈)은 멈춰 둡니다(배터리 아끼기)
                  for (final (i, tab) in [
                    HomeTab(lang: lang),
                    CoastTab(lang: lang),
                    WordsTab(lang: lang),
                    SeaLifeTab(lang: lang),
                    MannersTab(lang: lang),
                  ].indexed)
                    TickerMode(enabled: i == shell.tab, child: tab),
                ],
              ),
              // 나이대 고르기 창: 저장된 값이 없으면 시작 화면이 걷힌 뒤 한 번, 그 뒤로는 머리말 단추로
              if (scope.data.age.asking) AgeSheet(lang: lang),
            ],
          ),
          // 오른쪽 아래: 바당이의 허니-팁!(허니팁 칸으로 데려가기) + 바당이 플래너(웹의 걸어 다니는 바당이)
          // 위아래로 쌓아요: 옆으로 나란히 두면 영어 · 일본어 문구가 휴대폰 폭을 넘어요
          // 나이대 창이 떠 있는 동안에는 숨겨요(창의 단추를 가리지 않게)
          floatingActionButton: scope.data.age.asking ? null : Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.end,
            children: [
              // 허니팁 칸이 화면에 보이는 동안엔 숨어요(가리지 않게)
              if (showHoneyFab(tab: shell.tab, mannersTab: ExplorerTab.manners, tipOnScreen: shell.honeyTipOnScreen)) ...[
                HoneyTipButton(lang: lang),
                const SizedBox(height: 8),
              ],
              BadangPlannerButton(lang: lang),
            ],
          ),
          bottomNavigationBar: Container(
            decoration: const BoxDecoration(border: Border(top: BorderSide(color: KidColors.ink, width: kidBorder))),
            child: NavigationBar(
              selectedIndex: shell.tab,
              onDestinationSelected: (i) {
                scope.speaker.stop(); // 다른 탭으로 가면 읽던 소리를 멈춥니다
                shell.goTab(i);
              },
              destinations: [
                for (final tab in tabs)
                  NavigationDestination(
                    icon: _NavIcon(tab.icon),
                    selectedIcon: _NavIcon(tab.icon, selected: true),
                    label: tab.label,
                  ),
              ],
            ),
          ),
        );
      },
    );
  }
}

/// 하단 탭 그림. 고른 탭은 조금 크게 '퐁' 하고 커져요. 이름은 탭 글자가 읽어 주므로 그림은 읽지 않습니다.
class _NavIcon extends StatelessWidget {
  const _NavIcon(this.name, {this.selected = false});
  final String name;
  final bool selected;

  @override
  Widget build(BuildContext context) => TweenAnimationBuilder<double>(
        tween: Tween(begin: 32, end: selected ? 38 : 32),
        duration: const Duration(milliseconds: 260),
        curve: Curves.easeOutBack,
        // 자리는 늘 38 로 두어, 그림이 커져도 아래 탭 글자가 밀려 내려가지 않게 합니다.
        builder: (context, size, _) => SizedBox.square(
          dimension: 38,
          child: Center(child: SvgPicture.asset('assets/nav/$name.svg', width: size, height: size, excludeFromSemantics: true)),
        ),
      );
}

/// 머리의 주황 별(웹 헤더의 별 모양 로고)
class _BrandStar extends StatelessWidget {
  const _BrandStar();

  @override
  Widget build(BuildContext context) => const SizedBox(width: 30, height: 30, child: CustomPaint(painter: _StarPainter()));
}

class _StarPainter extends CustomPainter {
  const _StarPainter();

  static const _points = [
    50, 0, 61, 30, 95, 20, 72, 46, 100, 62, 66, 66, 70, 100, 50, 74, 30, 100, 34, 66, 0, 62, 28, 46, 5, 20, 39, 30, //
  ];

  @override
  void paint(Canvas canvas, Size size) {
    final s = size.width / 100;
    final path = Path()..moveTo(_points[0] * s, _points[1] * s);
    for (var i = 2; i < _points.length; i += 2) {
      path.lineTo(_points[i] * s, _points[i + 1] * s);
    }
    canvas.drawPath(path..close(), Paint()..color = KidColors.orange);
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}
