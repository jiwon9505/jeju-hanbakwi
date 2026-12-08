// 금어기 퀴즈(웹 ClosedSeasonQuiz) — "이 친구, 언제 잡으면 안 될까?" 보기 셋 중 하나를 고르면 정답과 설명이 나와요.
// 자료: 서버 /closed-seasons (수산자원관리법 시행령 별표 1). 문제 만들기 · 날짜 계산은 logic/closed_season_logic.dart.
import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';

import '../app_scope.dart';
import '../controllers/load_controller.dart';
import '../logic/closed_season_logic.dart';
import '../logic/mission_logic.dart' show missionText;
import '../models/lang.dart';
import '../theme.dart';
import 'kid_ui.dart';

class ClosedSeasonQuiz extends StatefulWidget {
  const ClosedSeasonQuiz({super.key, required this.view, required this.lang, this.today});

  final String view;
  final Lang lang;

  /// 오늘 날짜(테스트에서 바꿔 넣으려고). 없으면 기기의 오늘
  final DateTime? today;

  @override
  State<ClosedSeasonQuiz> createState() => _ClosedSeasonQuizState();
}

class _ClosedSeasonQuizState extends State<ClosedSeasonQuiz> {
  // 보기(view)가 바뀌면 1번 문제부터 — 문제 번호를 보기와 함께 기억해요
  ({String view, int n, int? picked}) _step = (view: '', n: 0, picked: null);

  static const _mark = ['A', 'B', 'C'];

  @override
  Widget build(BuildContext context) {
    final scope = AppScope.of(context);
    final data = scope.data.closedSeasons;
    final t = scope.content.ui(widget.lang);
    final title = Wrap(
      spacing: 8,
      crossAxisAlignment: WrapCrossAlignment.end,
      children: [
        Text('❓ ${t['quizTitle']}', style: KidType.of(context).displayAt(22)),
        Text(t['quizSub'], style: TextStyle(fontSize: 14, color: KidColors.muted)),
      ],
    );
    return ListenableBuilder(
      listenable: data,
      builder: (context, _) {
        final cur = _step.view == widget.view ? _step : (view: widget.view, n: 0, picked: null);
        if (data.status == LoadStatus.loading) {
          return KidBox(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [title, const SizedBox(height: 8), Text('🫧 ${t['quizLoading']}')]));
        }
        final list = data.value;
        final quiz = list == null ? null : buildQuiz(list.items, widget.view, cur.n);
        if (data.status == LoadStatus.error || list == null || quiz == null) {
          final error = data.status == LoadStatus.error;
          return KidBox(
            faint: true,
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              title,
              const SizedBox(height: 8),
              Text(error ? '🔌 ${t['quizError']}' : '🫧 ${t['quizEmpty']}'),
              if (error) TextButton.icon(onPressed: data.load, icon: const Icon(Icons.refresh), label: Text(missionText[widget.lang]!['retry']!)), // 고른 언어로(한국어로만 나오던 것 고침)
            ]),
          );
        }

        final item = quiz.item;
        final picked = cur.picked;
        final done = picked != null;
        final total = list.items.where((c) => c.group == widget.view).length;
        final name = scope.content.closedSeasonName(item.name, item.localName, widget.lang);
        final now = widget.today ?? DateTime.now();
        final closedNow = isClosedOn(item.start, item.end, now.month, now.day);
        final icon = scope.content.taxonText[widget.view]?.icon ?? '';

