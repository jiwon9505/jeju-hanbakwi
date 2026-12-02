// 바닷속 친구 탭 — 웹 '핵심 구성 3 · 4' (바닷속 친구 달력 + 금어기 퀴즈).
// 수산 생물(저서동물) · 물고기(수협 위판) · 해조류를 골라 한눈에 보기 판에서 권역을 누르면, 아래에 계절 카드 네 장이 펼쳐집니다.
import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';

import '../../app_scope.dart';
import '../../controllers/load_controller.dart';
import '../../logic/sea_life_logic.dart';
import '../../models/explorer_content.dart';
import '../../models/lang.dart';
import '../../models/server_data.dart';
import '../../theme.dart';
import '../../widgets/closed_season_quiz.dart';
import '../../widgets/kid_ui.dart';

class SeaLifeTab extends StatefulWidget {
  const SeaLifeTab({super.key, required this.lang});
  final Lang lang;

  @override
  State<SeaLifeTab> createState() => _SeaLifeTabState();
}

class _SeaLifeTabState extends State<SeaLifeTab> {
  String _view = 'benthos';
  Region? _region;

  @override
  Widget build(BuildContext context) {
    final scope = AppScope.of(context);
    final c = scope.content;
    final lang = widget.lang;
    final t = c.ui(lang);
    final seaLife = scope.data.seaLife;
    final region = _region ?? c.regionOrder.first;

    return TabPage(
      color: KidColors.sky,
      children: [
        SectionHead(label: t['sec3Label'], title: t['sec4Title'], desc: t['sec4Desc'], emoji: '🐠'),
        const SizedBox(height: 16),
        // 무엇을 볼까: 수산 생물 / 물고기 / 해조류
        Row(
          children: [
            for (final v in seaViews)
              Expanded(
                child: Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 3),
                  child: _ViewButton(
                    icon: c.taxonText[v]?.icon ?? '',
                    label: c.taxonText[v]?.name.of(lang) ?? v,
                    on: v == _view,
                    onTap: () => setState(() => _view = v),
                  ),
                ),
              ),
          ],
        ),
        const SizedBox(height: 8),
        Text(c.taxonText[_view]?.hint?.of(lang) ?? '', style: TextStyle(fontSize: 14, color: KidColors.muted)),
        const SizedBox(height: 12),
        // 고른 친구들을 그린 그림 — 단추를 바꾸면 그림도 바뀌어요
        KidBox(
          color: KidColors.seaLight,
          padding: EdgeInsets.zero,
          child: ClipRRect(
            borderRadius: BorderRadius.circular(KidRadius.card - 2),
            child: AnimatedSwitcher(
              duration: const Duration(milliseconds: 300),
              child: AspectRatio(
                key: ValueKey(_view),
                aspectRatio: 640 / 200,
                child: KidArt('sea_$_view', semanticLabel: c.taxonText[_view]?.name.of(lang)),
              ),
            ),
          ),
        ),
        const SizedBox(height: 18),
        ListenableBuilder(
          listenable: seaLife,
          builder: (context, _) {
            final items = seaLife.value ?? const <SeaLifeStat>[];
            if (seaLife.status == LoadStatus.loading) {
              return StatusPanel(emoji: '🫧', text: t['seaLoading'], busy: true);
            }
            if (seaLife.status == LoadStatus.error) {
              return StatusPanel(emoji: '🔌', text: t['seaError'], onRetry: seaLife.load);
            }
            if (items.isEmpty) return StatusPanel(emoji: '🫧', text: t['seaNoData']);
            return Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                _SeaGlance(items: items, view: _view, region: region, lang: lang, onPick: (r) => setState(() => _region = r)),
                const SizedBox(height: 18),
                Wrap(
                  spacing: 8,
                  crossAxisAlignment: WrapCrossAlignment.end,
                  children: [
                    Text(c.regionText(region, lang, 1), style: KidType.of(context).display.copyWith(fontSize: 22)),
                    Text(c.regionText(region, lang, 2), style: TextStyle(fontSize: 14, color: KidColors.muted)),
                  ],
                ),
                const SizedBox(height: 10),
                for (final s in seasons) ...[
                  _SeasonCard(
                    season: s,
                    view: _view,
                    cell: cellFor(items, viewTaxon(_view), region.name, s),
                    maxBiomass: maxBiomass(items, viewTaxon(_view)),
                    tone: regionLight(region),
                    lang: lang,
                  ),
                  const SizedBox(height: 12),
                ],
              ],
            );
          },
        ),
        // 금어기 퀴즈 — 고른 보기의 친구들을 차례로 물어요
        const SizedBox(height: 8),
        ClosedSeasonQuiz(view: _view, lang: lang),
        const SizedBox(height: 18),
        _Notes(view: _view, t: t),
      ],
    );
  }
}

