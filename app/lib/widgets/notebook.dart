// 탐험 수첩(웹 Notebook.tsx) — 홈 탭의 입구 카드(NotebookCard)와 한 장짜리 화면(NotebookPage).
// 스탬프 · 명소 배지 · 권역 배지 · 크루 성장 · 도감(낱말 · 바다 친구)을 모았어요.
// 계산은 logic/progress_logic.dart, 저장은 controllers/progress_controller.dart(기기에만).
// 크루 한마디는 이미 녹음한 인사만 씁니다 — 새 제주어 말을 지어내지 않아요.
import 'package:flutter/material.dart';

import '../app_scope.dart';
import '../controllers/load_controller.dart';
import '../logic/explorer_logic.dart';
import '../logic/progress_logic.dart';
import '../logic/voice_clip.dart';
import '../models/explorer_content.dart';
import '../models/lang.dart';
import '../speech.dart';
import '../theme.dart';
import 'kid_ui.dart';
import 'photo_log.dart';

/// 홈 탭의 입구 — 여섯째 아래 탭을 만들지 않고 첫 화면 안에 둡니다
class NotebookCard extends StatelessWidget {
  const NotebookCard({super.key, required this.lang});
  final Lang lang;

  @override
  Widget build(BuildContext context) {
    final scope = AppScope.of(context);
    final n = notebookText[lang]!;
    return ListenableBuilder(
      listenable: scope.data.progress,
      builder: (context, _) {
        final count = scope.data.progress.progress.stamps.length;
        return Semantics(
          button: true,
          label: '${n['open']} — ${stampCountText(lang, count)}',
          excludeSemantics: true,
          child: InkWell(
            onTap: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => NotebookPage(lang: lang))),
            borderRadius: BorderRadius.circular(KidRadius.card),
            child: KidBox(
              color: KidColors.yellowLight,
              pop: true,
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
              child: Row(children: [
                const Icon(Icons.menu_book, size: 30),
                const SizedBox(width: 10),
                Expanded(
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Text(n['title']!, style: KidType.of(context).displayAt(22)),
                    Text(n['lead']!, style: TextStyle(fontSize: 14, color: KidColors.muted)),
                  ]),
                ),
                KidPill(stampCountText(lang, count), dark: true, fontSize: 13),
                const Icon(Icons.chevron_right),
              ]),
            ),
          ),
        );
      },
    );
  }
}

class NotebookPage extends StatelessWidget {
  const NotebookPage({super.key, required this.lang});
  final Lang lang;

  @override
  Widget build(BuildContext context) {
    final scope = AppScope.of(context);
    final n = notebookText[lang]!;
    return Scaffold(
      appBar: AppBar(
        title: Text('📖 ${n['title']}'),
        backgroundColor: KidColors.yellowLight,
        leading: IconButton(icon: const Icon(Icons.close), tooltip: n['close'], onPressed: () => Navigator.of(context).pop()),
      ),
      body: ListenableBuilder(
        listenable: Listenable.merge([scope.data.progress, scope.data.closedSeasons]),
        builder: (context, _) {
          final p = scope.data.progress.progress;
          return TabPage(children: [
            _NextStory(p: p, lang: lang),
            const SizedBox(height: 18),
            _Stamps(p: p, lang: lang),
            const SizedBox(height: 18),
            PhotoAlbum(p: p, lang: lang),
            const SizedBox(height: 18),
            _CrewGrowth(p: p, lang: lang),
            const SizedBox(height: 18),
            _Collection(p: p, lang: lang),
            const SizedBox(height: 18),
            _ResetRow(p: p, lang: lang),
          ]);
        },
      ),
    );
  }
}

TextStyle _h3(BuildContext context) => KidType.of(context).displayAt(21);
final _muted = TextStyle(fontSize: 14, color: KidColors.muted);

class _NextStory extends StatelessWidget {
  const _NextStory({required this.p, required this.lang});
  final Progress p;
  final Lang lang;

