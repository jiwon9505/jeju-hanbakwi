// 맨 끝 마무리(웹 ClosingSection) — ① 바당이의 손하트 마무리 인사(🔊 듣기)
// ② 제주에서 궁금하거나 도움이 필요할 때 연락처. 번호는 공식 누리집에서 확인한 것만(content.json 의 contacts).
// ③ 바당이의 허니팁(아이와 갈 맛집 · 어린이 혜택)
import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';

import '../app_scope.dart';
import '../logic/explorer_logic.dart' show keepWords;
import '../logic/voice_clip.dart';
import '../models/lang.dart';
import '../speech.dart';
import '../theme.dart';
import 'kid_food_tip.dart';
import 'kid_ui.dart';

class ClosingSection extends StatelessWidget {
  const ClosingSection({super.key, required this.lang});
  final Lang lang;

  @override
  Widget build(BuildContext context) {
    final scope = AppScope.of(context);
    final c = scope.content;
    final t = c.ui(lang);

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        // ① 바당이 마무리 인사 — 손하트 자세
        Row(
          crossAxisAlignment: CrossAxisAlignment.end,
          children: [
            const ExcludeSemantics(child: KidArt('intro_kid_heart', width: 96)),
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
                        child: Text(keepWords(t['byeHello']), // 세 줄 인사, 한국어 낱말은 쪼개지지 않게
                             textAlign: TextAlign.center, style: KidType.of(context).roundAt(19).copyWith(height: 1.35)),
                      ),
                      IconButton.filled(
                        tooltip: t['introListen'],
                        style: IconButton.styleFrom(
                          backgroundColor: KidColors.yellow,
                          foregroundColor: KidColors.ink,
                          side: const BorderSide(color: KidColors.ink, width: 2),
                        ),
                        onPressed: () => scope.speaker.say(t['byeHello'], lang: lang, voice: c.badangVoice, clip: badangClip(BadangClip.bye, lang)),
                        icon: const Icon(Icons.volume_up, size: 20),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ],
        ),

        // ② 도움이 필요할 때
        const SizedBox(height: 8),
        KidBox(
          pop: true,
          padding: const EdgeInsets.all(18),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Text('☎️ ${t['contactTitle']}', style: KidType.of(context).displayAt(23).copyWith(height: 1.25)),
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

        // ③ 바당이의 허니팁 — 메뉴를 고르면 아이와 가기 좋은 식당 + 구글 지도(웹과 같은 자리)
        const SizedBox(height: 16),
        KidFoodTip(lang: lang),

        // ④ AI 실사화 이미지 · AI 생성 영상 안내 — 웹 바닥글(SiteFooter)의 한 칸을 앱 맨 끝에 그대로 밝혀요
        const SizedBox(height: 16),
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 4),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(t['footAiT'], style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w700)),
              const SizedBox(height: 4),
              for (final key in const ['footAiPhoto', 'videoAi', 'aiUse'])
                Padding(
                  padding: const EdgeInsets.only(bottom: 2),
                  child: Text(t[key], style: TextStyle(fontSize: 13, height: 1.4, color: KidColors.ink.withValues(alpha: 0.65))),
                ),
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
            Text(number, style: KidType.of(context).displayAt(20)),
          ]),
        ),
      ),
    );
  }
}