class _ViewButton extends StatelessWidget {
  const _ViewButton({required this.icon, required this.label, required this.on, required this.onTap});
  final String icon;
  final String label;
  final bool on;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Semantics(
      button: true,
      selected: on,
      child: GestureDetector(
        onTap: onTap,
        child: Container(
          constraints: const BoxConstraints(minHeight: 60),
          padding: const EdgeInsets.symmetric(vertical: 6, horizontal: 4),
          decoration: BoxDecoration(
            color: on ? KidColors.orange : Colors.white,
            borderRadius: BorderRadius.circular(KidRadius.box),
            border: Border.all(color: KidColors.ink, width: kidBorder),
            boxShadow: on ? const [BoxShadow(color: KidColors.ink, offset: Offset(3, 3))] : null,
          ),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Text(icon, style: const TextStyle(fontSize: 22)),
              Text(label,
                  textAlign: TextAlign.center,
                  style: TextStyle(fontSize: 15, fontWeight: FontWeight.w700, color: on ? Colors.white : KidColors.ink)),
            ],
          ),
        ),
      ),
    );
  }
}

/// 한눈에 보기 — 권역(줄) × 계절(칸) 동그라미 판. 줄을 누르면 그 권역이 아래 계절 카드에 펼쳐집니다.
class _SeaGlance extends StatelessWidget {
  const _SeaGlance({required this.items, required this.view, required this.region, required this.lang, required this.onPick});

  final List<SeaLifeStat> items;
  final String view;
  final Region region;
  final Lang lang;
  final ValueChanged<Region> onPick;

