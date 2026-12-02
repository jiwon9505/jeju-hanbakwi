// 꼬마 탐험대 화면들이 함께 쓰는 작은 조각: 굵은 테두리 상자, 구역 제목, 상태 안내, 그림, 단추.
// 웹의 border-[2.5px] border-kid-ink + shadow-pop 모양을 한 곳에서 만듭니다.
import 'package:flutter/material.dart';
import 'package:flutter_svg/flutter_svg.dart';

import '../models/explorer_content.dart';
import '../theme.dart';

/// 권역 색: 북 민트 · 동 노랑 · 남 산호 · 서 라임 (웹과 같음)
Color regionColor(Region r) => switch (r) {
      Region.north => KidColors.mint,
      Region.east => KidColors.yellow,
      Region.south => KidColors.coral,
      Region.west => KidColors.lime,
    };

Color regionLight(Region r) => switch (r) {
      Region.north => KidColors.mintLight,
      Region.east => KidColors.yellowLight,
      Region.south => KidColors.coralLight,
      Region.west => KidColors.limeLight,
    };

/// 낱말 카드 색(coral · yellow · mint · lime)
Color toneColor(String tone) => switch (tone) {
      'coral' => KidColors.coral,
      'yellow' => KidColors.yellow,
      'mint' => KidColors.mint,
      _ => KidColors.lime,
    };

Color toneLight(String tone) => switch (tone) {
      'coral' => KidColors.coralLight,
      'yellow' => KidColors.yellowLight,
      'mint' => KidColors.mintLight,
      _ => KidColors.limeLight,
    };

/// 굵은 검은 테두리 상자. [pop] 이면 오른쪽 아래에 검은 그림자.
class KidBox extends StatelessWidget {
  const KidBox({
    super.key,
    required this.child,
    this.color = Colors.white,
    this.padding = const EdgeInsets.all(16),
    this.radius = KidRadius.card,
    this.pop = false,
    this.faint = false,
  });

  final Widget child;
  final Color color;
  final EdgeInsetsGeometry padding;
  final double radius;
  final bool pop;

  /// 비어 있거나 자료가 없는 칸(웹의 점선 테두리) — 테두리를 옅게
  final bool faint;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: padding,
      decoration: BoxDecoration(
        color: color,
        borderRadius: BorderRadius.circular(radius),
        border: Border.all(color: faint ? KidColors.ink.withValues(alpha: 0.35) : KidColors.ink, width: kidBorder),
        boxShadow: pop ? kidPop : null,
      ),
      child: child,
    );
  }
}

/// 구역 머리: "핵심 구성 1" · 큰 제목 · 설명
class SectionHead extends StatelessWidget {
  const SectionHead({super.key, required this.label, required this.title, this.desc, this.emoji});

  final String label;
  final String title;
  final String? desc;
  final String? emoji;

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(label, style: TextStyle(fontSize: 15, color: KidColors.muted)),
        const SizedBox(height: 4),
        Text(
          emoji == null ? title : '$emoji $title',
          style: const TextStyle(fontSize: 30, fontWeight: FontWeight.w700, height: 1.15),
        ),
        if (desc != null && desc!.isNotEmpty) ...[
          const SizedBox(height: 8),
          Text(desc!, style: TextStyle(fontSize: 17, height: 1.45, color: KidColors.ink.withValues(alpha: 0.8))),
        ],
      ],
    );
  }
}

/// 불러오는 중 · 오류 · 자료 없음 안내 칸. 오류일 때 [onRetry] 가 있으면 다시 불러오기 단추를 붙입니다.
class StatusPanel extends StatelessWidget {
  const StatusPanel({super.key, required this.emoji, required this.text, this.onRetry, this.busy = false});

  final String emoji;
  final String text;
  final VoidCallback? onRetry;
  final bool busy;

