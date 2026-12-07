// 오늘의 바다 신호등 — 고른 권역의 파도 · 바람 · 비를 신호등 색 한 칸으로 보여 줍니다. 웹 SeaSignal.tsx 와 같은 내용.
// 불러오는 중 · 정보 없음(서버 꺼짐 포함)도 같은 자리에 보여 주고, 공식 링크를 늘 함께 둡니다.
import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';

import '../controllers/load_controller.dart';
import '../logic/sea_signal_logic.dart';
import '../models/lang.dart';
import '../models/server_data.dart';
import '../theme.dart';
import 'kid_ui.dart';

class SeaSignalDot extends StatelessWidget {
  const SeaSignalDot({super.key, required this.level, this.size = 10});
  final String level;
  final double size;

  @override
  Widget build(BuildContext context) => Container(
        width: size,
        height: size,
        decoration: BoxDecoration(color: levelColor(level), shape: BoxShape.circle, border: Border.all(color: KidColors.ink, width: 1.5)),
      );
}

class SeaSignalCard extends StatelessWidget {
  const SeaSignalCard({super.key, required this.lang, required this.region, required this.regionLabel, required this.load});

  final Lang lang;
  final String region;
  final String regionLabel;
  final LoadController<SeaConditions> load;

  @override
  Widget build(BuildContext context) {
    final loading = load.status == LoadStatus.loading;
    final data = load.status == LoadStatus.ok ? load.value : null;
    final c = signalFor(data, region);
    final reasons = reasonLine(c, lang);
    final at = fetchedLabel(data?.fetchedAt, lang);
    final links = (data?.links.isNotEmpty ?? false) ? data!.links : seaFallbackLinks;
    final muted = TextStyle(fontSize: 14, color: KidColors.muted);

    return Semantics(
      liveRegion: true,
      child: KidBox(
        radius: KidRadius.box,
        padding: const EdgeInsets.fromLTRB(14, 12, 14, 12),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('${sigText(lang, 'title')} · $regionLabel', style: muted),
            const SizedBox(height: 6),
            if (loading)
              Text(sigText(lang, 'loading'), style: const TextStyle(fontSize: 16))
            else ...[
              Wrap(
                crossAxisAlignment: WrapCrossAlignment.center,
                spacing: 8,
                runSpacing: 4,
                children: [
                  SeaSignalDot(level: c.level, size: 20),
                  Text(sigText(lang, 'level.${c.level}'), style: KidType.of(context).display.copyWith(fontSize: 21)),
                  if (reasons.isNotEmpty) Text('($reasons)', style: muted),
                ],
              ),
              const SizedBox(height: 6),
              Text(sigText(lang, 'advice.${c.level}'), style: const TextStyle(fontSize: 16)),
              if (c.level != 'unknown') ...[
                const SizedBox(height: 4),
                Text('${measureLine(c, lang)}${at.isEmpty ? '' : ' · $at'}', style: muted),
              ],
            ],
            const SizedBox(height: 10),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                for (final l in links)
                  Semantics(
                    link: true,
                    child: GestureDetector(
                      onTap: () => launchUrl(Uri.parse(l.url), mode: LaunchMode.externalApplication),
                      child: Container(
                        constraints: const BoxConstraints(minHeight: 40),
                        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                        decoration: BoxDecoration(color: KidColors.sky, borderRadius: BorderRadius.circular(KidRadius.pill), border: Border.all(color: KidColors.ink, width: 2)),
                        child: Text('${linkLabel(l.key, lang)} ↗', style: const TextStyle(fontSize: 14)),
                      ),
                    ),
                  ),
              ],
            ),
            const SizedBox(height: 8),
            Text('${sigText(lang, 'note')}${data != null && data.source.isNotEmpty ? ' (${data.source})' : ''}', style: TextStyle(fontSize: 13, color: KidColors.muted)),
          ],
        ),
      ),
    );
  }
}
