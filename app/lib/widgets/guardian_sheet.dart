// 보호자 한눈 보기 — 위 막대 오른쪽 [보호자] 단추와, 누르면 아래에서 올라오는 한 장짜리 창. 웹 GuardianSheet.tsx 와 같은 내용.
// 신호등은 앱이 처음에 불러 둔 /sea-conditions 를 쓰고, 오류였으면 열 때 한 번 더 불러요. 값이 없으면 '정보 없음 — 공식 안내 확인'.
// 오늘 일정은 플래너(P2-2)가 합쳐진 뒤에 더합니다.
import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';

import '../app_scope.dart';
import '../controllers/load_controller.dart';
import '../logic/guardian_logic.dart';
import '../logic/sea_signal_logic.dart';
import '../models/lang.dart';
import '../theme.dart';
import 'sea_signal.dart';

class GuardianButton extends StatelessWidget {
  const GuardianButton({super.key, required this.lang, this.compact = false});
  final Lang lang;

  /// 좁은 휴대폰에서는 나이대 · 언어 단추와 한 줄에 들어가도록 그림만 (읽어 주기 이름은 그대로)
  final bool compact;

  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.only(right: 6),
        child: Semantics(
          button: true,
          label: compact ? guardText(lang, 'button') : null,
          child: InkWell(
            borderRadius: BorderRadius.circular(KidRadius.pill),
            onTap: () => showGuardianSheet(context, lang),
            child: Container(
              constraints: const BoxConstraints(minHeight: 48, minWidth: 48),
              padding: const EdgeInsets.symmetric(horizontal: 10),
              decoration: BoxDecoration(
                color: KidColors.mintLight,
                borderRadius: BorderRadius.circular(KidRadius.pill),
                border: Border.all(color: KidColors.ink, width: 2),
              ),
              child: Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Icon(Icons.verified_user_outlined, size: compact ? 22 : 18),
                  if (!compact) ...[
                    const SizedBox(width: 4),
                    Text(guardText(lang, 'button'), style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700)),
                  ],
                ],
              ),
            ),
          ),
        ),
      );
}

Future<void> showGuardianSheet(BuildContext context, Lang lang) {
  final sea = AppScope.of(context).data.seaConditions;
  if (sea.status == LoadStatus.error) sea.load(); // 서버가 늦게 켜졌을 수도 있어 한 번 더
  return showModalBottomSheet<void>(
    context: context,
    isScrollControlled: true,
    useSafeArea: true,
    backgroundColor: Colors.white,
    shape: const RoundedRectangleBorder(
      borderRadius: BorderRadius.vertical(top: Radius.circular(KidRadius.card)),
      side: BorderSide(color: KidColors.ink, width: kidBorder),
    ),
    builder: (_) => FractionallySizedBox(heightFactor: 0.9, child: _GuardianSheet(lang: lang)),
  );
}

class _GuardianSheet extends StatelessWidget {
  const _GuardianSheet({required this.lang});
  final Lang lang;

