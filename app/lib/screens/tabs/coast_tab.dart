// 해안 지도 탭 — 웹 '핵심 구성 1' (4대 권역 해안). 권역 탭과 명소를 누르면 같은 자리에서 내용이 바뀝니다.
import 'package:flutter/material.dart';

import '../../app_scope.dart';
import '../../controllers/load_controller.dart';
import '../../logic/sea_signal_logic.dart';
import '../../logic/explorer_logic.dart';
import '../../logic/spot_info_logic.dart';
import '../../models/explorer_content.dart';
import '../../models/lang.dart';
import '../../theme.dart';
import '../../widgets/jeju_map.dart';
import '../../widgets/kid_ui.dart';
import '../../widgets/ai_spot_photo.dart';
import '../../widgets/spot_photo.dart';
import '../../widgets/sea_signal.dart';
import '../../widgets/spot_info_card.dart';
import '../../widgets/spot_missions.dart';

class CoastTab extends StatefulWidget {
  const CoastTab({super.key, required this.lang});
  final Lang lang;

  @override
  State<CoastTab> createState() => _CoastTabState();
}

class _CoastTabState extends State<CoastTab> {
  Region? _region; // 처음에는 첫 탭(동쪽)
  int _spotIndex = 0;

  @override
  Widget build(BuildContext context) {
    final scope = AppScope.of(context);
    final c = scope.content;
    final lang = widget.lang;
    final t = c.ui(lang);
    final region = _region ?? c.regionOrder.first;
    final spots = c.spots[region] ?? const [];
    if (spots.isEmpty) return TabPage(children: [StatusPanel(emoji: '🫧', text: t['seaNoData'])]);
    final selected = clampIndex(_spotIndex, spots.length);
    final sel = spots[selected];
    final sea = scope.data.seaConditions; // 오늘의 바다 신호등(서버 → Open-Meteo)

    return TabPage(
      color: KidColors.sky,
      children: [
        SectionHead(label: t['sec1Label'], title: t['sec1Title'], desc: t['sec1Desc']),
        // 151 이 참고자료의 권역 · 장소 목록 수와 헷갈리지 않게, 숫자가 무엇을 센 것인지 밝힘
        const SizedBox(height: 8),
        Text(t['sec1Note'], style: TextStyle(fontSize: 13, color: KidColors.muted)),
        const SizedBox(height: 16),
        // 동 · 서 · 남 · 북 고르기 — 네 칸 한 줄. 칸마다 오늘의 바다 신호등 점(글은 아래 신호등 칸에)
        ListenableBuilder(
          listenable: sea,
          builder: (context, _) => Row(
          children: [
            for (final r in c.regionOrder)
              Expanded(
                child: Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 3),
                  child: Semantics(
                    selected: r == region,
                    button: true,
                    child: GestureDetector(
                      onTap: () => setState(() {
                        _region = r;
                        _spotIndex = 0; // 새 권역은 첫 명소부터
                      }),
                      child: Container(
                        height: 52,
                        alignment: Alignment.center,
                        decoration: BoxDecoration(
                          color: r == region ? regionColor(r) : Colors.white,
                          borderRadius: BorderRadius.circular(KidRadius.box),
                          border: Border.all(color: KidColors.ink, width: kidBorder),
                          boxShadow: r == region ? const [BoxShadow(color: KidColors.ink, offset: Offset(3, 3))] : null,
                        ),
                        child: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Flexible(child: Text(c.regionText(r, lang, 0), overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700))),
                            if (sea.status != LoadStatus.loading) ...[
                              const SizedBox(width: 5),
                              SeaSignalDot(level: signalFor(sea.status == LoadStatus.ok ? sea.value : null, r.name).level),
                            ],
                          ],
                        ),
                      ),
                    ),
                  ),
                ),
              ),
          ],
        ),
        ),
        const SizedBox(height: 12),
        ListenableBuilder(
          listenable: sea,
          builder: (context, _) => SeaSignalCard(lang: lang, region: region.name, regionLabel: c.regionText(region, lang, 0), load: sea),
        ),
        const SizedBox(height: 20),

        // 지도 + 고른 명소 자세히
        KidBox(
          padding: const EdgeInsets.fromLTRB(14, 18, 14, 16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              JejuMap(region: region, spots: spots, selected: selected, label: c.regionText(region, lang, 1), badge: t['aiPhotoBadge'], credit: '${t['mapCredit']} · ${t['aiUse']}'),
              const SizedBox(height: 8),
              Wrap(
                alignment: WrapAlignment.spaceBetween,
                spacing: 8,
                children: [
                  Text(c.regionText(region, lang, 2), style: TextStyle(fontSize: 14, color: KidColors.muted)),
                  Text(t['mapNote'], style: TextStyle(fontSize: 14, color: KidColors.muted)),
                ],
              ),
              const Divider(height: 28, thickness: 2, color: KidColors.ink),
              _SpotDetail(spot: sel, number: selected + 1, region: region.name, lang: lang),
            ],
          ),
        ),
        const SizedBox(height: 22),

        // 명소 목록
        Row(
          crossAxisAlignment: CrossAxisAlignment.end,
          children: [
            Expanded(
              child: Text(spotListTitle(c, region, spots.length, lang),
                  style: KidType.of(context).display.copyWith(fontSize: 22)),
            ),
            Text(t['tapHint'], style: TextStyle(fontSize: 14, color: KidColors.muted)),
          ],
        ),
        const SizedBox(height: 10),
        for (var i = 0; i < spots.length; i++) ...[
          _SpotRow(
            spot: spots[i],
            number: i + 1,
            on: i == selected,
            region: region,
            lang: lang,
            onTap: () => setState(() => _spotIndex = i),
          ),
          const SizedBox(height: 10),
        ],
      ],
    );
  }
}