  @override
  Widget build(BuildContext context) {
    return KidBox(
      faint: true,
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 28),
      child: Column(
        children: [
          if (busy) const Padding(padding: EdgeInsets.only(bottom: 10), child: CircularProgressIndicator(color: KidColors.orange)),
          Text('$emoji $text', textAlign: TextAlign.center, style: const TextStyle(fontSize: 17)),
          if (onRetry != null) ...[
            const SizedBox(height: 12),
            KidButton(label: '↻', semanticLabel: '다시 불러오기', onPressed: onRetry!, color: Colors.white, small: true),
          ],
        ],
      ),
    );
  }
}

/// 웹에서 옮겨 온 그림(assets/explorer/art/이름.svg)
class KidArt extends StatelessWidget {
  const KidArt(this.name, {super.key, this.width, this.height, this.semanticLabel});

  final String name;
  final double? width;
  final double? height;
  final String? semanticLabel;

  @override
  Widget build(BuildContext context) => SvgPicture.asset(
        'assets/explorer/art/$name.svg',
        width: width,
        height: height,
        semanticsLabel: semanticLabel,
        excludeFromSemantics: semanticLabel == null,
      );
}

/// 굵은 테두리 단추(웹의 주황 버튼 + 그림자)
class KidButton extends StatelessWidget {
  const KidButton({
    super.key,
    required this.label,
    required this.onPressed,
    this.color = KidColors.orange,
    this.icon,
    this.small = false,
    this.semanticLabel,
  });

  final String label;
  final VoidCallback? onPressed;
  final Color color;
  final IconData? icon;
  final bool small;
  final String? semanticLabel;

  @override
  Widget build(BuildContext context) {
    final fg = color == KidColors.orange ? Colors.white : KidColors.ink;
    return Semantics(
      button: true,
      label: semanticLabel,
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          onTap: onPressed,
          borderRadius: BorderRadius.circular(KidRadius.box),
          child: Ink(
            padding: EdgeInsets.symmetric(horizontal: small ? 14 : 20, vertical: small ? 8 : 13),
            decoration: BoxDecoration(
              color: color,
              borderRadius: BorderRadius.circular(KidRadius.box),
              border: Border.all(color: KidColors.ink, width: kidBorder),
              boxShadow: onPressed == null ? null : kidPop,
            ),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                if (icon != null) ...[Icon(icon, size: 20, color: fg), const SizedBox(width: 6)],
                // 영어처럼 긴 글은 단추 안에서 줄을 바꿉니다(옆으로 넘치지 않게)
                Flexible(
                  child: Text(label,
                      textAlign: TextAlign.center,
                      style: TextStyle(fontSize: small ? 15 : 18, fontWeight: FontWeight.w700, color: fg)),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

/// 작은 알약 꼬리표
class KidPill extends StatelessWidget {
  const KidPill(this.text, {super.key, this.color = Colors.white, this.dark = false, this.fontSize = 14});

  final String text;
  final Color color;
  final bool dark;
  final double fontSize;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      decoration: BoxDecoration(
        color: dark ? KidColors.ink : color,
        borderRadius: BorderRadius.circular(KidRadius.pill),
        border: dark ? null : Border.all(color: KidColors.ink, width: 2),
      ),
      child: Text(text, style: TextStyle(fontSize: fontSize, color: dark ? Colors.white : KidColors.ink)),
    );
  }
}

/// 탭마다 같은 바깥 여백 + 스크롤
class TabPage extends StatelessWidget {
  const TabPage({super.key, required this.children, this.color = Colors.white});

  final List<Widget> children;
  final Color color;

  @override
  Widget build(BuildContext context) {
    return ColoredBox(
      color: color,
      child: ListView(
        padding: const EdgeInsets.fromLTRB(16, 20, 16, 32),
        children: [
          // 넓은 화면(태블릿 · 크롬)에서는 가운데로 모읍니다
          Center(
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 720),
              child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: children),
            ),
          ),
        ],
      ),
    );
  }
}
