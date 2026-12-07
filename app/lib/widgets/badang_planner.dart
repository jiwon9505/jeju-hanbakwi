// 바당이 플래너(웹 BadangPlanner). 오른쪽 아래 떠 있는 바당이 단추를 누르면 아래에서 대화창이 올라와요.
// '하고 싶은 여행 · 며칠 · 아이 나이대 · 시작 날짜'를 고르면 서버(POST /kid-trip/plan)가 해안 명소로 일정을 짜 줘요.
// 서버 부르기는 controllers/kid_trip_controller → api/api_client, 계산은 logic/kid_trip_logic.
// 웹의 '걸어 다니는 바당이'는 앱에선 떠 있는 단추 하나로 대신합니다(하단 탭 · 단추를 가리지 않게).
import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';

import '../app_scope.dart';
import '../controllers/kid_trip_controller.dart';
import '../logic/kid_trip_logic.dart';
import '../logic/mission_logic.dart';
import '../models/explorer_content.dart';
import '../models/kid_trip.dart';
import '../models/lang.dart';
import '../theme.dart';
import 'kid_food_tip.dart';
import 'kid_ui.dart';

const _regionBg = {'north': KidColors.mintLight, 'east': KidColors.yellowLight, 'south': KidColors.coralLight, 'west': KidColors.limeLight};

/// 떠 있는 바당이 단추 — 말풍선 '일정 짜 줄까?' + 바당이 얼굴
class BadangPlannerButton extends StatelessWidget {
  const BadangPlannerButton({super.key, required this.lang});
  final Lang lang;

  @override
  Widget build(BuildContext context) {
    final p = AppScope.of(context).content.planText(lang);
    return Semantics(
      button: true,
      label: p['open'],
      excludeSemantics: true,
      child: GestureDetector(
        onTap: () => showModalBottomSheet<void>(
          context: context,
          isScrollControlled: true,
          useSafeArea: true,
          backgroundColor: Colors.transparent,
          builder: (_) => BadangPlannerSheet(lang: lang),
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(KidRadius.pill),
                border: Border.all(color: KidColors.ink, width: 2),
                boxShadow: kidPop,
              ),
              child: Text(p['bubble'], style: KidType.of(context).display.copyWith(fontSize: 14)),
            ),
            const SizedBox(height: 4),
            Container(
              width: 60,
              height: 60,
              padding: const EdgeInsets.all(4),
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: KidColors.sky,
                border: Border.all(color: KidColors.ink, width: kidBorder),
                boxShadow: kidPop,
              ),
              child: const ClipOval(child: KidArt('intro_kid')),
            ),
          ],
        ),
      ),
    );
  }
}

/// 아래에서 올라오는 대화창
class BadangPlannerSheet extends StatefulWidget {
  const BadangPlannerSheet({super.key, required this.lang});
  final Lang lang;

  @override
  State<BadangPlannerSheet> createState() => _BadangPlannerSheetState();
}

class _BadangPlannerSheetState extends State<BadangPlannerSheet> {
  // 고른 값은 대화창을 닫으면 사라져요(일정 답은 컨트롤러에 남아요)
  final _message = TextEditingController();
  int _days = 2;
  // 나이대는 머리말 단추와 같은 하나의 값: 유아 · 초등을 고르면 머리말(과 미션)도 바뀌어요.
  // 중고등학생(미션 없음)과 '안 고름'만 이 창에서 따로 기억해요(웹 BadangPlanner 와 같음)
  String? _picked;
  bool _pickedByHand = false;
  String? get _ageChoice => _pickedByHand ? _picked : AppScope.of(context).data.age.age;
  String? get _companions => ageToCompanion(_ageChoice);

  void _pickAge(String k) => setState(() {
        if (_ageChoice == k) {
          _picked = null; // 한 번 더 누르면 고르지 않음
          _pickedByHand = true;
        } else if (k == 'teen') {
          _picked = k;
          _pickedByHand = true;
        } else {
          _pickedByHand = false;
          AppScope.of(context).data.age.choose(k);
        }
      });
  String _date = '';
  bool _rainy = false; // 비 오는 날 코스도 받기

