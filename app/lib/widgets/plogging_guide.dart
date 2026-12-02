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
    const h4 = TextStyle(fontSize: 20, fontWeight: FontWeight.w700);

    return KidBox(
      pop: true,
      padding: const EdgeInsets.all(18),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text('👟🧤 ${t['plogTitle']}', style: const TextStyle(fontSize: 23, fontWeight: FontWeight.w700, height: 1.25)),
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
        ],
      ),
    );
  }
}