        return KidBox(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              title,
              const SizedBox(height: 10),
              Text.rich(TextSpan(style: const TextStyle(fontSize: 18, height: 1.4), children: [
                WidgetSpan(
                  alignment: PlaceholderAlignment.middle,
                  child: KidPill('${(cur.n % total) + 1} / $total', dark: true, fontSize: 13),
                ),
                TextSpan(text: ' $icon '),
                TextSpan(text: name, style: const TextStyle(fontWeight: FontWeight.w700)),
                TextSpan(text: t['quizAsk']),
              ])),
              const SizedBox(height: 10),
              for (var i = 0; i < quiz.choices.length; i++) ...[
                _choice(i, quiz, picked),
                const SizedBox(height: 8),
              ],
              if (done) ...[
                const SizedBox(height: 4),
                KidBox(
                  color: KidColors.yellowLight,
                  radius: KidRadius.box,
                  padding: const EdgeInsets.all(12),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(picked == quiz.answer ? '🎉 ${t['quizRight']}' : '🤔 ${t['quizWrong']}',
                          style: KidType.of(context).displayAt(20)),
                      const SizedBox(height: 4),
                      Text.rich(TextSpan(style: const TextStyle(fontSize: 16, height: 1.5), children: [
                        TextSpan(text: name, style: const TextStyle(fontWeight: FontWeight.w700)),
                        TextSpan(text: t['quizPeriod']),
                        TextSpan(text: formatPeriod(item.start, item.end, widget.lang), style: const TextStyle(fontWeight: FontWeight.w700)),
                        if (item.scope == 'jeju') TextSpan(text: ' (${t['quizJeju']})'),
                      ])),
                      if (item.exceptionWhere != null && item.exceptionStart != null && item.exceptionEnd != null)
                        Text('· ${scope.content.seaName(item.exceptionWhere!, widget.lang)}: ${formatPeriod(item.exceptionStart!, item.exceptionEnd!, widget.lang)}'),
                      if (item.mayChange) Text('· ${t['quizMayChange']}'),
                      const SizedBox(height: 4),
                      Text(t['quizWhy'], style: const TextStyle(height: 1.4)),
                      if (closedNow) ...[
                        const SizedBox(height: 4),
                        Text('🚫 ${t['quizNow']}', style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700, color: KidColors.red)),
                      ],
                      const SizedBox(height: 10),
                      KidButton(
                        label: '${t['quizNext']} →',
                        small: true,
                        onPressed: () => setState(() => _step = (view: widget.view, n: cur.n + 1, picked: null)),
                      ),
                    ],
                  ),
                ),
              ],
              const SizedBox(height: 10),
              Text(t['quizRemind'], style: TextStyle(fontSize: 13, color: KidColors.muted)),
              if (list.sourceUrl.startsWith('http'))
                GestureDetector(
                  onTap: () => launchUrl(Uri.parse(list.sourceUrl), mode: LaunchMode.externalApplication),
                  child: Text('${t['quizSource']}: ${list.law}',
                      style: TextStyle(fontSize: 13, color: KidColors.muted, decoration: TextDecoration.underline)),
                ),
            ],
          ),
        );
      },
    );
  }

  Widget _choice(int i, QuizQuestion quiz, int? picked) {
    final done = picked != null;
    final isAnswer = i == quiz.answer;
    final c = quiz.choices[i];
    final color = !done
        ? Colors.white
        : isAnswer
            ? KidColors.mint
            : (i == picked ? KidColors.coralLight : Colors.white);
    return Opacity(
      opacity: done && !isAnswer && i != picked ? 0.6 : 1,
      child: Semantics(
        button: true,
        selected: i == picked,
        child: GestureDetector(
          onTap: done
              ? null
              : () {
                  setState(() => _step = (view: widget.view, n: _currentN, picked: i));
                  // 답한 바다 친구는 탐험 수첩 도감에 채워져요(맞든 틀리든 — 만난 것이니까)
                  final scope = AppScope.of(context);
                  scope.data.progress.seeFriend(quiz.item.id, scope.content.closedSeasonName(quiz.item.name, quiz.item.localName, Lang.ko));
                },
          child: Container(
            constraints: const BoxConstraints(minHeight: 50),
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
            decoration: BoxDecoration(
              color: color,
              borderRadius: BorderRadius.circular(KidRadius.box),
              border: Border.all(color: KidColors.ink, width: kidBorder),
              boxShadow: done ? null : kidPop,
            ),
            child: Row(
              children: [
                CircleAvatar(
                  radius: 14,
                  backgroundColor: KidColors.ink,
                  child: Text(_mark[i], style: const TextStyle(color: Colors.white, fontSize: 13)),
                ),
                const SizedBox(width: 10),
                Expanded(child: Text(formatPeriod(c.start, c.end, widget.lang), style: const TextStyle(fontSize: 17))),
                if (done && isAnswer) const Text('⭕'),
              ],
            ),
          ),
        ),
      ),
    );
  }

  int get _currentN => _step.view == widget.view ? _step.n : 0;
}
