// 명소 카드 위쪽의 '탐험 미션'(웹 SpotMissions) — 고른 나이대 미션을 보여 주고, 신호등이 빨강 · 정보 없음이면
// 물가 미션을 숨긴 까닭을 한 줄로 알려 줍니다. 퀴즈 정답은 눌러야 보여요(먼저 생각해 보게).
// 고르는 규칙은 logic/mission_logic.dart(순수 함수), 여기서는 그리기만 해요.
import 'package:flutter/material.dart';

import '../app_scope.dart';
import '../controllers/load_controller.dart';
import '../logic/mission_logic.dart';
import '../logic/progress_logic.dart';
import '../logic/sea_signal_logic.dart';
import '../models/lang.dart';
import '../models/server_data.dart';
import '../theme.dart';
import 'kid_ui.dart';
import 'notebook.dart';
import 'photo_log.dart';

const _typeIcon = {'observe': Icons.visibility, 'find': Icons.search, 'quiz': Icons.help_outline, 'photo': Icons.photo_camera};

class SpotMissions extends StatelessWidget {
  const SpotMissions({super.key, required this.spotKo, required this.region, required this.lang});

  final String spotKo; // 화면 자료의 한국어 이름 → 서버 명소 id
  final String region;
  final Lang lang;

  @override
  Widget build(BuildContext context) {
    final data = AppScope.of(context).data;
    return ListenableBuilder(
      listenable: Listenable.merge([data.age, data.missions, data.coastSpots, data.seaConditions, data.progress]),
      builder: (context, _) {
        final m = missionText[lang]!;
        final a = ageText[lang]!;
        final age = data.age.age;
        final coast = data.coastSpots;
        final sea = data.seaConditions;
        // 명소 id 는 서버 목록에서 찾으므로 그 목록을 기다려요
        final status = coast.status == LoadStatus.ok ? data.missions.status : coast.status;
        // 신호등을 불러오는 동안에는 물가 미션을 잠깐 숨겨 둡니다(정보 없음과 같이 — 안전하다고 넘겨짚지 않게)
        final level = sea.status == LoadStatus.ok ? signalFor(sea.value, region).level : 'unknown';
        final spotId = spotIdFor(spotKo, coast.value ?? const []);
        final picked = missionsForSpot(data.missions.value ?? const [], spotId, level);
        final note = sea.status == LoadStatus.loading ? null : hiddenNote(picked.hidden, level, lang);
        final muted = TextStyle(fontSize: 16, color: KidColors.muted);

        final Widget body;
        if (age == null) {
          body = Align(alignment: Alignment.centerLeft, child: KidButton(label: m['pickAge']!, onPressed: data.age.open, color: Colors.white, small: true));
        } else if (status == LoadStatus.loading) {
          body = Text(m['loading']!, style: muted);
        } else if (status == LoadStatus.error || spotId == null) {
          // 서버가 꺼져 있으면 명소 id 도 미션도 없어요 — 카드 나머지는 그대로 보입니다
          body = Row(children: [
            Expanded(child: Text('🔌 ${m['error']}', style: const TextStyle(fontSize: 16))),
            TextButton(onPressed: () => coast.status == LoadStatus.error ? coast.load() : data.missions.load(), child: Text(m['retry']!)),
          ]);
        } else {
          body = Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              if (note != null) ...[
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: KidColors.ink, width: 2),
                  ),
                  child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    const Icon(Icons.waves, size: 18),
                    const SizedBox(width: 6),
                    Expanded(child: Text(note, style: const TextStyle(fontSize: 15, height: 1.35))),
                  ]),
                ),
                const SizedBox(height: 8),
              ],
              if (picked.shown.isEmpty) Text(m['empty']!, style: const TextStyle(fontSize: 16)),
              for (final x in picked.shown) ...[
                _MissionItem(
                  key: ValueKey(x.id),
                  mission: x,
                  lang: lang,
                  done: data.progress.progress.stamps.containsKey(x.id),
                  // 스탬프에 권역 · 한국어 이름을 함께 적어 둬요(서버가 꺼져도 수첩을 그리려고)
                  onDone: () => data.progress.stamp(x.id, Stamp(spot: x.spotId, region: region, name: spotKo)),
                  // 사진 미션: 사진을 붙이면 스탬프도 함께 찍혀요(기기에만 저장)
                  photo: x.type == 'photo'
                      ? PhotoMission(
                          lang: lang,
                          missionId: x.id,
                          stamp: Stamp(spot: x.spotId, region: region, name: spotKo),
                          savedAt: data.progress.progress.stamps[x.id]?.photo,
                        )
                      : null,
                ),
                const SizedBox(height: 8),
              ],
              if (lang != Lang.ko) Text('(${m['koOnly']})', style: TextStyle(fontSize: 13, color: KidColors.muted)),
            ],
          );
        }

        return KidBox(
          color: KidColors.limeLight,
          radius: 18,
          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Row(
                children: [
                  Expanded(child: Semantics(header: true, child: Text(m['title']!, style: KidType.of(context).display.copyWith(fontSize: 21)))),
                  if (age != null)
                    InkWell(
                      onTap: data.age.open,
                      borderRadius: BorderRadius.circular(KidRadius.pill),
                      child: KidPill('${a['label.$age']} · ${a['range.$age']}', fontSize: 13),
                    ),
                ],
              ),
              const SizedBox(height: 8),
              body,
            ],
          ),
        );
      },
    );
  }
}