  @override
  void dispose() {
    _message.dispose();
    super.dispose();
  }

  Future<void> _pickDate() async {
    final now = DateTime.now();
    final picked = await showDatePicker(context: context, firstDate: now, lastDate: DateTime(now.year + 2), initialDate: now);
    if (picked != null) {
      setState(() => _date = '${picked.year}-${'${picked.month}'.padLeft(2, '0')}-${'${picked.day}'.padLeft(2, '0')}');
    }
  }

  @override
  Widget build(BuildContext context) {
    final scope = AppScope.of(context);
    final trip = scope.data.kidTrip;
    final lang = widget.lang;
    final p = scope.content.planText(lang);
    return DraggableScrollableSheet(
      initialChildSize: 0.9,
      minChildSize: 0.5,
      maxChildSize: 1,
      expand: false,
      builder: (context, scroll) => Container(
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: const BorderRadius.vertical(top: Radius.circular(KidRadius.card)),
          border: Border.all(color: KidColors.ink, width: kidBorder),
        ),
        child: Column(
          children: [
            // 머리: 바당이 얼굴 + 제목 + 닫기
            Container(
              padding: const EdgeInsets.fromLTRB(12, 8, 8, 8),
              decoration: const BoxDecoration(
                color: KidColors.sky,
                borderRadius: BorderRadius.vertical(top: Radius.circular(KidRadius.card)),
                border: Border(bottom: BorderSide(color: KidColors.ink, width: kidBorder)),
              ),
              child: Row(children: [
                const SizedBox(width: 40, height: 40, child: ClipOval(child: KidArt('intro_kid'))),
                const SizedBox(width: 8),
                Expanded(child: Text(p['title'], style: KidType.of(context).display.copyWith(fontSize: 22))),
                IconButton.outlined(tooltip: p['close'], onPressed: () => Navigator.of(context).pop(), icon: const Icon(Icons.close)),
              ]),
            ),
            Expanded(
              child: ListenableBuilder(
                listenable: trip,
                builder: (context, _) => ListView(
                  controller: scroll,
                  padding: const EdgeInsets.all(14),
                  children: [
                    _Says(child: Text(p['hello'], style: const TextStyle(fontSize: 16, height: 1.45))),
                    const SizedBox(height: 12),
                    if (trip.status == TripStatus.idle || trip.status == TripStatus.error)
                      _form(context, p, trip)
                    else ...[
                      _asked(p, trip.asked, lang),
                      const SizedBox(height: 10),
                      if (trip.status == TripStatus.loading)
                        _Says(child: Semantics(liveRegion: true, child: Text(p['loading'], style: const TextStyle(fontSize: 16)))),
                      if (trip.status == TripStatus.ok && trip.plan != null) PlanReply(plan: trip.plan!, lang: lang),
                      if (trip.status == TripStatus.ok) ...[
                        const SizedBox(height: 10),
                        Align(
                          alignment: Alignment.centerLeft,
                          child: KidButton(label: p['again'], icon: Icons.replay, color: Colors.white, small: true, onPressed: trip.reset),
                        ),
                      ],
                    ],
                    const SizedBox(height: 12),
                    Text(p['learning'], textAlign: TextAlign.center, style: TextStyle(fontSize: 12, color: KidColors.ink.withValues(alpha: 0.6))),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _form(BuildContext context, PlanText p, KidTripController trip) {
    final h = KidType.of(context).display.copyWith(fontSize: 17);
    return KidBox(
      color: KidColors.yellowLight,
      radius: 14,
      padding: const EdgeInsets.all(12),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(p['wish'], style: h),
          const SizedBox(height: 6),
          TextField(
            controller: _message,
            maxLength: messageMax,
            minLines: 2,
            maxLines: 4,
            decoration: InputDecoration(
              hintText: p['wishPh'],
              filled: true,
              fillColor: Colors.white,
              border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
            ),
          ),
          const SizedBox(height: 6),
          Text(p['days'], style: h),
          const SizedBox(height: 6),
          Wrap(spacing: 8, runSpacing: 8, children: [
            for (final n in tripDays) _Chip(label: withN(p['dayN'], n), on: _days == n, onTap: () => setState(() => _days = n)),
          ]),
          const SizedBox(height: 12),
          Text(p['who'], style: h),
          const SizedBox(height: 6),
          Wrap(spacing: 8, runSpacing: 8, children: [
            for (final k in plannerAges)
              _Chip(
                label: k == 'teen' ? p.companion(k) : '${ageText[widget.lang]!['label.$k']} (${ageText[widget.lang]!['range.$k']})',
                on: _ageChoice == k,
                onTap: () => _pickAge(k),
              ),
          ]),
          const SizedBox(height: 12),
          Wrap(crossAxisAlignment: WrapCrossAlignment.center, spacing: 8, runSpacing: 6, children: [
            Text(p['date'], style: h),
            _Chip(label: _date.isEmpty ? '📅' : (tripDate(_date, widget.lang) ?? _date), on: false, onTap: _pickDate),
            if (_date.isNotEmpty) IconButton(tooltip: p['close'], onPressed: () => setState(() => _date = ''), icon: const Icon(Icons.close, size: 18)),
          ]),
          const SizedBox(height: 12),
          _Chip(label: p['rainy'], on: _rainy, onTap: () => setState(() => _rainy = !_rainy)),
          if (trip.status == TripStatus.error) ...[
            const SizedBox(height: 10),
            Semantics(
              liveRegion: true,
              child: KidBox(
                color: KidColors.coralLight,
                radius: 12,
                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                child: Text('⚠️ ${p['error']}', style: const TextStyle(fontSize: 15)),
              ),
            ),
          ],
          const SizedBox(height: 12),
          KidButton(
            label: trip.status == TripStatus.error ? p['retry'] : p['go'],
            icon: Icons.auto_awesome,
            onPressed: () => trip.submit(buildTripRequest(message: _message.text, days: _days, companions: _companions, date: _date, rainy: _rainy)),
          ),
        ],
      ),
    );
  }

  /// 내가 한 말(오른쪽 말풍선)
  Widget _asked(PlanText p, KidTripRequest? asked, Lang lang) {
    final meta = [
      withN(p['dayN'], asked?.days ?? 2),
      if (asked?.companions != null) p.companion(asked!.companions!),
      ?tripDate(asked?.startDate, lang),
      if (asked?.rainy ?? false) '☔',
    ].join(' · ');
    return Align(
      alignment: Alignment.centerRight,
      child: KidBox(
        color: KidColors.mintLight,
        radius: 14,
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
          Text((asked?.message.isNotEmpty ?? false) ? asked!.message : p['noWish'], style: const TextStyle(fontSize: 15)),
          const SizedBox(height: 2),
          Text(meta, style: TextStyle(fontSize: 13, color: KidColors.ink.withValues(alpha: 0.7))),
        ]),
      ),
    );
  }
}

/// 바당이의 답: 날마다 권역 카드 + 오전 · 점심 · 오후 + 가까운 어린이 갈 곳, 끝에 알림 · 안전 문구 · 공식 링크(웹 PlanReply)
class PlanReply extends StatelessWidget {
  const PlanReply({super.key, required this.plan, required this.lang});
  final KidTripPlan plan;
  final Lang lang;

  @override
  Widget build(BuildContext context) {
    final c = AppScope.of(context).content;
    final p = c.planText(lang);
    final small = TextStyle(fontSize: 14, height: 1.4, color: KidColors.ink.withValues(alpha: 0.9));
    final notes = knownNotes(plan.notes);
    final answers = answerNotes(plan.notes);
    const answerIcon = {'ask_official': '🔗', 'safety_first': '🩺', 'look_only': '👀'};
    final links = [
      (c.refLinks['ferryStatus'], p['linkFerry']),
      (c.refLinks['seaWeather'], p['linkSea']),
      (c.refLinks['visitjeju'], p['linkVisit']),
      (c.refLinks['tide'], p['linkTide']),
    ];
    return _Says(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // 글에 운항 · 안전 · 마을어장 질문이 있으면, 일정보다 먼저 참고자료(R1) 챗봇 3줄대로 답해요
          for (final n in answers)
            Padding(
              padding: const EdgeInsets.only(bottom: 6),
              child: KidBox(
                color: KidColors.coralLight,
                radius: 12,
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
                child: Text('${answerIcon[n]} ${p.note(n)}', style: const TextStyle(fontSize: 15, height: 1.35)),
              ),
            ),
          Text(p['reply'], style: const TextStyle(fontSize: 16, height: 1.4)),
          const SizedBox(height: 8),
          for (final d in plan.days) ...[_day(context, c, p, d), const SizedBox(height: 8)],
          for (final n in notes) Text('ℹ️ ${p.note(n)}', style: small),
          // 참고자료 3.7 '꼭 넣어 줄 안전 문구' — 해안 일정이라 늘 붙여요
          const SizedBox(height: 6),
          for (final (icon, key) in const [('🛟', 'safeWater'), ('👀', 'safeVillage'), ('🩺', 'safeHealth')])
            Padding(padding: const EdgeInsets.only(bottom: 4), child: Text('$icon ${p[key]}', style: small)),
          // 운항 · 바다 날씨 · 물때 · 개방은 추측하지 않고 공식 링크로
          const SizedBox(height: 6),
          Text(p['check'], style: KidType.of(context).display.copyWith(fontSize: 15)),
          const SizedBox(height: 6),
          Wrap(spacing: 6, runSpacing: 6, children: [
            for (final (href, label) in links)
              if (href != null) _LinkPill(label: label, href: href, color: KidColors.mint),
          ]),
        ],
      ),
    );
  }

  Widget _spotRow(BuildContext context, ExplorerContent c, PlanText p, KidTripItem it) => _spotRowImpl(context, c, p, it, lang);

  Widget _day(BuildContext context, ExplorerContent c, PlanText p, KidTripDay d) {
    final region = Region.values.where((r) => r.name == d.region).firstOrNull;
    final date = tripDate(d.date, lang);
    return KidBox(
      color: _regionBg[d.region] ?? Colors.white,
      radius: 12,
      padding: const EdgeInsets.all(10),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Wrap(crossAxisAlignment: WrapCrossAlignment.end, spacing: 6, children: [
            Text(withN(p['dayTitle'], d.day), style: KidType.of(context).display.copyWith(fontSize: 18)),
            if (region != null) Text('· ${c.regionText(region, lang, 1)}', style: const TextStyle(fontSize: 15)),
            if (date != null) Text(date, style: TextStyle(fontSize: 13, color: KidColors.ink.withValues(alpha: 0.7))),
          ]),
          const SizedBox(height: 6),
          if (d.items.isEmpty) Text(p['empty'], style: const TextStyle(fontSize: 14)),
          for (final (i, it) in d.items.indexed) ...[
            if (i > 0) _TravelLine(from: d.items[i - 1], to: it, p: p),
            _spotRow(context, c, p, it),
            // 점심은 오전 곳 바로 뒤(하루 1곳이면 그 뒤)
            if (i == 0) _LunchBlock(day: d, lang: lang),
          ],
          if (d.rainyCourse != null) _RainyCourse(course: d.rainyCourse!, p: p),
          // 그날 해안 명소 가까이 어린이와 들르기 좋은 곳 — 서버가 DB 관광지에서만 골라 줘요. 누르면 구글 지도
          if (d.nearby.isNotEmpty) ...[
            Text('🧒 ${p['nearby']}', style: KidType.of(context).display.copyWith(fontSize: 13)),
            const SizedBox(height: 4),
            Wrap(spacing: 6, runSpacing: 6, children: [
              for (final n in d.nearby)
                _LinkPill(label: '${n.title} · ${n.km % 1 == 0 ? n.km.toInt() : n.km}km${n.indoor ? ' · ${p['indoor']}' : ''}', href: googleMapUrl('제주 ${n.title}')),
            ]),
          ],
        ],
      ),
    );
  }
}

