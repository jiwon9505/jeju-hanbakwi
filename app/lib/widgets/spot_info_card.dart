// 명소 정보 카드(웹 SpotInfoCard): 📍 주소 · ⏱ 추천 시간 · 🔍 탐험 포인트, 맨 아래 출처 · 확인한 날.
// 값이 없는 칸은 숨기고, 확인 안 된 것은 '검증 필요' + 공식 안내 링크로 보냅니다(지어내지 않기).
// 계산은 logic/spot_info_logic.dart(순수 함수), 여기서는 그리기만 해요.
import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';

import '../controllers/load_controller.dart';
import '../logic/spot_info_logic.dart';
import '../models/lang.dart';
import '../theme.dart';
import 'kid_ui.dart';

class SpotInfoCard extends StatelessWidget {
  const SpotInfoCard({super.key, required this.status, required this.view, required this.lang});

  final LoadStatus status;
  final SpotInfoView? view;
  final Lang lang;

  @override
  Widget build(BuildContext context) {
    String t(String k) => spotInfoLabel(k, lang);
    final muted = TextStyle(fontSize: 15, color: KidColors.muted);
    if (status == LoadStatus.loading) return Text(t('loading'), style: muted);
    if (status == LoadStatus.error) return Text('🔌 ${t('error')}', style: muted);
    final v = view;
    if (v == null) return const SizedBox.shrink(); // 서버 자료에 없는 명소: 그리지 않음

    final stay = stayLabel(v.stayMinutes, lang);
    final verify = verifyLabel(v, lang);
    const body = TextStyle(fontSize: 16, height: 1.4);
    const bold = TextStyle(fontWeight: FontWeight.w700);
    final url = v.officialUrl;
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(KidRadius.box),
        border: Border.all(color: KidColors.ink, width: 2),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        spacing: 8,
        children: [
          if (v.address != null)
            Text.rich(TextSpan(style: body, children: [
              const TextSpan(text: '📍 '),
              TextSpan(text: '${t('address')} ', style: bold),
              TextSpan(text: v.address),
            ])),
          if (stay != null) Text('⏱ $stay', style: body),
          if (v.points.isNotEmpty) ...[
            Text.rich(TextSpan(style: body, children: [
              const TextSpan(text: '🔍 '),
              TextSpan(text: t('points'), style: bold),
              if (lang != Lang.ko) TextSpan(text: ' (${t('koOnly')})', style: TextStyle(color: KidColors.muted)),
            ])),
            Wrap(spacing: 6, runSpacing: 6, children: [for (final p in v.points) KidPill(p, color: KidColors.sky)]),
          ],
          if (v.alwaysOpen) Text('🕘 ${t('alwaysOpen')}', style: const TextStyle(fontSize: 15)),
          for (final f in v.facts)
            Text.rich(TextSpan(style: const TextStyle(fontSize: 15), children: [
              TextSpan(text: '${t(f.key)} ', style: bold),
              TextSpan(text: f.value),
            ])),
          if (verify != null)
            Wrap(
              spacing: 8,
              runSpacing: 4,
              crossAxisAlignment: WrapCrossAlignment.center,
              children: [
                KidPill('⚠️ $verify', color: KidColors.yellowLight),
                if (url != null)
                  GestureDetector(
                    onTap: () => launchUrl(Uri.parse(url), mode: LaunchMode.externalApplication),
                    child: Text('${t('official')} ↗',
                        style: const TextStyle(fontSize: 15, decoration: TextDecoration.underline)),
                  ),
              ],
            ),
          const Divider(height: 4),
          Text(sourceLabel(v, lang), style: TextStyle(fontSize: 13, color: KidColors.muted)),
        ],
      ),
    );
  }
}