class _MissionItem extends StatelessWidget {
  const _MissionItem({super.key, required this.mission, required this.lang, required this.done, required this.onDone, this.photo});
  final Mission mission;
  final Widget? photo;
  final Lang lang;
  final bool done;
  final VoidCallback onDone;

  @override
  Widget build(BuildContext context) {
    final m = missionText[lang]!;
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: KidColors.ink, width: 2),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Wrap(spacing: 6, runSpacing: 4, children: [
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
              decoration: BoxDecoration(color: KidColors.ink, borderRadius: BorderRadius.circular(KidRadius.pill)),
              child: Row(mainAxisSize: MainAxisSize.min, children: [
                Icon(_typeIcon[mission.type] ?? Icons.star, size: 14, color: Colors.white),
                const SizedBox(width: 4),
                Text(m['type.${mission.type}'] ?? mission.type, style: const TextStyle(fontSize: 13, color: Colors.white)),
              ]),
            ),
            if (mission.nearWater) KidPill(m['water']!, color: KidColors.seaLight, fontSize: 13),
          ]),
          const SizedBox(height: 6),
          Text(mission.prompt, style: const TextStyle(fontSize: 17, height: 1.35)),
          if (mission.hint != null) ...[
            const SizedBox(height: 4),
            Text('${m['hint']} · ${mission.hint}', style: TextStyle(fontSize: 15, color: KidColors.muted)),
          ],
          if (mission.answer != null) _Answer(label: m['showAnswer']!, answerLabel: m['answer']!, answer: mission.answer!),
          ?photo,
          const SizedBox(height: 6),
          // 한 번 찍은 스탬프는 그대로 — 지우기는 수첩의 '처음부터' 단추로만
          KidButton(
            label: notebookText[lang]![done ? 'doneAlready' : 'done']!,
            icon: done ? Icons.verified : Icons.check,
            onPressed: done ? null : onDone,
            color: done ? KidColors.mint : KidColors.orange,
            small: true,
          ),
          // 스탬프를 찍었으면 바로 수첩으로 — 머리말까지 올라가지 않아도 배지 · 크루 성장을 볼 수 있게
          if (done)
            TextButton.icon(
              onPressed: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => NotebookPage(lang: lang))),
              icon: const Text('📒'),
              label: Text(notebookText[lang]!['open']!, style: const TextStyle(fontSize: 15, decoration: TextDecoration.underline)),
            ),
        ],
      ),
    );
  }
}

/// 정답은 눌러야 보여요(웹의 details 접기)
class _Answer extends StatefulWidget {
  const _Answer({required this.label, required this.answerLabel, required this.answer});
  final String label;
  final String answerLabel;
  final String answer;

  @override
  State<_Answer> createState() => _AnswerState();
}

class _AnswerState extends State<_Answer> {
  bool _open = false;

  @override
  Widget build(BuildContext context) {
    if (_open) {
      return Padding(
        padding: const EdgeInsets.only(top: 6),
        child: Text.rich(TextSpan(children: [
          TextSpan(text: '${widget.answerLabel}: '),
          TextSpan(text: widget.answer, style: const TextStyle(fontWeight: FontWeight.w700)),
        ]), style: const TextStyle(fontSize: 15)),
      );
    }
    return TextButton(
      onPressed: () => setState(() => _open = true),
      style: TextButton.styleFrom(padding: const EdgeInsets.symmetric(horizontal: 0, vertical: 4), minimumSize: const Size(0, 40)),
      child: Text('▸ ${widget.label}', style: const TextStyle(fontSize: 15, decoration: TextDecoration.underline)),
    );
  }
}
