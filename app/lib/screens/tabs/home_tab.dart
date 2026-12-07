// 홈 탭 — 웹 첫 화면의 제목 · 크루 카드 네 장. 크루를 누르면 "나는 ○○야!" 하고 제주어로 인사해요.
import 'package:flutter/material.dart';

import '../../app_scope.dart';
import '../../logic/explorer_logic.dart';
import '../../logic/voice_clip.dart';
import '../../models/lang.dart';
import '../../speech.dart';
import '../../theme.dart';
import '../../widgets/kid_ui.dart';
import '../../widgets/notebook.dart';

class HomeTab extends StatelessWidget {
  const HomeTab({super.key, required this.lang});
  final Lang lang;

  @override
  Widget build(BuildContext context) {
    final scope = AppScope.of(context);
    final t = scope.content.ui(lang);
    return TabPage(
      children: [
        Text(t['heroPre'], style: const TextStyle(fontSize: 22)),
        const SizedBox(height: 4),
        Text('${t['heroTitle1']}\n${t['heroTitle2']}',
            style: KidType.of(context).display.copyWith(fontSize: 48, height: 1.05)),
        const SizedBox(height: 14),
        Text(t['heroLead'], style: const TextStyle(fontSize: 18, height: 1.5)),
        const SizedBox(height: 18),
        Wrap(
          spacing: 10,
          runSpacing: 10,
          children: [
            KidButton(label: t['btnMap'], onPressed: () => scope.shell.goTab(1)),
            KidButton(label: t['btnWords'], color: Colors.white, onPressed: () => scope.shell.goTab(2)),
            if (scope.bgm != null)
              ListenableBuilder(
                listenable: scope.bgm!,
                builder: (context, _) {
                  final on = scope.bgm!.playing;
                  return KidButton(
                    label: on ? t['musicOff'] : t['musicOn'],
                    icon: on ? Icons.music_note : Icons.music_off,
                    color: on ? KidColors.yellow : Colors.white,
                    onPressed: () => scope.bgm!.toggle(),
                  );
                },
              ),
          ],
        ),
        const SizedBox(height: 18),
        // 탐험 수첩 입구 — 여섯째 아래 탭 대신 첫 화면 안에(스탬프 · 배지 · 도감 · 크루 성장)
        NotebookCard(lang: lang),
        if (lang != Lang.ko && t['koOnlyNote'].isNotEmpty) ...[
          const SizedBox(height: 18),
          KidBox(
            color: KidColors.yellowLight,
            radius: KidRadius.box,
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
            child: Row(children: [
              const Icon(Icons.info_outline, size: 20),
              const SizedBox(width: 8),
              Expanded(child: Text(t['koOnlyNote'], style: const TextStyle(fontSize: 15))),
            ]),
          ),
        ],
        const SizedBox(height: 28),
        _CrewGrid(lang: lang),
        const SizedBox(height: 24),
        Text('${t['foot1']}\n${t['foot2']}', style: TextStyle(fontSize: 13, color: KidColors.muted, height: 1.5)),
      ],
    );
  }
}

class _CrewGrid extends StatefulWidget {
  const _CrewGrid({required this.lang});
  final Lang lang;

  @override
  State<_CrewGrid> createState() => _CrewGridState();
}

class _CrewGridState extends State<_CrewGrid> {
  String? _speaking;

  /// 누를 때마다 올라가는 번호 — 같은 카드를 또 눌러도 '퐁' 움직임이 처음부터 나오게
  ({String id, int n})? _pump;

  static const _cardColor = {
    'tewagi': KidColors.yellow,
    'gujaengi': KidColors.lime,
    'sungsungi': KidColors.mint,
    'sumbi': KidColors.coral,
  };
  static const _tilt = {'tewagi': -0.035, 'gujaengi': 0.035, 'sungsungi': 0.026, 'sumbi': -0.026};

  Future<void> _greet(String id) async {
    final scope = AppScope.of(context);
    final voice = scope.content.crewSpeech[id]!;
    setState(() {
      _pump = (id: id, n: (_pump?.n ?? 0) + 1);
      _speaking = id;
    });
    final started = await scope.speaker.say(
      introLine(voice.name, voice.text),
      clip: crewClip(id), // 녹음한 크루 목소리, 못 틀면 기기 음성
      lang: Lang.ko, // 제주어 인사는 어느 화면에서나 한국어 음성으로
      voice: voice.voice, // 크루도 꼬마 탐험대 — 남자 어린이 목소리(웹 자료 gender: male)
      onDone: () => mounted ? setState(() => _speaking = null) : null,
    );
    if (!started && mounted) setState(() => _speaking = null);
  }

  @override
  Widget build(BuildContext context) {
    final scope = AppScope.of(context);
    final t = scope.content.ui(widget.lang);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Text(t['crewTitle'], style: KidType.of(context).display.copyWith(fontSize: 22)),
        Text(t['crewSub'], style: TextStyle(fontSize: 14, color: KidColors.muted)),
        const SizedBox(height: 14),
        for (final id in scope.content.crewOrder) ...[
          _crewCard(scope, id, t['crewListen']),
          const SizedBox(height: 16),
        ],
      ],
    );
  }

  Widget _crewCard(AppScope scope, String id, String listen) {
    final line = scope.content.crew(widget.lang, id);
    final on = _speaking == id;
    final pumping = _pump?.id == id;
    return Transform.rotate(
      angle: _tilt[id] ?? 0,
      child: Semantics(
        button: true,
        label: '${line.name} — $listen',
        child: GestureDetector(
          onTap: () => _greet(id),
          child: KidBox(
            color: _cardColor[id] ?? KidColors.yellow,
            radius: 20,
            pop: !on,
            padding: const EdgeInsets.fromLTRB(12, 10, 12, 12),
            child: Row(
              children: [
                // 누르면 '퐁' 하고 커졌다 돌아와요(웹의 crew-pump)
                TweenAnimationBuilder<double>(
                  key: ValueKey(pumping ? _pump!.n : 0),
                  tween: Tween(begin: pumping ? 1.25 : 1, end: 1),
                  duration: const Duration(milliseconds: 380),
                  curve: Curves.elasticOut,
                  builder: (context, s, child) => Transform.scale(scale: s, child: child),
                  child: KidArt('crew_$id', width: 80, height: 80),
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text.rich(TextSpan(children: [
                        TextSpan(text: line.name, style: KidType.of(context).display.copyWith(fontSize: 24)),
                        if (line.sub.isNotEmpty) TextSpan(text: '  ${line.sub}', style: const TextStyle(fontSize: 13)),
                      ])),
                      Text(line.role, style: const TextStyle(fontSize: 13)),
                      const SizedBox(height: 4),
                      Text(keepWords(line.quote), style: KidType.of(context).round.copyWith(fontSize: 16)), // 낱말이 "바/당!" 처럼 쪼개지지 않게
                    ],
                  ),
                ),
                Container(
                  width: 34,
                  height: 34,
                  decoration: BoxDecoration(
                    shape: BoxShape.circle,
                    color: on ? KidColors.ink : Colors.white,
                    border: Border.all(color: KidColors.ink, width: 2),
                  ),
                  child: Icon(Icons.volume_up, size: 18, color: on ? Colors.white : KidColors.ink),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