/// 오전 · 오후 한 곳
Widget _spotRowImpl(BuildContext context, ExplorerContent c, PlanText p, KidTripItem it, Lang lang) => Container(
      margin: const EdgeInsets.only(bottom: 6),
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 6),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(10),
        border: Border.all(color: KidColors.ink, width: 2),
      ),
      child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
        KidPill(it.slot == 'morning' ? p['morning'] : p['afternoon'], dark: true, fontSize: 12),
        const SizedBox(width: 8),
        Expanded(
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Wrap(crossAxisAlignment: WrapCrossAlignment.center, spacing: 6, children: [
              Text('📍 ${spotName(c, it.name, it.region, lang)}', style: KidType.of(context).display.copyWith(fontSize: 16)),
              Text(c.kindText[it.kind]?.of(lang) ?? '', style: TextStyle(fontSize: 12, color: KidColors.ink.withValues(alpha: 0.7))),
            ]),
            // 아이와 지킬 것 한 줄 — 서버 자료가 한국어뿐이라 한국어 화면에서만
            if (lang == Lang.ko && it.kidTip.isNotEmpty)
              Text('🛟 ${it.kidTip}', style: TextStyle(fontSize: 13, height: 1.35, color: KidColors.ink.withValues(alpha: 0.8))),
          ]),
        ),
      ]),
    );