  @override
  Widget build(BuildContext context) {
    final c = AppScope.of(context).content;
    final r = nextRegion(p);
    final crew = r == null ? null : regionCrew[r]!;
    final text = r == null || crew == null
        ? '🎉 ${notebookText[lang]!['allVisited']}'
        : nextStoryText(lang, c.crew(lang, crew).name, c.regionText(Region.values.byName(r), lang, 0));
    return Semantics(
      liveRegion: true,
      child: KidBox(
        color: KidColors.seaLight,
        radius: 16,
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
        child: Row(children: [
          if (crew != null) ...[KidArt('crew_$crew', width: 52, height: 52), const SizedBox(width: 10)],
          Expanded(child: Text(text, style: const TextStyle(fontSize: 17))),
        ]),
      ),
    );
  }
}

class _Stamps extends StatelessWidget {
  const _Stamps({required this.p, required this.lang});
  final Progress p;
  final Lang lang;

  @override
  Widget build(BuildContext context) {
    final c = AppScope.of(context).content;
    final n = notebookText[lang]!;
    final spots = spotProgress(p);
    final count = badgesByRegion(p);
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      Row(children: [
        Expanded(child: Text(n['stampsTitle']!, style: _h3(context))),
        Text(stampCountText(lang, p.stamps.length), style: const TextStyle(fontSize: 15)),
      ]),
      const SizedBox(height: 8),
      if (spots.isEmpty)
        KidBox(faint: true, radius: 12, padding: const EdgeInsets.all(12), child: Text('📭 ${n['noStamps']}', style: const TextStyle(fontSize: 16)))
      else
        for (final s in spots) ...[
          KidBox(
            color: s.stamps >= badgeStamps ? KidColors.yellow : Colors.white,
            radius: 12,
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
            child: Row(children: [
              Expanded(
                child: Text.rich(TextSpan(children: [
                  TextSpan(text: s.name, style: const TextStyle(fontSize: 17)),
                  TextSpan(text: '  ${c.regionText(Region.values.byName(s.region), lang, 1)}', style: _muted),
                ])),
              ),
              Semantics(
                label: '${s.stamps} / $badgeStamps',
                excludeSemantics: true,
                child: Text(
                  s.stamps >= badgeStamps ? '🏅' : '${'⭐' * s.stamps}${'☆' * (badgeStamps - s.stamps)}',
                  style: const TextStyle(fontSize: 18),
                ),
              ),
            ]),
          ),
          const SizedBox(height: 6),
        ],
      Text('${n['placeTitle']} ${placeBadges(p).length} · ${fillText(n['placeNote']!, {'n': badgeStamps})}', style: _muted),
      const SizedBox(height: 14),
      Text(n['regionTitle']!, style: _h3(context)),
      const SizedBox(height: 8),
      GridView.count(
        crossAxisCount: 2,
        shrinkWrap: true,
        physics: const NeverScrollableScrollPhysics(),
        mainAxisSpacing: 8,
        crossAxisSpacing: 8,
        childAspectRatio: 3.2,
        children: [
          for (final r in progressRegions)
            Semantics(
              label: '${c.regionText(Region.values.byName(r), lang, 1)}${(count[r] ?? 0) > 0 ? '' : ' — ${n['badgeLocked']}'}',
              excludeSemantics: true,
              child: KidBox(
                color: (count[r] ?? 0) > 0 ? KidColors.lime : Colors.white,
                faint: (count[r] ?? 0) == 0,
                radius: 12,
                padding: const EdgeInsets.symmetric(horizontal: 6),
                child: Center(
                  child: Text('${(count[r] ?? 0) > 0 ? '🏆' : '🔒'} ${c.regionText(Region.values.byName(r), lang, 1)}',
                      textAlign: TextAlign.center, style: const TextStyle(fontSize: 15)),
                ),
              ),
            ),
        ],
      ),
    ]);
  }
}

class _CrewGrowth extends StatefulWidget {
  const _CrewGrowth({required this.p, required this.lang});
  final Progress p;
  final Lang lang;

  @override
  State<_CrewGrowth> createState() => _CrewGrowthState();
}

class _CrewGrowthState extends State<_CrewGrowth> {
  String? _speaking;

