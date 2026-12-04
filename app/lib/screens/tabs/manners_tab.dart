// 약속 · 안내 탭 — 웹 순서 그대로: 핵심 구성 4 쓰레기 줍기 게임 · 플로깅 안내 → 핵심 구성 5 지킬 것 · 공식 안내 → 마무리.
// 배편 · 개방 시간 · 플로깅 일정은 지어내지 않고 공식 링크로만 안내합니다.
import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';

import '../../app_scope.dart';
import '../../logic/explorer_logic.dart';
import '../../logic/voice_clip.dart';
import '../../models/explorer_content.dart';
import '../../models/lang.dart';
import '../../speech.dart';
import '../../theme.dart';
import '../../widgets/beach_game_view.dart';
import '../../widgets/closing_section.dart';
import '../../widgets/cloud_bubble.dart';
import '../../widgets/kid_ui.dart';
import '../../widgets/plogging_guide.dart';

class MannersTab extends StatelessWidget {
  const MannersTab({super.key, required this.lang});
  final Lang lang;

  @override
  Widget build(BuildContext context) {
    final c = AppScope.of(context).content;
    final t = c.ui(lang);
    final rules = [
      (title: t['r1'], desc: t['r1d'], bg: KidColors.coralLight, star: KidColors.orange, tilt: -0.2),
      (title: t['r2'], desc: t['safeFarm'], bg: KidColors.mintLight, star: KidColors.yellow, tilt: 0.1),
      (title: t['r3'], desc: t['r3d'], bg: KidColors.limeLight, star: KidColors.blue, tilt: -0.1),
    ];
    return TabPage(
      color: KidColors.yellowLight,
      children: [
        BeachGameView(lang: lang),
        const SizedBox(height: 24),
        // 게임 다음엔 진짜 바닷가에서 — 어린이 플로깅 안내
        PloggingGuide(lang: lang),
        const SizedBox(height: 28),
        const Divider(thickness: kidBorder, color: KidColors.ink),
        const SizedBox(height: 20),
        SectionHead(label: t['sec5Label'], title: t['sec3Title']),
        const SizedBox(height: 12),
        // 해녀 이모가 테왁 옆에서 손을 흔들며 제주어로 "눈으로만 봅서예!" — 아래 작은 글씨는 뜻(눈으로만 감상해 주세요).
        // 제주어 말은 번역하지 않고 어느 언어 화면에서나 그대로 두고, 🔊 를 누르면 해녀 할머니 목소리로 한국어 그대로 읽어요.
        Row(
          crossAxisAlignment: CrossAxisAlignment.end,
          children: [
            const ExcludeSemantics(child: KidArt('haenyeo_imo', width: 96)),
            const SizedBox(width: 30),
            Expanded(
              child: Padding(
                padding: const EdgeInsets.only(bottom: 40),
                // 글은 가운데 정렬, 문장마다 줄바꿈(낱말은 쪼개지 않게). 🔊 는 글 아래에 두어 글이 구름 폭을 다 쓰게 했어요
                // (옆에 두면 일본어 · 중국어 화면에서 "봅서/예!" 처럼 낱말이 잘렸어요)
                child: CloudBubble(
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Semantics(
                        label: '${c.haenyeoImoLine} ${t['badge']}',
                        excludeSemantics: true,
                        child: Column(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Text(bubbleText(c.haenyeoImoLine),
                                textAlign: TextAlign.center,
                                style: KidType.of(context).round.copyWith(fontSize: 18, height: 1.3)),
                            const SizedBox(height: 2),
                            Text(keepWords(t['badge']),
                                textAlign: TextAlign.center,
                                style: TextStyle(fontSize: 13, color: KidColors.ink.withValues(alpha: 0.7))),
                          ],
                        ),
                      ),
                      const SizedBox(height: 4),
                      IconButton.filled(
                        tooltip: t['listen'],
                        style: IconButton.styleFrom(
                          backgroundColor: KidColors.yellow,
                          foregroundColor: KidColors.ink,
                          side: const BorderSide(color: KidColors.ink, width: 2),
                        ),
                        onPressed: () => AppScope.of(context)
                            .speaker
                            .say(c.haenyeoImoLine, lang: Lang.ko, voice: c.haenyeoImoVoice, clip: imoClip),
                        icon: const Icon(Icons.volume_up, size: 20),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ],
        ),
        const SizedBox(height: 16),
        for (final r in rules) ...[
          KidBox(
            color: r.bg,
            radius: 16,
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 14),
            child: Row(
              children: [
                Transform.rotate(angle: r.tilt, child: Icon(Icons.star_rounded, size: 40, color: r.star, shadows: const [Shadow(color: KidColors.ink, offset: Offset(2, 2))])),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Text(r.title, style: const TextStyle(fontSize: 19, fontWeight: FontWeight.w700)),
                    const SizedBox(height: 2),
                    Text(r.desc, style: TextStyle(fontSize: 15, color: KidColors.ink.withValues(alpha: 0.8))),
                  ]),
                ),
              ],
            ),
          ),
          const SizedBox(height: 10),
        ],
        Text(t['wave'], style: TextStyle(fontSize: 15, color: KidColors.ink.withValues(alpha: 0.8))),
        const SizedBox(height: 28),
        Text(t['officialTitle'], style: KidType.of(context).display.copyWith(fontSize: 26)),
        const SizedBox(height: 8),
        Text(t['officialNote'], style: TextStyle(fontSize: 15, height: 1.5, color: KidColors.ink.withValues(alpha: 0.8))),
        const SizedBox(height: 14),
        for (final link in c.officialLinks) ...[
          _OfficialLink(title: t[link.id], desc: t['${link.id}D'], href: link.href),
          const SizedBox(height: 10),
        ],
        // 꽃게 한 마리(꾸밈)
        const Align(alignment: Alignment.centerLeft, child: _WalkingCrab()),
        const SizedBox(height: 20),
        const Divider(thickness: kidBorder, color: KidColors.ink),
        const SizedBox(height: 20),
        // 맨 끝: 여행 정리 · 바당이 마무리 인사 · 도움이 필요할 때 연락처
        ClosingSection(lang: lang),
      ],
    );
  }
}

