import 'package:flutter/material.dart';

import '../app_scope.dart';
import '../brand.dart';
import '../theme.dart';
import 'tabs/coast_tab.dart';
import 'tabs/home_tab.dart';
import 'tabs/manners_tab.dart';
import 'tabs/sea_life_tab.dart';
import 'tabs/words_tab.dart';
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
      listenable: shell,
      builder: (context, _) {
        final lang = shell.lang;
        final t = scope.content.ui(lang);
        final tabs = [
          (icon: Icons.home_outlined, on: Icons.home, label: Brand.homeTab[lang]!),
          (icon: Icons.map_outlined, on: Icons.map, label: t['navCoast']),
          (icon: Icons.style_outlined, on: Icons.style, label: t['navWords']),
          (icon: Icons.set_meal_outlined, on: Icons.set_meal, label: t['navSea']),
          (icon: Icons.verified_user_outlined, on: Icons.verified_user, label: t['navManners']),
        ];
        return Scaffold(
          appBar: AppBar(
            titleSpacing: 16,
            title: Row(
              children: [
                const _BrandStar(),
                const SizedBox(width: 8),
                Flexible(
                  child: Text(t['brand'],
                      overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 22, fontWeight: FontWeight.w700)),
                ),
              ],
            ),
            actions: [LangMenu()],
          ),
          // IndexedStack: 탭을 바꿔도 각 화면이 상태(고른 권역, 퀴즈 번호, 게임 판)를 유지합니다.
          body: IndexedStack(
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
                  NavigationDestination(icon: Icon(tab.icon), selectedIcon: Icon(tab.on), label: tab.label),
              ],
            ),
          ),
        );
      },
    );
  }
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
