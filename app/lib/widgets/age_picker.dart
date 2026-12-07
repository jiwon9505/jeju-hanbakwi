// 나이대 고르기(웹 AgePicker): 머리말의 작은 단추와, 처음 한 번 · 단추를 누르면 뜨는 창.
// 고른 값은 기기에만 저장합니다(controllers/age_controller.dart). 고르지 않아도 다른 화면은 그대로 쓸 수 있어요.
import 'package:flutter/material.dart';

import '../app_scope.dart';
import '../logic/mission_logic.dart';
import '../models/lang.dart';
import '../theme.dart';

/// 머리말(AppBar) 단추: 고른 나이 범위(예: 7~9세)를 보여 주고, 누르면 고르는 창을 열어요
class AgeButton extends StatelessWidget {
  const AgeButton({super.key, required this.lang});
  final Lang lang;

  @override
  Widget build(BuildContext context) {
    final age = AppScope.of(context).data.age;
    final a = ageText[lang]!;
    return ListenableBuilder(
      listenable: age,
      builder: (context, _) {
        final value = age.age;
        return Semantics(
          button: true,
          label: '${a['button']}: ${value == null ? '-' : '${a['label.$value']} ${a['range.$value']}'}',
          excludeSemantics: true,
          child: InkWell(
            onTap: age.open,
            borderRadius: BorderRadius.circular(KidRadius.pill),
            child: Container(
              margin: const EdgeInsets.only(right: 6),
              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
              decoration: BoxDecoration(
                color: KidColors.limeLight,
                borderRadius: BorderRadius.circular(KidRadius.pill),
                border: Border.all(color: KidColors.ink, width: 2),
              ),
              child: Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  const Icon(Icons.child_care, size: 18),
                  if (value != null) ...[
                    const SizedBox(width: 4),
                    Text(a['range.$value']!, style: const TextStyle(fontWeight: FontWeight.w700)),
                  ],
                ],
              ),
            ),
          ),
        );
      },
    );
  }
}

/// 나이대 고르는 창. 화면 위에 덮어 그립니다(ExplorerShell 이 asking 일 때만)
class AgeSheet extends StatelessWidget {
  const AgeSheet({super.key, required this.lang});
  final Lang lang;

  @override
  Widget build(BuildContext context) {
    final age = AppScope.of(context).data.age;
    final a = ageText[lang]!;
    return Stack(
      children: [
        // 바깥을 누르면 '나중에'와 같이 닫혀요
        Positioned.fill(child: GestureDetector(onTap: age.close, child: Container(color: Colors.black.withValues(alpha: 0.4)))),
        Align(
          alignment: Alignment.bottomCenter,
          child: SafeArea(
            child: Container(
              constraints: const BoxConstraints(maxWidth: 420),
              margin: const EdgeInsets.all(8),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(KidRadius.card),
                border: Border.all(color: KidColors.ink, width: kidBorder),
                boxShadow: kidPop,
              ),
              child: Material(
                type: MaterialType.transparency,
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                      decoration: const BoxDecoration(
                        color: KidColors.limeLight,
                        borderRadius: BorderRadius.vertical(top: Radius.circular(KidRadius.card - 2)),
                        border: Border(bottom: BorderSide(color: KidColors.ink, width: kidBorder)),
                      ),
                      child: Semantics(
                        header: true,
                        child: Text(a['dialogTitle']!, style: KidType.of(context).display.copyWith(fontSize: 22)),
                      ),
                    ),
                    Padding(
                      padding: const EdgeInsets.all(16),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.stretch,
                        children: [
                          Text(a['dialogLead']!, style: const TextStyle(fontSize: 16)),
                          for (final k in ageGroups) ...[
                            const SizedBox(height: 10),
                            _AgeChoice(label: a['label.$k']!, range: a['range.$k']!, on: age.age == k, onTap: () => age.choose(k)),
                          ],
                          const SizedBox(height: 10),
                          Text(a['note']!, style: TextStyle(fontSize: 14, color: KidColors.muted)),
                          Align(
                            alignment: Alignment.centerRight,
                            child: TextButton(onPressed: age.close, child: Text(a['later']!, style: const TextStyle(fontSize: 15))),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ),
      ],
    );
  }
}

class _AgeChoice extends StatelessWidget {
  const _AgeChoice({required this.label, required this.range, required this.on, required this.onTap});
  final String label;
  final String range;
  final bool on;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final fg = on ? Colors.white : KidColors.ink;
    return Semantics(
      button: true,
      selected: on,
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(KidRadius.box),
        child: Ink(
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
          decoration: BoxDecoration(
            color: on ? KidColors.orange : Colors.white,
            borderRadius: BorderRadius.circular(KidRadius.box),
            border: Border.all(color: KidColors.ink, width: kidBorder),
            boxShadow: on ? kidPop : null,
          ),
          child: Row(
            children: [
              Expanded(child: Text(label, style: KidType.of(context).display.copyWith(fontSize: 19, color: fg))),
              Text(range, style: TextStyle(fontSize: 16, color: fg)),
            ],
          ),
        ),
      ),
    );
  }
}
