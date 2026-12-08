// 꼬마 탐험대 시작 화면(웹 ExplorerIntro). 배를 탄 바당이를 누르거나 '탐험 시작'을 누르면 탭 화면이 나옵니다.
import 'package:flutter/material.dart';

import '../app_scope.dart';
import '../logic/explorer_logic.dart' show keepWords;
import '../logic/voice_clip.dart';
import '../speech.dart';
import '../theme.dart';
import '../widgets/kid_ui.dart';
import '../widgets/lang_switch.dart';
import '../widgets/sail_transition.dart';

class IntroScreen extends StatefulWidget {
  const IntroScreen({super.key});

  @override
  State<IntroScreen> createState() => _IntroScreenState();
}

class _IntroScreenState extends State<IntroScreen> {
  bool _sailing = false; // 출항 화면 전환 중

  @override
  Widget build(BuildContext context) {
    final scope = AppScope.of(context);
    final shell = scope.shell;
    return ListenableBuilder(
      listenable: shell,
      builder: (context, _) {
        final lang = shell.lang;
        final t = scope.content.ui(lang);
        void start() {
          if (_sailing) return; // 두 번 눌러도 처음부터 다시 하지 않게
          // 바당이: "좋아, 날 따라와!" — 누르는 순간 말하게 하고, 은은한 제주 밤바다 배경음악을 켭니다
          scope.speaker.say(t['introGo'], lang: lang, voice: scope.content.badangVoice, clip: badangClip(BadangClip.go, lang));
          scope.bgm?.playIfWanted();
          // 움직임을 끈 기기는 바로, 아니면 출항 전환(2.6초)을 거쳐 탭 화면으로
          if (MediaQuery.disableAnimationsOf(context)) {
            shell.startExploring();
          } else {
            setState(() => _sailing = true);
          }
        }

        return Scaffold(
          backgroundColor: KidColors.seaLight,
          body: SafeArea(
            child: Stack(
              children: [
                // 바닥의 파도(꾸밈)
                const Positioned(left: 0, right: 0, bottom: 0, height: 90, child: _Waves()),
                ListView(
                  padding: const EdgeInsets.fromLTRB(16, 12, 16, 110),
                  children: [
                    Align(
                      alignment: Alignment.centerRight,
                      child: SingleChildScrollView(scrollDirection: Axis.horizontal, child: LangSwitch()),
                    ),
                    const SizedBox(height: 16),
                    Text(t['brand'],
                        textAlign: TextAlign.center,
                        style: KidType.of(context).displayAt(46).copyWith(height: 1)),
                    const SizedBox(height: 8),
                    Text('${t['heroTitle1']} ${t['heroTitle2']}', textAlign: TextAlign.center, style: const TextStyle(fontSize: 20)),
                    const SizedBox(height: 22),
                    // 말풍선 + 🔊 바당이 말 듣기
                    Center(
                      child: ConstrainedBox(
                        constraints: const BoxConstraints(maxWidth: 440),
                        child: KidBox(
                          radius: 30,
                          pop: true,
                          padding: const EdgeInsets.fromLTRB(20, 14, 12, 14),
                          child: Row(
                            children: [
                              Expanded(
                                child: Text(keepWords(t['introHello']), // 세 줄 인사 — 한국어 낱말이 가운데서 쪼개지지 않게
                                    textAlign: TextAlign.center, style: KidType.of(context).roundAt(19).copyWith(height: 1.4)),
                              ),
                              IconButton.filled(
                                tooltip: t['introListen'],
                                style: IconButton.styleFrom(backgroundColor: KidColors.yellow, foregroundColor: KidColors.ink),
                                onPressed: () =>
                                    scope.speaker.say(t['introHello'], lang: lang, voice: scope.content.badangVoice, clip: badangClip(BadangClip.hello, lang)),
                                icon: const Icon(Icons.volume_up),
                              ),
                            ],
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(height: 12),
                    Center(
                      child: Semantics(
                        button: true,
                        label: t['introKidLabel'],
                        child: GestureDetector(onTap: start, child: const _BobbingBoat()),
                      ),
                    ),
                    const SizedBox(height: 12),
                    Center(child: KidButton(label: t['introStart'], onPressed: start)),
                    const SizedBox(height: 10),
                    Text(t['introHint'], textAlign: TextAlign.center, style: TextStyle(fontSize: 15, color: KidColors.muted)),
                  ],
                ),
                // 출항 화면 전환: 끝나면 탭 화면으로(웹 SailTransition)
                if (_sailing) Positioned.fill(child: SailTransition(text: t['sailText'], onDone: shell.startExploring)),
              ],
            ),
          ),
        );
      },
    );
  }
}

/// 배가 살랑 흔들리는 바당이(웹의 .intro-boat 움직임)
class _BobbingBoat extends StatefulWidget {
  const _BobbingBoat();

  @override
  State<_BobbingBoat> createState() => _BobbingBoatState();
}

class _BobbingBoatState extends State<_BobbingBoat> with SingleTickerProviderStateMixin {
  late final AnimationController _c = AnimationController(vsync: this, duration: const Duration(milliseconds: 1800));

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
    final width = MediaQuery.sizeOf(context).width.clamp(200.0, 360.0) * 0.84;
    return AnimatedBuilder(
      animation: _c,
      // 움직임을 끈 기기에서는 가만히 있습니다
      builder: (context, child) => MediaQuery.disableAnimationsOf(context)
          ? child!
          : Transform.rotate(angle: (_c.value - 0.5) * 0.06, child: child),
      child: KidArt('intro_boat', width: width),
    );
  }
}

class _Waves extends StatelessWidget {
  const _Waves();

  @override
  Widget build(BuildContext context) => CustomPaint(painter: _WavePainter());
}

class _WavePainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    Path wave(double top, double amp) {
      final p = Path()..moveTo(0, top);
      for (var x = 0.0; x < size.width; x += 60) {
        p.quadraticBezierTo(x + 15, top - amp, x + 30, top);
        p.quadraticBezierTo(x + 45, top + amp, x + 60, top);
      }
      return p
        ..lineTo(size.width, size.height)
        ..lineTo(0, size.height)
        ..close();
    }

    final stroke = Paint()
      ..color = KidColors.ink
      ..style = PaintingStyle.stroke
      ..strokeWidth = 3;
    final back = wave(size.height * 0.3, 10);
    final front = wave(size.height * 0.6, 8);
    canvas
      ..drawPath(back, Paint()..color = KidColors.mint)
      ..drawPath(back, stroke)
      ..drawPath(front, Paint()..color = KidColors.blue)
      ..drawPath(front, stroke);
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}
