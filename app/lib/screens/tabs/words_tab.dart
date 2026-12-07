// 바다 낱말 탭 — 웹 '핵심 구성 2' (오늘의 바다 낱말 카드 + 해녀 삼춘 이야기 · 그림 영상).
// 🔊 단추를 누르면 낱말을 귀여운 목소리로 읽고, 큰 낱말이 통 튀어요.
import 'package:flutter/material.dart';

import '../../app_scope.dart';
import '../../logic/voice_clip.dart';
import '../../models/explorer_content.dart';
import '../../models/lang.dart';
import '../../speech.dart';
import '../../theme.dart';
import '../../widgets/kid_ui.dart';
import '../../widgets/real_story_video.dart';
import '../../widgets/story_player.dart';

class WordsTab extends StatefulWidget {
  const WordsTab({super.key, required this.lang});
  final Lang lang;

  @override
  State<WordsTab> createState() => _WordsTabState();
}

class _WordsTabState extends State<WordsTab> {
  String? _speaking;
  ({String word, int n})? _pump;

  Future<void> _say(String word) async {
    final scope = AppScope.of(context);
    scope.data.progress.seeWord(word); // 🔊 로 들어 본 낱말은 탐험 수첩 도감에 채워져요
    setState(() {
      _pump = (word: word, n: (_pump?.n ?? 0) + 1);
      _speaking = word;
    });
    // 녹음한 바당이 목소리(모든 언어). 못 틀면 기기 음성(표준어 억양), 그것도 없으면 통 튀기만 해요.
    final started = await scope.speaker.say(word,
        lang: Lang.ko, voice: scope.content.wordVoice, clip: wordClip(word), onDone: () => mounted ? setState(() => _speaking = null) : null);
    if (!started && mounted) setState(() => _speaking = null);
  }