  // 홈 탭 크루 카드와 같은 녹음 · 같은 목소리
  Future<void> _greet(String id) async {
    final scope = AppScope.of(context);
    final voice = scope.content.crewSpeech[id]!;
    setState(() => _speaking = id);
    final started = await scope.speaker.say(introLine(voice.name, voice.text),
        clip: crewClip(id), clipRate: crewPlayback[id] ?? 1, lang: Lang.ko, voice: voice.voice, onDone: () => mounted ? setState(() => _speaking = null) : null);
    if (!started && mounted) setState(() => _speaking = null);
  }

  // 새 한마디는 녹음이 없어, 크루 카드와 같은 크루 목소리(높이 · 빠르기 · 남자 어린이)로 기기 음성이 읽어요
  Future<void> _sayNew(String id) async {
    final scope = AppScope.of(context);
    final voice = scope.content.crewSpeech[id]!;
    setState(() => _speaking = '$id-new');
    final started = await scope.speaker.speak(crewDoneLine[id]![Lang.ko]!,
        lang: Lang.ko, voice: voice.voice, onDone: () => mounted ? setState(() => _speaking = null) : null);
    if (!started && mounted) setState(() => _speaking = null);
  }

  @override
  Widget build(BuildContext context) {
    final c = AppScope.of(context).content;
    final n = notebookText[widget.lang]!;
    final count = badgesByRegion(widget.p);
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      Text(n['crewTitle']!, style: _h3(context)),
      Text(n['levelHint']!, style: _muted),
      const SizedBox(height: 8),
      for (final r in progressRegions) ...[
        _crewRow(c, n, r, crewLevel(count[r] ?? 0), missionsToExplorer(widget.p, r)),
        const SizedBox(height: 8),
      ],
    ]);
  }

  Widget _crewRow(ExplorerContent c, Map<String, String> n, String region, String level, int missionsLeft) {
    final id = regionCrew[region]!;
    final line = c.crew(widget.lang, id);
    // 크루마다 녹음한 인사가 하나뿐 — 탐험가에서 열리고, 대장은 단계 이름만
    final open = unlockedLines(level, 1) > 0;
    final on = _speaking == id;
    const badge = {'sprout': '🌱', 'explorer': '🧭', 'captain': '👑'};
    return KidBox(
      radius: 12,
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
      child: Row(children: [
        Opacity(opacity: level == 'sprout' ? 0.55 : 1, child: KidArt('crew_$id', width: 48, height: 48)),
        const SizedBox(width: 10),
        Expanded(
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Wrap(spacing: 6, runSpacing: 4, crossAxisAlignment: WrapCrossAlignment.center, children: [
              Text(line.name, style: KidType.of(context).displayAt(18)),
              KidPill('${badge[level]} ${n['level.$level']}', dark: true, fontSize: 13),
              Text(c.regionText(Region.values.byName(region), widget.lang, 1), style: TextStyle(fontSize: 13, color: KidColors.muted)),
            ]),
            const SizedBox(height: 4),
            if (open)
              KidButton(
                label: keepWords(line.quote),
                icon: Icons.volume_up,
                color: on ? KidColors.mint : KidColors.yellowLight,
                small: true,
                onPressed: () => _greet(id),
              )
            else
              Row(children: [
                Icon(Icons.lock, size: 14, color: KidColors.muted),
                const SizedBox(width: 4),
                Expanded(child: Text(n['lineLocked']!, style: _muted)),
              ]),
            if (level == 'captain')
              widget.lang == Lang.ko
                  ? KidButton(
                      label: '✨ ${crewDoneLine[id]![Lang.ko]!}',
                      icon: Icons.volume_up,
                      color: _speaking == '$id-new' ? KidColors.mint : KidColors.yellowLight,
                      small: true,
                      onPressed: () => _sayNew(id),
                    )
                  : Text('✨ ${crewDoneLine[id]![widget.lang]!}', style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w600)),
          ]),
        ),
      ]),
    );
  }
}

class _Collection extends StatelessWidget {
  const _Collection({required this.p, required this.lang});
  final Progress p;
  final Lang lang;