/// 두 곳 사이 '→ 약 25분 (어림)' + 길찾기는 지도 앱에서. 이동 어림이 없으면(예전 서버 · 좌표 없음) 그리지 않아요
class _TravelLine extends StatelessWidget {
  const _TravelLine({required this.from, required this.to, required this.p});
  final KidTripItem from;
  final KidTripItem to;
  final PlanText p;

  @override
  Widget build(BuildContext context) {
    final label = travelText(to.travel, p['travel']);
    if (label == null) return const SizedBox.shrink();
    return Padding(
      padding: const EdgeInsets.only(left: 8, bottom: 6),
      child: Wrap(crossAxisAlignment: WrapCrossAlignment.center, spacing: 8, runSpacing: 4, children: [
        Text('→ 🚗 $label', style: const TextStyle(fontSize: 13)),
        Semantics(
          link: true,
          child: InkWell(
            onTap: () => launchUrl(Uri.parse(directionsUrl(from.name, to.name)), mode: LaunchMode.externalApplication),
            child: Padding(
              padding: const EdgeInsets.symmetric(vertical: 6),
              child: Row(mainAxisSize: MainAxisSize.min, children: [
                const Icon(Icons.near_me, size: 13),
                const SizedBox(width: 3),
                Text(p['directions'], style: const TextStyle(fontSize: 13, decoration: TextDecoration.underline)),
              ]),
            ),
          ),
        ),
      ]),
    );
  }
}