  @override
  Widget build(BuildContext context) {
    final c = AppScope.of(context).content;
    final lang = widget.lang;
    final t = c.ui(lang);
    return TabPage(
      children: [
        SectionHead(label: t['sec2Label'], title: t['sec2Title'], desc: t['sec2Desc']),
        const SizedBox(height: 14),
        // 해녀 삼춘의 물질 도구 스티커
        Text(t['toolsLabel'], textAlign: TextAlign.end, style: TextStyle(fontSize: 13, color: KidColors.muted)),
        const SizedBox(height: 4),
        // 크기 · 기울기 · 높이 · 사이를 저마다 다르게(웹 ToolStickerRow) — 줄 세운 듯하지 않고 손으로 툭툭 붙인 느낌
        Padding(
          padding: const EdgeInsets.only(top: 12),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.end,
            crossAxisAlignment: CrossAxisAlignment.end,
            children: [
              for (final (id, tilt, size, lift, gap) in const [
                ('bitchang', -0.244, 70.0, 14.0, 0.0),
                ('golgaengi', 0.157, 86.0, -12.0, 8.0),
                ('nun', -0.052, 64.0, 4.0, 12.0),
              ])
                Padding(padding: EdgeInsets.only(left: gap), child: ToolSticker(id: id, lang: lang, tilt: tilt, size: size, lift: lift)),
            ],
          ),
        ),
        const SizedBox(height: 20),
        for (final w in c.words) ...[
          _wordCard(w, t, lang),
          const SizedBox(height: 18),
        ],
        const SizedBox(height: 14),
        _HaenyeoStories(lang: lang),
      ],
    );
  }

  Widget _wordCard(SeaWord w, UiText t, Lang lang) {
    final pumping = _pump?.word == w.word;
    final on = _speaking == w.word;
    return KidBox(
      color: toneColor(w.tone),
      pop: true,
      padding: const EdgeInsets.all(18),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          KidPill(w.place.of(lang), dark: true, fontSize: 13),
          const SizedBox(height: 10),
          // 제주어 낱말은 번역하지 않고 한국어로 크게
          TweenAnimationBuilder<double>(
            key: ValueKey(pumping ? _pump!.n : 0),
            tween: Tween(begin: pumping ? 1.2 : 1, end: 1),
            duration: const Duration(milliseconds: 420),
            curve: Curves.elasticOut,
            builder: (context, s, child) => Transform.scale(scale: s, alignment: Alignment.centerLeft, child: child),
            child: Text(w.word, style: KidType.of(context).display.copyWith(fontSize: 60, height: 1)),
          ),
          const SizedBox(height: 8),
          Row(
            children: [
              Text(w.reading.of(lang), style: const TextStyle(fontSize: 20)),
              const SizedBox(width: 10),
              Semantics(
                button: true,
                label: '${w.word} — ${t['listen']}',
                child: GestureDetector(
                  onTap: () => _say(w.word),
                  child: Container(
                    width: 44,
                    height: 44,
                    decoration: BoxDecoration(
                      shape: BoxShape.circle,
                      color: on ? KidColors.ink : Colors.white,
                      border: Border.all(color: KidColors.ink, width: 2),
                      boxShadow: on ? null : kidPop,
                    ),
                    child: Icon(Icons.volume_up, size: 22, color: on ? Colors.white : KidColors.ink),
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          KidBox(
            radius: KidRadius.box,
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(t['meaningLabel'], style: TextStyle(fontSize: 13, color: KidColors.muted)),
                const SizedBox(height: 2),
                Text(w.meaning.of(lang), style: const TextStyle(fontSize: 18, height: 1.35)),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

/// 해녀 삼춘의 물질 도구 스티커(웹 ToolSticker). 이름은 제주어 그대로, 아래 작은 글씨로 고른 언어의 뜻풀이.
class ToolSticker extends StatelessWidget {
  const ToolSticker({super.key, required this.id, required this.lang, this.tilt = 0, this.size = 76, this.lift = 0});

  final String id;
  final Lang lang;
  final double tilt;
  final double size;

  /// 위(-)아래(+)로 비켜 붙이는 거리 — 높이를 조금씩 달리해 손으로 붙인 듯
  final double lift;

  @override
  Widget build(BuildContext context) {
    final tool = AppScope.of(context).content.haenyeoTools[id];
    if (tool == null) return const SizedBox.shrink();
    return Transform.translate(
      offset: Offset(0, lift),
      child: Transform.rotate(
        angle: tilt,
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            KidArt('tool_$id', width: size, height: size),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(10),
                border: Border.all(color: KidColors.ink, width: 2),
                boxShadow: kidPop,
              ),
              child: Column(
                children: [
                  Text(tool.name, style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w700)),
                  Text(tool.gloss.of(lang), style: TextStyle(fontSize: 11, color: KidColors.muted)),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

/// 낱말 카드 아래 한 곳에 모은 해녀 삼춘 이야기(웹 HaenyeoStories). 낱말 단추로 이야기를 고르고 그 자리에서 그림 영상을 봅니다.
class _HaenyeoStories extends StatefulWidget {
  const _HaenyeoStories({required this.lang});
  final Lang lang;

  @override
  State<_HaenyeoStories> createState() => _HaenyeoStoriesState();
}

class _HaenyeoStoriesState extends State<_HaenyeoStories> {
  int _picked = 0;
  bool _open = false; // 한 번에 영상 하나만(소리 읽기가 겹치지 않게). 다른 이야기를 고르면 닫힙니다.

  /// 직접 그린 그림 영상(실사 영상이 없거나 못 틀 때)
  Widget _drawnStory(String id, String word, Lang lang) =>
      StoryPlayer(key: ValueKey(id), id: id, word: word, lang: lang, onClose: () => setState(() => _open = false));

  @override
  Widget build(BuildContext context) {
    final c = AppScope.of(context).content;
    final lang = widget.lang;
    final t = c.ui(lang);
    final w = c.words[_picked];
    return Stack(
      clipBehavior: Clip.none,
      children: [
        KidBox(
          color: toneLight(w.tone),
          pop: true,
          padding: const EdgeInsets.all(18),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Padding(
                padding: const EdgeInsets.only(right: 70),
                child: Text(t['storyLabel'], style: KidType.of(context).display.copyWith(fontSize: 26)),
              ),
              const SizedBox(height: 14),
              Row(
                children: [
                  for (var i = 0; i < c.words.length; i++)
                    Expanded(
                      child: Padding(
                        padding: const EdgeInsets.symmetric(horizontal: 3),
                        child: Semantics(
                          button: true,
                          selected: i == _picked,
                          child: GestureDetector(
                            onTap: () => setState(() {
                              _picked = i;
                              _open = false;
                            }),
                            child: Container(
                              height: 44,
                              alignment: Alignment.center,
                              decoration: BoxDecoration(
                                color: i == _picked ? toneColor(c.words[i].tone) : Colors.white,
                                borderRadius: BorderRadius.circular(KidRadius.pill),
                                border: Border.all(color: KidColors.ink, width: 2),
                                boxShadow: i == _picked ? kidPop : null,
                              ),
                              child: Text(c.words[i].word, style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w700)),
                            ),
                          ),
                        ),
                      ),
                    ),
                ],
              ),
              const SizedBox(height: 16),
              Text(w.word, style: KidType.of(context).display.copyWith(fontSize: 34)),
              const SizedBox(height: 6),
              Text(w.story.of(lang), style: const TextStyle(fontSize: 17, height: 1.5)),
              const SizedBox(height: 14),
              Align(
                alignment: Alignment.centerLeft,
                child: KidButton(
                  label: _open ? t['videoClose'] : t['videoOpen'],
                  icon: Icons.movie_outlined,
                  color: KidColors.yellow,
                  small: true,
                  onPressed: () => setState(() => _open = !_open),
                ),
              ),
              if (_open) ...[
                const SizedBox(height: 14),
                // 실사 AI 영상이 있으면 그것을, 없거나 못 틀면 그림 영상을(웹 HaenyeoStories)
                if (c.realStoryVideos[w.video] case final asset?)
                  RealStoryVideo(
                    key: ValueKey('real-${w.video}'),
                    asset: asset,
                    word: w.word,
                    lang: lang,
                    onClose: () => setState(() => _open = false),
                    fallback: _drawnStory(w.video, w.word, lang),
                  )
                else
                  _drawnStory(w.video, w.word, lang),
              ],
            ],
          ),
        ),
        // 묶음 오른쪽 위 모서리에 붙인 테왁 · 망사리 스티커
        Positioned(right: -4, top: -30, child: ToolSticker(id: 'tewak', lang: lang, tilt: 0.227, size: 70, lift: -4)),
      ],
    );
  }
}