  @override
  Widget build(BuildContext context) {
    final scope = AppScope.of(context);
    final content = scope.content;
    final t = content.ui(lang);
    final sea = scope.data.seaConditions;
    final h3 = KidType.of(context).display.copyWith(fontSize: 20);
    const body = TextStyle(fontSize: 16, height: 1.45);
    final muted = TextStyle(fontSize: 16, color: KidColors.muted);

    return Column(
      children: [
        // 머리: 제목 + 닫기
        Container(
          padding: const EdgeInsets.fromLTRB(16, 6, 8, 6),
          decoration: const BoxDecoration(
            color: KidColors.mintLight,
            borderRadius: BorderRadius.vertical(top: Radius.circular(KidRadius.card)),
            border: Border(bottom: BorderSide(color: KidColors.ink, width: kidBorder)),
          ),
          child: Row(
            children: [
              Expanded(child: Semantics(header: true, child: Text(guardText(lang, 'title'), style: KidType.of(context).display.copyWith(fontSize: 22)))),
              IconButton(
                tooltip: guardText(lang, 'close'),
                constraints: const BoxConstraints(minWidth: 48, minHeight: 48),
                onPressed: () => Navigator.of(context).pop(),
                icon: const Icon(Icons.close),
              ),
            ],
          ),
        ),
        Expanded(
          child: ListView(
            padding: const EdgeInsets.fromLTRB(16, 14, 16, 24),
            children: [
              Text(guardText(lang, 'lead'), style: muted),
              const SizedBox(height: 16),

              // ① 네 권역 신호등
              Text(guardText(lang, 'signals'), style: h3),
              const SizedBox(height: 8),
              ListenableBuilder(
                listenable: sea,
                builder: (context, _) {
                  if (sea.status == LoadStatus.loading) return Text(sigText(lang, 'loading'), style: muted);
                  final data = sea.status == LoadStatus.ok ? sea.value : null;
                  final at = fetchedLabel(data?.fetchedAt, lang);
                  return Semantics(
                    liveRegion: true,
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        GridView.count(
                          crossAxisCount: 2,
                          shrinkWrap: true,
                          physics: const NeverScrollableScrollPhysics(),
                          mainAxisSpacing: 8,
                          crossAxisSpacing: 8,
                          childAspectRatio: 2.0,
                          children: [
                            for (final s in guardianSignals(data, content.regionOrder))
                              Container(
                                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                                decoration: BoxDecoration(
                                  borderRadius: BorderRadius.circular(KidRadius.box),
                                  border: Border.all(color: KidColors.ink, width: 2),
                                ),
                                child: Row(
                                  children: [
                                    SeaSignalDot(level: s.level, size: 20),
                                    const SizedBox(width: 8),
                                    Expanded(
                                      child: Column(
                                        mainAxisAlignment: MainAxisAlignment.center,
                                        crossAxisAlignment: CrossAxisAlignment.start,
                                        children: [
                                          Text(content.regionText(s.region, lang, 0), style: TextStyle(fontSize: 14, color: KidColors.muted)),
                                          Text(guardianLevelLabel(s.level, lang), style: const TextStyle(fontSize: 16, height: 1.2), maxLines: 2, overflow: TextOverflow.ellipsis),
                                        ],
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                          ],
                        ),
                        const SizedBox(height: 6),
                        Text('${sigText(lang, 'note')}${at.isEmpty ? '' : ' · $at'}', style: muted),
                      ],
                    ),
                  );
                },
              ),
              const SizedBox(height: 18),

              // ② 꼭 지킬 안전수칙 5개 (기존 문구)
              Text(guardText(lang, 'rules'), style: h3),
              const SizedBox(height: 6),
              for (final (i, r) in guardianRules(t).indexed)
                Padding(
                  padding: const EdgeInsets.only(bottom: 6),
                  child: Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [SizedBox(width: 24, child: Text('${i + 1}.', style: body)), Expanded(child: Text(r, style: body))],
                  ),
                ),
              const SizedBox(height: 12),

              // ③ 긴급 전화
              Text(guardText(lang, 'call'), style: h3),
              const SizedBox(height: 8),
              for (final c in guardianContacts(content.contacts, t))
                Padding(
                  padding: const EdgeInsets.only(bottom: 8),
                  child: Semantics(
                    link: true,
                    child: InkWell(
                      borderRadius: BorderRadius.circular(KidRadius.box),
                      onTap: () => launchUrl(Uri.parse('tel:${c.tel}')),
                      child: Container(
                        constraints: const BoxConstraints(minHeight: 48),
                        padding: const EdgeInsets.symmetric(horizontal: 12),
                        decoration: BoxDecoration(
                          color: c.urgent ? KidColors.coralLight : KidColors.sky,
                          borderRadius: BorderRadius.circular(KidRadius.box),
                          border: Border.all(color: KidColors.ink, width: 2),
                        ),
                        child: Row(
                          children: [
                            const Icon(Icons.phone, size: 18),
                            const SizedBox(width: 10),
                            Text(c.number, style: KidType.of(context).display.copyWith(fontSize: 20)),
                            const SizedBox(width: 10),
                            Expanded(child: Text(c.name, style: body)),
                          ],
                        ),
                      ),
                    ),
                  ),
                ),
              const SizedBox(height: 10),

              // ④ 공식 링크
              Text(guardText(lang, 'links'), style: h3),
              const SizedBox(height: 8),
              Wrap(
                spacing: 8,
                runSpacing: 8,
                children: [
                  for (final l in seaFallbackLinks)
                    Semantics(
                      link: true,
                      child: InkWell(
                        borderRadius: BorderRadius.circular(KidRadius.pill),
                        onTap: () => launchUrl(Uri.parse(l.url), mode: LaunchMode.externalApplication),
                        child: Container(
                          constraints: const BoxConstraints(minHeight: 48),
                          padding: const EdgeInsets.symmetric(horizontal: 14),
                          decoration: BoxDecoration(color: KidColors.sky, borderRadius: BorderRadius.circular(KidRadius.pill), border: Border.all(color: KidColors.ink, width: 2)),
                          // 글 폭만큼만(한 줄을 다 채우지 않게), 높이 48 안에서 가운데
                          child: Align(widthFactor: 1, child: Text('${linkLabel(l.key, lang)} ↗', style: const TextStyle(fontSize: 16))),
                        ),
                      ),
                    ),
                ],
              ),
            ],
          ),
        ),
      ],
    );
  }
}