class _SpotDetail extends StatelessWidget {
  const _SpotDetail({required this.spot, required this.number, required this.region, required this.lang});

  final CoastPlace spot;
  final int number;
  final String region; // 바다 신호등을 찾을 권역(east · west · south · north)
  final Lang lang;

  @override
  Widget build(BuildContext context) {
    final scope = AppScope.of(context);
    final c = scope.content;
    final t = c.ui(lang);
    final coast = scope.data.coastSpots;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Row(
          children: [
            CircleAvatar(
              radius: 18,
              backgroundColor: KidColors.orange,
              child: Text('$number', style: const TextStyle(color: Colors.white, fontSize: 17, fontWeight: FontWeight.w700)),
            ),
            const SizedBox(width: 10),
            Expanded(
              child: Text.rich(TextSpan(children: [
                TextSpan(text: spot.name.of(lang), style: KidType.of(context).display.copyWith(fontSize: 26)),
                // 다른 언어에서는 소리 나는 대로 적은 이름 옆에 원래 한국어 이름을 작게
                if (lang != Lang.ko) TextSpan(text: '  ${spot.name.ko}', style: TextStyle(fontSize: 15, color: KidColors.muted)),
              ])),
            ),
          ],
        ),
        const SizedBox(height: 6),
        Wrap(
          spacing: 8,
          crossAxisAlignment: WrapCrossAlignment.center,
          children: [
            KidPill(c.kindText[spot.kind]?.of(lang) ?? spot.kind),
            Text(spot.area.of(lang), style: TextStyle(fontSize: 15, color: KidColors.muted)),
          ],
        ),
        const SizedBox(height: 10),
        // 고른 나이대 미션을 카드 맨 위에(신호등이 빨강 · 정보 없음이면 물가 미션은 숨김)
        SpotMissions(spotKo: spot.name.ko, region: region, lang: lang),
        const SizedBox(height: 10),
        ListenableBuilder(
          listenable: coast,
          builder: (context, _) {
            // AI 실사화 이미지가 있는 명소는 차분한 액자 카드로, 없으면 원래 사진 · 그림
            final ai = aiPhotoFor(spot.name.ko, coast.value ?? const [], c.aiCoastPhotos);
            if (ai != null) return AiSpotPhotoView(photo: ai, t: t);
            return SpotPhotoView(
              status: coast.status,
              photo: photoFor(spot.name.ko, coast.value ?? const []),
              t: t,
              onRetry: coast.load,
              badge: imageBadge(imageKindFor(spot.name.ko, coast.value ?? const [], aiShown: false), lang),
            );
          },
        ),
        const SizedBox(height: 10),
        Text(spot.overview.of(lang), style: const TextStyle(fontSize: 17, height: 1.5)),
        const SizedBox(height: 10),
        ListenableBuilder(
          listenable: coast,
          builder: (context, _) => SpotInfoCard(
            status: coast.status,
            view: spotInfoFor(spot.name.ko, coast.value ?? const []),
            lang: lang,
          ),
        ),
        if (spot.word != null) ...[
          const SizedBox(height: 10),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
            decoration: BoxDecoration(color: KidColors.ink, borderRadius: BorderRadius.circular(12)),
            child: Wrap(
              spacing: 10,
              runSpacing: 4,
              crossAxisAlignment: WrapCrossAlignment.center,
              children: [
                Text(t['wordHere'], style: const TextStyle(color: Colors.white, fontSize: 15)),
                Text(spot.word!, style: KidType.of(context).display.copyWith(color: Colors.white, fontSize: 22)),
                if (lang != Lang.ko)
                  Text(wordReading(c, spot.word!, lang), style: const TextStyle(color: Colors.white, fontSize: 15)),
                GestureDetector(
                  onTap: () => scope.shell.goTab(2),
                  child: Text(t['wordLink'],
                      style: const TextStyle(color: Colors.white, fontSize: 14, decoration: TextDecoration.underline, decorationColor: Colors.white)),
                ),
              ],
            ),
          ),
        ],
        _NearbyKids(spotKo: spot.name.ko, lang: lang),
      ],
    );
  }
}

