// 금어기 퀴즈의 계산(웹 lib/closed-season.ts 와 같은 규칙). 자료는 서버 /closed-seasons 에서 옵니다.
import '../models/lang.dart';
import '../models/server_data.dart';

/// 끝 날짜가 시작보다 앞이면 다음 해로 넘어가는 기간
bool wrapsYear(String start, String end) => end.compareTo(start) < 0;

const _enMonth = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/// "06-01" → 6월 1일 / Jun 1 / 6月1日
String formatMonthDay(String mmdd, Lang lang) {
  final parts = mmdd.split('-');
  final m = int.parse(parts[0]);
  final d = int.parse(parts[1]);
  return switch (lang) {
    Lang.en => '${_enMonth[m - 1]} $d',
    Lang.ko => '$m월 $d일',
    _ => '$m月$d日',
  };
}

/// 기간 한 줄. 해를 넘기면 '다음 해'를 붙여요.
String formatPeriod(String start, String end, Lang lang) {
  final a = formatMonthDay(start, lang);
  final b = formatMonthDay(end, lang);
  final wrap = wrapsYear(start, end);
  return switch (lang) {
    Lang.ko => '$a ~ ${wrap ? '다음 해 ' : ''}$b',
    Lang.en => '$a – $b${wrap ? ' (next year)' : ''}',
    Lang.ja => '$a～${wrap ? '翌年' : ''}$b',
    Lang.zh => '$a～${wrap ? '隔年' : ''}$b',
  };
}

/// 그날(월 · 일)이 금어기 안인지. 해를 넘기는 기간도 맞게 봐요.
bool isClosedOn(String start, String end, int month, int day) {
  final today = '${month.toString().padLeft(2, '0')}-${day.toString().padLeft(2, '0')}';
  final afterStart = today.compareTo(start) >= 0;
  final beforeEnd = today.compareTo(end) <= 0;
  return wrapsYear(start, end) ? afterStart || beforeEnd : afterStart && beforeEnd;
}

typedef Period = ({String start, String end});

class QuizQuestion {
  const QuizQuestion(this.item, this.choices, this.answer);
  final ClosedSeason item;

  /// 보기 세 개(기간)
  final List<Period> choices;
  final int answer;
}

/// n 번째 문제. 같은 무리에서 차례로 묻고, 오답 보기는 다른 친구들의 서로 다른 기간에서 골라요(같은 무리 먼저).
/// 정답 자리는 n 에 따라 돌아가요. 그 친구의 예외 지역 기간(소라의 추자도)은 '틀린 답'이 아니므로 보기로 쓰지 않아요.
QuizQuestion? buildQuiz(List<ClosedSeason> items, String group, int n) {
  final pool = items.where((c) => c.group == group).toList();
  if (pool.isEmpty) return null;
  final item = pool[n % pool.length];
  String key(String s, String e) => '$s~$e';
  final notWrong = {key(item.start, item.end)};
  if (item.exceptionStart != null && item.exceptionEnd != null) {
    notWrong.add(key(item.exceptionStart!, item.exceptionEnd!));
  }
  final others = [...pool, ...items.where((c) => c.group != group)].where((c) => !notWrong.contains(key(c.start, c.end)));
  final wrong = <Period>[];
  for (final c in others) {
    if (wrong.length == 2) break;
    if (!wrong.any((w) => key(w.start, w.end) == key(c.start, c.end))) wrong.add((start: c.start, end: c.end));
  }
  final answer = n % 3;
  final choices = [...wrong];
  final at = answer < choices.length ? answer : choices.length;
  choices.insert(at, (start: item.start, end: item.end));
  return QuizQuestion(item, choices, at);
}