  Widget _chip(String? text, String lockedLabel, Color color, {double fontSize = 15}) {
    final seen = text != null;
    return Semantics(
      label: text ?? lockedLabel,
      excludeSemantics: true,
      child: KidBox(
        color: seen ? color : Colors.white,
        faint: !seen,
        radius: 12,
        padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 10),
        child: Center(child: Text(text ?? '?', textAlign: TextAlign.center, style: TextStyle(fontSize: fontSize, color: seen ? KidColors.ink : KidColors.muted))),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final scope = AppScope.of(context);
    final c = scope.content;
    final n = notebookText[lang]!;
    final seas = scope.data.closedSeasons;
    final items = seas.value?.items ?? const [];
    final seenWords = c.words.where((w) => p.words.contains(w.word)).length;
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      Text(n['bookTitle']!, style: _h3(context)),
      const SizedBox(height: 6),
      Text('${n['wordsTitle']} $seenWords/${c.words.length}', style: const TextStyle(fontSize: 17)),
      Text(n['wordsHint']!, style: _muted),
      const SizedBox(height: 6),
      Row(children: [
        for (final (i, w) in c.words.indexed) ...[
          if (i > 0) const SizedBox(width: 8),
          Expanded(child: _chip(p.words.contains(w.word) ? w.word : null, n['locked']!, KidColors.mint, fontSize: 20)),
        ],
      ]),
      const SizedBox(height: 14),
      Text('${n['friendsTitle']} ${p.friends.length}${items.isNotEmpty ? '/${items.length}' : ''}', style: const TextStyle(fontSize: 17)),
      Text(n['friendsHint']!, style: _muted),
      const SizedBox(height: 6),
      if (seas.status == LoadStatus.loading)
        const Text('🫧 …')
      else if (items.isNotEmpty)
        GridView.count(
          crossAxisCount: 2,
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          mainAxisSpacing: 8,
          crossAxisSpacing: 8,
          childAspectRatio: 3,
          children: [
            for (final x in items)
              _chip(p.friends.containsKey(x.id) ? c.closedSeasonName(x.name, x.localName, lang) : null, n['locked']!, KidColors.seaLight),
          ],
        )
      else ...[
        // 서버가 꺼져 있으면 목록 대신, 만난 친구 이름(저장해 둔 한국어)만
        Text('🔌 ${n['friendsError']}', style: const TextStyle(fontSize: 15)),
        const SizedBox(height: 6),
        Wrap(spacing: 8, runSpacing: 8, children: [for (final name in p.friends.values) KidPill(name, color: KidColors.seaLight, fontSize: 15)]),
      ],
    ]);
  }
}

class _ResetRow extends StatefulWidget {
  const _ResetRow({required this.p, required this.lang});
  final Progress p;
  final Lang lang;

  @override
  State<_ResetRow> createState() => _ResetRowState();
}

class _ResetRowState extends State<_ResetRow> {
  bool _asking = false;

  @override
  Widget build(BuildContext context) {
    final n = notebookText[widget.lang]!;
    final note = Text(n['deviceNote']!, style: TextStyle(fontSize: 13, color: KidColors.muted));
    if (widget.p.isEmpty) return note;
    return Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      const Divider(),
      note,
      const SizedBox(height: 8),
      if (_asking)
        KidBox(
          color: KidColors.coralLight,
          radius: 12,
          padding: const EdgeInsets.all(12),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(n['resetAsk']!, style: const TextStyle(fontSize: 15)),
            const SizedBox(height: 8),
            Wrap(spacing: 8, runSpacing: 8, children: [
              KidButton(
                label: n['resetYes']!,
                small: true,
                onPressed: () {
                  // 관찰 사진도 함께 지워요. 실패해도 수첩은 비우고, 남은 파일은 다음에 수첩을 열 때 정리돼요
                  AppScope.of(context).data.photos.removeAll();
                  AppScope.of(context).data.progress.reset();
                  setState(() => _asking = false);
                },
              ),
              KidButton(label: n['resetNo']!, small: true, color: Colors.white, onPressed: () => setState(() => _asking = false)),
            ]),
          ]),
        )
      else
        KidButton(label: n['reset']!, small: true, color: Colors.white, onPressed: () => setState(() => _asking = true)),
    ]);
  }
}