class _OfficialLink extends StatelessWidget {
  const _OfficialLink({required this.title, required this.desc, required this.href});
  final String title;
  final String desc;
  final String? href;

  @override
  Widget build(BuildContext context) {
    final body = Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(children: [
          Flexible(child: Text(title, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700))),
          if (href != null) const Padding(padding: EdgeInsets.only(left: 6), child: Icon(Icons.open_in_new, size: 16)),
        ]),
        const SizedBox(height: 2),
        Text(desc, style: TextStyle(fontSize: 14, color: KidColors.muted)),
      ],
    );
    // 주소를 아직 정하지 못한 칸(href: null)은 링크 대신 자리만 보여 줍니다(지어내지 않음).
    if (href == null) return KidBox(faint: true, radius: KidRadius.box, padding: const EdgeInsets.all(14), child: body);
    return Semantics(
      link: true,
      child: GestureDetector(
        onTap: () => launchUrl(Uri.parse(href!), mode: LaunchMode.externalApplication),
        child: KidBox(radius: KidRadius.box, pop: true, padding: const EdgeInsets.all(14), child: body),
      ),
    );
  }
}

/// 옆걸음으로 왔다 갔다 하는 꽃게(웹 WalkingCrab). 움직임을 끈 기기에서는 가만히 있어요.
class _WalkingCrab extends StatefulWidget {
  const _WalkingCrab();

  @override
  State<_WalkingCrab> createState() => _WalkingCrabState();
}

class _WalkingCrabState extends State<_WalkingCrab> with SingleTickerProviderStateMixin {
  late final AnimationController _c = AnimationController(vsync: this, duration: const Duration(seconds: 6));

  // 움직임을 끈 기기(접근성 설정)에서는 처음부터 돌리지 않습니다.
  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (MediaQuery.disableAnimationsOf(context)) {
      _c.stop();
    } else if (!_c.isAnimating) {
      _c.repeat(reverse: true);
    }
  }

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      height: 80,
      child: LayoutBuilder(builder: (context, box) {
        final room = (box.maxWidth - 78).clamp(0.0, 600.0);
        return AnimatedBuilder(
          animation: _c,
          builder: (context, child) => Padding(
            padding: EdgeInsets.only(left: MediaQuery.disableAnimationsOf(context) ? 0 : room * _c.value),
            child: child,
          ),
          child: const ExcludeSemantics(child: KidArt('crab', width: 78, height: 78)),
        );
      }),
    );
  }
}