/// 점심 — 서버가 고른 허니팁 식당(같은 동네 · 같은 쪽 바다). 없으면(예전 서버 · 식당 없는 권역) 허니팁 안내 한 줄만
class _LunchBlock extends StatelessWidget {
  const _LunchBlock({required this.day, required this.lang});
  final KidTripDay day;
  final Lang lang;

  @override
  Widget build(BuildContext context) {
    final c = AppScope.of(context).content;
    final p = c.planText(lang);
    return Container(
      margin: const EdgeInsets.only(bottom: 6),
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 6),
      decoration: BoxDecoration(
        color: Colors.white.withValues(alpha: 0.7),
        borderRadius: BorderRadius.circular(10),
        border: Border.all(color: KidColors.ink.withValues(alpha: 0.5), width: 1.5),
      ),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        if (day.lunch.isNotEmpty) ...[
          Text('🍽️ ${p['lunchTitle']}', style: KidType.of(context).display.copyWith(fontSize: 14)),
          const SizedBox(height: 4),
          Wrap(spacing: 6, runSpacing: 6, children: [
            for (final f in day.lunch)
              _LinkPill(
                label: '${f.name} · ${lunchText(c, f, lang).dish} · ${f.match == 'town' ? p['lunchTown'] : p['lunchRegion']}',
                href: googleMapUrl(f.query),
              ),
          ]),
          const SizedBox(height: 4),
        ],
        // 웹처럼 누르면 대화창을 닫고 허니팁 칸으로 가요(일정 답은 컨트롤러에 남아 다시 열면 그대로)
        InkWell(
          onTap: () {
            goToHoneyTip(context);
            Navigator.of(context).pop();
          },
          child: Padding(
            padding: const EdgeInsets.symmetric(vertical: 4),
            child: Text('${day.lunch.isEmpty ? '🍽️ ' : ''}${p['lunch']} →',
                style: TextStyle(fontSize: day.lunch.isEmpty ? 14 : 12, decoration: TextDecoration.underline)),
          ),
        ),
      ]),
    );
  }
}