  @override
  Widget build(BuildContext context) {
    final c = AppScope.of(context).content;
    final t = c.ui(lang);
    final max = glanceMax(items, view);
    return KidBox(
      padding: const EdgeInsets.all(14),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text(t['seaGlance'], style: KidType.of(context).display.copyWith(fontSize: 20)),
          const SizedBox(height: 4),
          Text(view == 'fish' ? t['seaGlanceNoteFish'] : t['seaGlanceNote'], style: TextStyle(fontSize: 14, color: KidColors.muted)),
          const SizedBox(height: 10),
          Row(
            children: [
              const SizedBox(width: 56),
              for (final s in seasons)
                Expanded(
                  child: Text('${c.seasonText[s]?.icon ?? ''}\n${c.seasonText[s]?.name.of(lang) ?? s}',
                      textAlign: TextAlign.center, style: const TextStyle(fontSize: 14)),
                ),
            ],
          ),
          for (final r in c.regionOrder)
            Semantics(
              button: true,
              selected: r == region,
              child: GestureDetector(
                onTap: () => onPick(r),
                child: Container(
                  margin: const EdgeInsets.only(top: 4),
                  decoration: BoxDecoration(
                    color: r == region ? KidColors.sky : Colors.transparent,
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: r == region ? KidColors.ink : Colors.transparent, width: kidBorder),
                  ),
                  child: Row(
                    children: [
                      SizedBox(
                        width: 56,
                        child: Padding(
                          padding: const EdgeInsets.only(left: 6),
                          child: Text(c.regionText(r, lang, 0), style: const TextStyle(fontSize: 17)),
                        ),
                      ),
                      for (final s in seasons) Expanded(child: _bubble(cellFor(items, viewTaxon(view), r.name, s), r, max)),
                    ],
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }

  Widget _bubble(SeaLifeStat? cell, Region r, double max) {
    final value = glanceValue(cell, view);
    final size = bubbleSize(value.size, max);
    return SizedBox(
      height: 52,
      child: Center(
        child: cell == null || value.label == null || size <= 0
            ? Text('·', style: TextStyle(color: KidColors.ink.withValues(alpha: 0.4)))
            : Opacity(
                // 조사가 적은 칸은 옅게(숫자가 들쭉날쭉할 수 있어서)
                opacity: cell.samples < fewSamples ? 0.6 : 1,
                child: Container(
                  width: size,
                  height: size,
                  alignment: Alignment.center,
                  decoration: BoxDecoration(
                    shape: BoxShape.circle,
                    color: regionColor(r),
                    border: Border.all(color: KidColors.ink, width: 2),
                  ),
                  child: size >= 26 ? Text('${value.label}', style: const TextStyle(fontSize: 12)) : null,
                ),
              ),
      ),
    );
  }
}

/// 계절 카드 하나. 수산 생물 · 해조류는 출현종 · 생물량 · 개체수 · 대표 친구, 물고기는 올라온 물고기 종 수 · 대표 물고기.
class _SeasonCard extends StatelessWidget {
  const _SeasonCard({
    required this.season,
    required this.view,
    required this.cell,
    required this.maxBiomass,
    required this.tone,
    required this.lang,
  });

  final String season;
  final String view;
  final SeaLifeStat? cell;
  final double maxBiomass;
  final Color tone;
  final Lang lang;

  @override
  Widget build(BuildContext context) {
    final c = AppScope.of(context).content;
    final t = c.ui(lang);
    final cell = this.cell;
    final head = Row(
      children: [
        Expanded(
          child: Text('${c.seasonText[season]?.icon ?? ''} ${c.seasonText[season]?.name.of(lang) ?? season}',
              style: KidType.of(context).display.copyWith(fontSize: 22)),
        ),
        if (cell != null && view != 'fish' && cell.samples < fewSamples) KidPill(t['seaFew'], fontSize: 13),
      ],
    );
    if (!hasViewData(cell, view)) {
      return KidBox(
        faint: true,
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          head,
          const SizedBox(height: 8),
          Text('🫧 ${t['seaNoData']}', style: TextStyle(fontSize: 15, color: KidColors.muted)),
        ]),
      );
    }
    return KidBox(
      color: tone,
      pop: true,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: view == 'fish' ? _fish(context, head, cell!, t, c) : _creatures(context, head, cell!, t, c),
      ),
    );
  }

  Widget _bigNumber(BuildContext context, String label, int value, String unit) => Row(
        crossAxisAlignment: CrossAxisAlignment.baseline,
        textBaseline: TextBaseline.alphabetic,
        children: [
          Text(label, style: const TextStyle(fontSize: 15)),
          const SizedBox(width: 6),
          Text('$value', style: KidType.of(context).display.copyWith(fontSize: 38, height: 1)),
          const SizedBox(width: 4),
          Text(unit, style: const TextStyle(fontSize: 17)),
        ],
      );

  List<Widget> _creatures(BuildContext context, Widget head, SeaLifeStat cell, UiText t, ExplorerContent c) {
    final level = levelOf(cell.biomass, maxBiomass);
    final icon = c.taxonText[cell.taxon]?.icon ?? '';
    return [
      head,
      const SizedBox(height: 10),
      _bigNumber(context, t['seaSpecies'], cell.speciesCount, t['seaSpeciesUnit']),
      const SizedBox(height: 10),
      Text(t['seaBiomass'], style: const TextStyle(fontSize: 15)),
      Row(
        children: [
          Semantics(
            label: '$level / 5',
            child: Row(children: [
              for (var i = 0; i < 5; i++) Opacity(opacity: i < level ? 1 : 0.2, child: Text(icon, style: const TextStyle(fontSize: 20))),
            ]),
          ),
          const SizedBox(width: 8),
          Text(cell.biomass != null ? '${roundNumber(cell.biomass!)} g' : '—', style: const TextStyle(fontSize: 15)),
        ],
      ),
      const SizedBox(height: 8),
      cell.density != null
          ? Text('${t['seaDensity']} ${roundNumber(cell.density!)} ${t['seaDensityUnit']}', style: const TextStyle(fontSize: 15))
          : Text(t['seaNoDensity'], style: TextStyle(fontSize: 15, color: KidColors.muted)),
      const SizedBox(height: 10),
      Text(t['seaTop'], style: const TextStyle(fontSize: 15)),
      const SizedBox(height: 4),
      Wrap(
        spacing: 6,
        runSpacing: 6,
        children: [
          for (final name in cell.topSpecies)
            cell.catchSpecies.contains(name)
                ? KidPill('🧺 ${c.seaName(name, lang)}', color: KidColors.yellow, fontSize: 15)
                : KidPill(c.seaName(name, lang), fontSize: 15),
        ],
      ),
      const SizedBox(height: 10),
      Text('${t['seaSamples']} ${cell.samples}${t['seaTimes']} · ${yearRange(cell.years)}',
          style: TextStyle(fontSize: 13, color: KidColors.muted)),
    ];
  }

  List<Widget> _fish(BuildContext context, Widget head, SeaLifeStat cell, UiText t, ExplorerContent c) => [
        head,
        const SizedBox(height: 10),
        _bigNumber(context, t['seaFishKinds'], cell.fishCount ?? 0, t['seaSpeciesUnit']),
        const SizedBox(height: 10),
        Text(t['seaFishTop'], style: const TextStyle(fontSize: 15)),
        const SizedBox(height: 4),
        Wrap(
          spacing: 6,
          runSpacing: 6,
          children: [for (final name in cell.fishSpecies) KidPill('🐟 ${c.seaName(name, lang)}', color: KidColors.mint, fontSize: 15)],
        ),
        const SizedBox(height: 10),
        Text(fishMeta(t['seaFishMeta'], cell.fishDays, cell.fishCount), style: TextStyle(fontSize: 13, color: KidColors.muted)),
      ];
}

/// 계산 방법과 자료 출처
class _Notes extends StatelessWidget {
  const _Notes({required this.view, required this.t});
  final String view;
  final UiText t;

  @override
  Widget build(BuildContext context) {
    final style = TextStyle(fontSize: 13, color: KidColors.muted, height: 1.45);
    Widget link(String text, String url) => GestureDetector(
          onTap: () => launchUrl(Uri.parse(url), mode: LaunchMode.externalApplication),
          child: Text(text, style: style.copyWith(decoration: TextDecoration.underline)),
        );
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(t['seaMethod'], style: style),
        if (view == 'benthos') Text(t['seaCatchNote'], style: style),
        if (view == 'fish') Text(t['seaFishNote'], style: style),
        if (t['seaNameNote'].isNotEmpty) Text(t['seaNameNote'], style: style),
        const SizedBox(height: 4),
        link(t['seaSource'], 'https://www.data.go.kr/data/15110776/fileData.do'),
        link(t['seaFishSource'], 'https://www.data.go.kr/data/15059417/openapi.do'),
      ],
    );
  }
}
