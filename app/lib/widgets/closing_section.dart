// 맨 끝 마무리(웹 ClosingSection) — ① 꼬마 탐험대 여행 정리(누르면 그 탭으로) ② 바당이의 마무리 인사(🔊 듣기)
// ③ 제주에서 궁금하거나 도움이 필요할 때 연락처. 번호는 공식 누리집에서 확인한 것만(content.json 의 contacts).
import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';

import '../app_scope.dart';
import '../logic/explorer_logic.dart';
import '../models/lang.dart';
import '../theme.dart';
import 'kid_ui.dart';

class ClosingSection extends StatelessWidget {
  const ClosingSection({super.key, required this.lang});
  final Lang lang;

  @override
  Widget build(BuildContext context) {
    final scope = AppScope.of(context);
    final c = scope.content;
    final t = c.ui(lang);
    final steps = closingSteps(t);

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        // ① 여행 정리 — 웹은 그 자리로 내려가고, 앱은 그 탭으로 바꿉니다.
        Text('🧭 ${t['byeTitle']}', style: const TextStyle(fontSize: 28, fontWeight: FontWeight.w700, height: 1.2)),
        const SizedBox(height: 8),
        Text(t['byeLead'], style: TextStyle(fontSize: 17, height: 1.5, color: KidColors.ink.withValues(alpha: 0.8))),
        const SizedBox(height: 14),
        for (var i = 0; i < steps.length; i++) ...[
          Semantics(
            button: true,
            child: GestureDetector(
              onTap: () => scope.shell.goTab(steps[i].tab),
              child: KidBox(
                radius: 16,
                pop: true,
                padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Container(
                      width: 36,
                      height: 36,
                      alignment: Alignment.center,
                      decoration: const BoxDecoration(color: KidColors.ink, shape: BoxShape.circle),
                      child: Text('${i + 1}', style: const TextStyle(color: Colors.white, fontSize: 17, fontWeight: FontWeight.w700)),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text('${steps[i].icon} ${steps[i].title}',
                              style: const TextStyle(fontSize: 19, fontWeight: FontWeight.w700, height: 1.25)),
                          const SizedBox(height: 2),
                          Text(steps[i].desc,
                              style: TextStyle(fontSize: 15, height: 1.35, color: KidColors.ink.withValues(alpha: 0.75))),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
          const SizedBox(height: 10),
        ],

        // ② 바당이 마무리 인사
        const SizedBox(height: 18),
        Row(
          crossAxisAlignment: CrossAxisAlignment.end,
          children: [
            const ExcludeSemantics(child: KidArt('intro_kid', width: 96)),
            const SizedBox(width: 6),
            Expanded(
              child: Padding(
                padding: const EdgeInsets.only(bottom: 48),
                child: KidBox(
                  radius: 24,
                  pop: true,
                  padding: const EdgeInsets.fromLTRB(16, 12, 8, 12),
                  child: Row(
                    children: [
                      Expanded(
                        child: Text(t['byeHello'], textAlign: TextAlign.center, style: const TextStyle(fontSize: 18, height: 1.35)),
                      ),
                      IconButton.filled(
                        tooltip: t['introListen'],
                        style: IconButton.styleFrom(
                          backgroundColor: KidColors.yellow,
                          foregroundColor: KidColors.ink,
                          side: const BorderSide(color: KidColors.ink, width: 2),
                        ),
                        onPressed: () => scope.speaker.speak(t['byeHello'], lang: lang, voice: c.badangVoice),
                        icon: const Icon(Icons.volume_up, size: 20),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ],
        ),

        // ③ 도움이 필요할 때
        const SizedBox(height: 8),
        KidBox(
          pop: true,
          padding: const EdgeInsets.all(18),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Text('☎️ ${t['contactTitle']}', style: const TextStyle(fontSize: 23, fontWeight: FontWeight.w700, height: 1.25)),
              const SizedBox(height: 12),
              for (final ct in c.contacts) ...[
                KidBox(
                  // 119 · 112 처럼 급할 때 거는 번호는 다른 색으로 눈에 띄게
                  color: ct.urgent ? KidColors.coralLight : KidColors.sky,
                  radius: 14,
                  padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      // 이름은 왼쪽, 거는 단추는 오른쪽(웹과 같음). 이름이 길면 줄을 바꿔요.
                      Row(
                        children: [
                          Expanded(child: Text(t[ct.name], style: const TextStyle(fontSize: 18))),
                          const SizedBox(width: 10),
                          _CallButton(number: ct.number, tel: ct.tel),
                        ],
                      ),
                      const SizedBox(height: 4),
                      Text(t[ct.desc], style: TextStyle(fontSize: 14, height: 1.35, color: KidColors.ink.withValues(alpha: 0.75))),
                    ],
                  ),
                ),
                const SizedBox(height: 10),
              ],
              Text(t['contactNote'], style: TextStyle(fontSize: 13, color: KidColors.ink.withValues(alpha: 0.6))),
            ],
          ),
        ),
      ],
    );
  }
}

/// 번호를 누르면 전화 앱이 열려요(웹 tel: 링크).
class _CallButton extends StatelessWidget {
  const _CallButton({required this.number, required this.tel});
  final String number;
  final String tel;

  @override
  Widget build(BuildContext context) {
    return Semantics(
      link: true,
      child: GestureDetector(
        onTap: () => launchUrl(Uri(scheme: 'tel', path: tel)),
        child: Container(
          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(KidRadius.pill),
            border: Border.all(color: KidColors.ink, width: 2),
          ),
          child: Row(mainAxisSize: MainAxisSize.min, children: [
            const Icon(Icons.phone, size: 16),
            const SizedBox(width: 6),
            Text(number, style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w700)),
          ]),
        ),
      ),
    );
  }
}
