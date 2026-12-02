// 언어 고르기. 시작 화면은 단추 네 개(웹과 같음), 위 막대는 자리가 좁아 눌러서 펼치는 메뉴로 둡니다.
import 'package:flutter/material.dart';

import '../app_scope.dart';
import '../models/lang.dart';
import '../theme.dart';

class LangSwitch extends StatelessWidget {
  const LangSwitch({super.key});

  @override
  Widget build(BuildContext context) {
    final scope = AppScope.of(context);
    final shell = scope.shell;
    return Semantics(
      label: scope.content.ui(shell.lang)['langLabel'],
      child: Container(
        padding: const EdgeInsets.all(4),
        decoration: BoxDecoration(
          color: KidColors.sky,
          borderRadius: BorderRadius.circular(KidRadius.pill),
          border: Border.all(color: KidColors.ink, width: 2),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Padding(padding: EdgeInsets.symmetric(horizontal: 4), child: Icon(Icons.language, size: 20)),
            for (final l in Lang.values)
              GestureDetector(
                onTap: () => shell.setLang(l),
                child: Container(
                  constraints: const BoxConstraints(minWidth: 40, minHeight: 40),
                  alignment: Alignment.center,
                  padding: const EdgeInsets.symmetric(horizontal: 8),
                  decoration: BoxDecoration(
                    color: l == shell.lang ? KidColors.ink : Colors.transparent,
                    borderRadius: BorderRadius.circular(KidRadius.pill),
                  ),
                  child: Text(
                    scope.content.langLabels[l] ?? l.name,
                    style: TextStyle(
                      fontSize: 15,
                      fontWeight: FontWeight.w700,
                      color: l == shell.lang ? Colors.white : KidColors.ink,
                    ),
                  ),
                ),
              ),
          ],
        ),
      ),
    );
  }
}

/// 위 막대의 언어 메뉴 — 지금 언어를 보여 주고, 누르면 네 언어가 펼쳐집니다.
class LangMenu extends StatelessWidget {
  const LangMenu({super.key});

  @override
  Widget build(BuildContext context) {
    final scope = AppScope.of(context);
    final shell = scope.shell;
    return PopupMenuButton<Lang>(
      tooltip: scope.content.ui(shell.lang)['langLabel'],
      initialValue: shell.lang,
      onSelected: shell.setLang,
      itemBuilder: (_) => [
        for (final l in Lang.values) PopupMenuItem(value: l, child: Text(scope.content.langLabels[l] ?? l.name)),
      ],
      child: Container(
        margin: const EdgeInsets.only(right: 12),
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
        decoration: BoxDecoration(
          color: KidColors.sky,
          borderRadius: BorderRadius.circular(KidRadius.pill),
          border: Border.all(color: KidColors.ink, width: 2),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Icon(Icons.language, size: 18),
            const SizedBox(width: 4),
            Text(scope.content.langLabels[shell.lang] ?? '', style: const TextStyle(fontWeight: FontWeight.w700)),
            const Icon(Icons.arrow_drop_down, size: 20),
          ],
        ),
      ),
    );
  }
}
