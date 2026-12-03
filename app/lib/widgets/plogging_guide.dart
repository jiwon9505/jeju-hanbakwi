// 쓰레기 줍기 게임 아래 — "진짜 바닷가에서 해 봐요" 어린이 플로깅(걷기 + 쓰레기 줍기) 안내(웹 PloggingGuide).
// ① 가족이 걷기 좋은 모래 해변 ② 함께하는 방법(확인한 공식 · 단체 누리집만) ③ 안전 약속.
// 일정 · 모집은 자주 바뀌어서 앱에 적지 않고 링크로만 안내합니다(지어내지 않음).
import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';

import '../app_scope.dart';
import '../logic/explorer_logic.dart';
import '../models/lang.dart';
import '../theme.dart';
import 'kid_ui.dart';

class PloggingGuide extends StatelessWidget {
  const PloggingGuide({super.key, required this.lang});
  final Lang lang;

  @override
  Widget build(BuildContext context) {
    final scope = AppScope.of(context);
    final c = scope.content;
    final t = c.ui(lang);
    final rules = [t['plogRule1'], t['plogRule2'], t['plogRule3'], t['plogRule4'], t['plogRule5']];
    final h4 = KidType.of(context).display.copyWith(fontSize: 20);

    return KidBox(
      pop: true,
      padding: EdgeInsets.zero,
      child: ClipRRect(
        borderRadius: BorderRadius.circular(KidRadius.card - kidBorder),
        child: Stack(
          children: [
            // 흰 바탕 뒤에 옅게 깔리는 '바다 쓰레기로 만든 것들' 그림(웹 UpcycleBackdrop) — 아래 글로 '그림 예시'라고 밝혀요
            const Positioned.fill(child: _UpcycleBackdrop()),
            Padding(
              padding: const EdgeInsets.all(18),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('👟🧤 ${t['plogTitle']}', style: KidType.of(context).display.copyWith(fontSize: 23, height: 1.25)),
                  const SizedBox(height: 6),
                  Text(t['plogLead'], style: TextStyle(fontSize: 16, height: 1.5, color: KidColors.ink.withValues(alpha: 0.8))),

                  // ① 가족이 걷기 좋은 모래 해변
                  const SizedBox(height: 18),
                  Text('① ${t['plogWhere']}', style: h4),
                  const SizedBox(height: 8),
                  Wrap(
                    spacing: 8,
                    runSpacing: 8,
                    children: [
                      for (final b in beachSpots(c))
                        KidPill('${b.spot.name.of(lang)} · ${c.regionText(b.region, lang, 0)}', color: KidColors.sky, fontSize: 15),
                    ],
                  ),
                  // 웹은 #coast 로 내려가지만, 앱은 해안 탭으로 바꿉니다.
                  TextButton(
                    style: TextButton.styleFrom(padding: EdgeInsets.zero, foregroundColor: KidColors.ink),
                    onPressed: () => scope.shell.goTab(ExplorerTab.coast),
                    child: Text(t['plogMap'], style: const TextStyle(fontSize: 15, decoration: TextDecoration.underline)),
                  ),

                  // ② 함께하는 방법
                  const SizedBox(height: 10),
                  Text('② ${t['plogJoin']}', style: h4),
                  const SizedBox(height: 8),
                  for (final link in c.ploggingLinks) ...[
                    Semantics(
                      link: true,
                      child: GestureDetector(
                        onTap: () => launchUrl(Uri.parse(link.href), mode: LaunchMode.externalApplication),
                        child: KidBox(
                          color: KidColors.mintLight,
                          radius: 14,
                          pop: true,
                          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Row(children: [
                                Flexible(child: Text(t[link.title], style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700))),
                                const Padding(padding: EdgeInsets.only(left: 6), child: Icon(Icons.open_in_new, size: 16)),
                              ]),
                              const SizedBox(height: 2),
                              Text(t[link.desc], style: TextStyle(fontSize: 14, color: KidColors.ink.withValues(alpha: 0.7))),
                            ],
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(height: 8),
                  ],

                  // ③ 안전 약속
                  const SizedBox(height: 10),
                  Text('③ ${t['plogSafe']}', style: h4),
                  const SizedBox(height: 8),
                  for (final r in rules)
                    Padding(
                      padding: const EdgeInsets.only(bottom: 6),
                      child: Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const ExcludeSemantics(child: Text('✅ ', style: TextStyle(fontSize: 16))),
                          Expanded(child: Text(r, style: const TextStyle(fontSize: 16, height: 1.4))),
                        ],
                      ),
                    ),
                  const SizedBox(height: 10),
                  Text('♻️ ${t['plogUpcycle']}', style: TextStyle(fontSize: 12, height: 1.5, color: KidColors.ink.withValues(alpha: 0.6))),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

/// 되살림 그림 다섯 장(upcycle_0~4.svg, 웹에서 옮긴 그림). 글이 많은 가운데를 비우고 가장자리에 흩어 놓아요.
/// 좁은 화면은 셋만, 넓은 화면(640 이상)은 다섯 — 웹의 sm 기준과 같게. 눌리지 않고 화면 읽기에서 숨겨요.
class _UpcycleBackdrop extends StatelessWidget {
  const _UpcycleBackdrop();

  @override
  Widget build(BuildContext context) {
    return IgnorePointer(
      child: ExcludeSemantics(
        child: LayoutBuilder(builder: (context, box) {
          final wide = box.maxWidth >= 640;
          final h = box.maxHeight;
          Widget art(int i, double width, double deg) =>
              Opacity(opacity: 0.22, child: Transform.rotate(angle: deg * 3.14159265 / 180, child: KidArt('upcycle_$i', width: width)));
          return Stack(
            clipBehavior: Clip.hardEdge,
            children: [
              Positioned(right: -10, top: 12, child: art(0, wide ? 150 : 120, 8)),
              if (wide) Positioned(left: -8, top: h * 0.34, child: art(1, 84, -10)),
              if (wide) Positioned(right: 8, top: h * 0.46, child: art(2, 96, 6)),
              Positioned(left: 4, bottom: 64, child: art(3, 92, -6)),
              Positioned(right: 12, bottom: 12, child: art(4, wide ? 140 : 120, -4)),
            ],
          );
        }),
      ),
    );
  }
}