/// 비 오는 날 코스 — DB 의 실내 관광지만. 빈 목록이면 '가까운 실내가 자료에 없어요'
class _RainyCourse extends StatelessWidget {
  const _RainyCourse({required this.course, required this.p});
  final List<KidTripIndoor> course;
  final PlanText p;

  @override
  Widget build(BuildContext context) => Container(
        margin: const EdgeInsets.only(bottom: 6),
        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 6),
        decoration: BoxDecoration(
          color: KidColors.sky,
          borderRadius: BorderRadius.circular(10),
          border: Border.all(color: KidColors.ink, width: 2),
        ),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text(p['rainyTitle'], style: KidType.of(context).display.copyWith(fontSize: 14)),
          const SizedBox(height: 4),
          if (course.isEmpty)
            Text(p['rainyNone'], style: const TextStyle(fontSize: 13))
          else
            Wrap(spacing: 6, runSpacing: 6, children: [
              for (final r in course)
                _LinkPill(label: [r.title, ?travelText(r.travel, p['travel'])].join(' · '), href: googleMapUrl('제주 ${r.title}')),
            ]),
        ]),
      );
}

/// 바당이가 하는 말(왼쪽 말풍선)
class _Says extends StatelessWidget {
  const _Says({required this.child});
  final Widget child;

  @override
  Widget build(BuildContext context) => Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
        const SizedBox(width: 34, height: 34, child: ClipOval(child: KidArt('intro_kid'))),
        const SizedBox(width: 6),
        Expanded(child: KidBox(radius: 14, padding: const EdgeInsets.all(10), child: child)),
      ]);
}

/// 고르는 단추(고르면 주황)
class _Chip extends StatelessWidget {
  const _Chip({required this.label, required this.on, required this.onTap});
  final String label;
  final bool on;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) => Semantics(
        button: true,
        selected: on,
        child: GestureDetector(
          onTap: onTap,
          child: Container(
            constraints: const BoxConstraints(minHeight: 44),
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
            decoration: BoxDecoration(
              color: on ? KidColors.orange : Colors.white,
              borderRadius: BorderRadius.circular(KidRadius.pill),
              border: Border.all(color: KidColors.ink, width: 2),
              boxShadow: on ? kidPop : null,
            ),
            child: Text(label, style: TextStyle(fontSize: 15, color: on ? Colors.white : KidColors.ink)),
          ),
        ),
      );
}

/// 바깥 브라우저 · 지도 앱으로 여는 링크 알약
class _LinkPill extends StatelessWidget {
  const _LinkPill({required this.label, required this.href, this.color = Colors.white});
  final String label;
  final String href;
  final Color color;

  @override
  Widget build(BuildContext context) => Semantics(
        link: true,
        child: GestureDetector(
          onTap: () => launchUrl(Uri.parse(href), mode: LaunchMode.externalApplication),
          child: Container(
            constraints: const BoxConstraints(minHeight: 40),
            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
            decoration: BoxDecoration(
              color: color,
              borderRadius: BorderRadius.circular(KidRadius.pill),
              border: Border.all(color: KidColors.ink, width: 2),
            ),
            child: Row(mainAxisSize: MainAxisSize.min, children: [
              Flexible(child: Text(label, style: const TextStyle(fontSize: 13))),
              const SizedBox(width: 4),
              const Icon(Icons.open_in_new, size: 13),
            ]),
          ),
        ),
      );
}