/// 고른 해안 명소에서 가장 가까운 어린이 갈 곳 한 곳(웹 NearbyKids)
class _NearbyKids extends StatelessWidget {
  const _NearbyKids({required this.spotKo, required this.lang});
  final String spotKo;
  final Lang lang;

  @override
  Widget build(BuildContext context) {
    final c = AppScope.of(context).content;
    final near = c.nearby[spotKo];
    final p = near == null ? null : c.kidPlaces[near.id];
    if (near == null || p == null) return const SizedBox.shrink();
    final t = c.ui(lang);
    final icon = p.animal
        ? Icons.pets
        : switch (p.kind) {
            'museum' => Icons.account_balance,
            'history' => Icons.history_edu,
            _ => Icons.park,
          };
    return Padding(
      padding: const EdgeInsets.only(top: 12),
      child: KidBox(
        color: KidColors.yellowLight,
        radius: 16,
        padding: const EdgeInsets.all(12),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(t['nearbyTitle'], style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700)),
            const SizedBox(height: 8),
            KidBox(
              radius: 12,
              padding: const EdgeInsets.all(12),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  CircleAvatar(radius: 20, backgroundColor: KidColors.ink, child: Icon(icon, color: Colors.white, size: 20)),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Wrap(
                          spacing: 6,
                          crossAxisAlignment: WrapCrossAlignment.center,
                          children: [
                            Text(p.name.of(lang), style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w700)),
                            if (lang != Lang.ko) Text(p.name.ko, style: TextStyle(fontSize: 13, color: KidColors.muted)),
                            if (p.animal) KidPill('🐾 ${c.animalText.of(lang)}', color: KidColors.mint, fontSize: 12),
                          ],
                        ),
                        Text(
                          '${c.kidKindText[p.kind]?.of(lang) ?? ''} · ${p.area.of(lang)} · ${distanceLabel(near.km, lang)}',
                          style: TextStyle(fontSize: 13, color: KidColors.muted),
                        ),
                        const SizedBox(height: 4),
                        Text(p.desc.of(lang), style: const TextStyle(fontSize: 15, height: 1.4)),
                      ],
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 8),
            Text(t['nearbyNote'], style: TextStyle(fontSize: 13, color: KidColors.muted)),
          ],
        ),
      ),
    );
  }
}

class _SpotRow extends StatelessWidget {
  const _SpotRow({
    required this.spot,
    required this.number,
    required this.on,
    required this.region,
    required this.lang,
    required this.onTap,
  });

  final CoastPlace spot;
  final int number;
  final bool on;
  final Region region;
  final Lang lang;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final c = AppScope.of(context).content;
    return Semantics(
      button: true,
      selected: on,
      child: GestureDetector(
        onTap: onTap,
        child: KidBox(
          color: on ? regionColor(region) : regionLight(region),
          radius: 16,
          pop: on,
          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
          child: Row(
            children: [
              CircleAvatar(
                radius: 17,
                backgroundColor: KidColors.ink,
                child: Text('$number', style: const TextStyle(color: Colors.white, fontSize: 16)),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text.rich(TextSpan(children: [
                      TextSpan(text: spot.name.of(lang), style: const TextStyle(fontSize: 19, fontWeight: FontWeight.w700)),
                      if (lang != Lang.ko) TextSpan(text: '  ${spot.name.ko}', style: TextStyle(fontSize: 13, color: KidColors.muted)),
                    ])),
                    Text('${c.kindText[spot.kind]?.of(lang) ?? ''} · ${spot.area.of(lang)}',
                        style: TextStyle(fontSize: 14, color: KidColors.ink.withValues(alpha: 0.8))),
                  ],
                ),
              ),
              if (spot.mission != null) ...[
                const SizedBox(width: 6),
                KidPill(missionLabel(c, spot.mission!, lang), dark: true, fontSize: 13),
              ],
            ],
          ),
        ),
      ),
    );
  }
}
