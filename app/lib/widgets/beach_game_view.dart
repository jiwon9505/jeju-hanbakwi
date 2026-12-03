// 바닷가 쓰레기 줍기 게임(웹 BeachCleanupGame). 쓰레기만 눌러 줍고, 바다 친구(꽃게 · 구쟁기 · 불가사리)는 그대로 두어요.
// 규칙은 logic/beach_game.dart, 상태는 controllers/beach_game_controller.dart, 그림은 웹에서 옮겨 온 beach_*.svg.
import 'dart:math' as math;

import 'package:flutter/material.dart';

import '../app_scope.dart';
import '../controllers/beach_game_controller.dart';
import '../logic/beach_game.dart';
import '../models/explorer_content.dart';
import '../models/lang.dart';
import '../theme.dart';
import 'kid_ui.dart';

class BeachGameView extends StatefulWidget {
  const BeachGameView({super.key, required this.lang});
  final Lang lang;

  @override
  State<BeachGameView> createState() => _BeachGameViewState();
}

class _BeachGameViewState extends State<BeachGameView> {
  final _game = BeachGameController();

  @override
  void dispose() {
    _game.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final c = AppScope.of(context).content;
    final t = c.ui(widget.lang);
    return ListenableBuilder(
      listenable: _game,
      builder: (context, _) {
        final round = _game.round;
        final message = _game.done
            ? ''
            : switch (round.last) {
                LastTap.friend => t['gameFriend'],
                LastTap.trash => t['gameNice'],
                _ => t['gameHint'],
              };
        return Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            SectionHead(label: t['sec4Label'], title: t['gameTitle'], desc: t['gameDesc'], emoji: '🧹'),
            const SizedBox(height: 14),
            Wrap(
              spacing: 12,
              runSpacing: 8,
              crossAxisAlignment: WrapCrossAlignment.center,
              children: [
                KidBox(
                  radius: KidRadius.pill,
                  pop: true,
                  padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
                  child: Text.rich(TextSpan(style: const TextStyle(fontSize: 17), children: [
                    TextSpan(text: '🗑️ ${t['gameCount']} '),
                    TextSpan(text: '${round.picked.length}', style: KidType.of(context).display.copyWith(fontSize: 22)),
                    TextSpan(text: ' / ${_game.total}'),
                  ])),
                ),
                Semantics(
                  liveRegion: true,
                  child: Text(message,
                      style: TextStyle(fontSize: 17, color: round.last == LastTap.friend ? KidColors.red : KidColors.ink)),
                ),
              ],
            ),
            const SizedBox(height: 12),
            // 모래밭: 휴대폰은 세로로 길게
            AspectRatio(
              aspectRatio: 3 / 4,
              child: Container(
                clipBehavior: Clip.antiAlias,
                decoration: BoxDecoration(
                  borderRadius: BorderRadius.circular(KidRadius.card),
                  border: Border.all(color: KidColors.ink, width: kidBorder),
                  boxShadow: kidPop,
                ),
                child: LayoutBuilder(builder: (context, box) {
                  final itemSize = math.min(84.0, math.max(48.0, box.maxWidth * 0.17));
                  return Stack(
                    children: [
                      const Positioned.fill(child: CustomPaint(painter: _BeachPainter())),
                      for (final it in round.items) _item(it, box, itemSize, t),
                      // 주운 쓰레기: 반짝이 + 꽃게가 봉투로 나르기(움직임 줄이기 설정이면 효과 없이 사라져요)
                      if (!MediaQuery.of(context).disableAnimations)
                        for (final it in round.items)
                          if (round.picked.contains(it.id)) _PickEffect(key: ValueKey('pick-${it.id}'), item: it, box: box),
                      _TrashBag(count: round.picked.length, box: box),
                      if (_game.done) Positioned.fill(child: _doneLayer(t)),
                    ],
                  );
                }),
              ),
            ),
            const SizedBox(height: 10),
            Text(t['gameTip'], style: TextStyle(fontSize: 14, color: KidColors.muted, height: 1.45)),
          ],
        );
      },
    );
  }

  Widget _item(BeachItem it, BoxConstraints box, double size, UiText t) {
    final picked = _game.round.picked.contains(it.id);
    final trash = isTrash(it.kind);
    final name = AppScope.of(context).content.beachItemText[it.kind]?.of(widget.lang) ?? it.kind;
    final nopeN = _game.nope?.id == it.id ? _game.nope!.n : 0;
    final art = Transform.rotate(angle: it.tilt * math.pi / 180, child: KidArt('beach_${it.kind}', width: size, height: size));
    return Positioned(
      left: box.maxWidth * it.x / 100 - size / 2,
      top: box.maxHeight * it.y / 100 - size / 2,
      width: size,
      height: size,
      // 주운 쓰레기는 그 자리에서 사라지고, 꽃게가 머리에 이고 봉투로 날라요(_PickEffect)
      child: picked
          ? const SizedBox.shrink()
          : Semantics(
              button: true,
              label: trash ? '$name — ${t['gamePickLabel']}' : '$name — ${t['gameFriendLabel']}',
              child: GestureDetector(
                onTap: _game.done ? null : () => _game.press(it.id),
                // 바다 친구를 건드리면 '도리도리'
                child: TweenAnimationBuilder<double>(
                  key: ValueKey('nope-$nopeN'),
                  tween: Tween(begin: nopeN > 0 ? 1 : 0, end: 0),
                  duration: const Duration(milliseconds: 500),
                  builder: (context, v, child) => Transform.translate(offset: Offset(math.sin(v * math.pi * 6) * 8 * v, 0), child: child),
                  child: art,
                ),
              ),
            ),
    );
  }

  Widget _doneLayer(UiText t) {
    final stars = _game.stars;
    return Container(
      color: Colors.white.withValues(alpha: 0.75),
      padding: const EdgeInsets.all(16),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          const Text('✨🌊✨', style: TextStyle(fontSize: 44)),
          const SizedBox(height: 8),
          Text(t['gameDone'], textAlign: TextAlign.center, style: KidType.of(context).display.copyWith(fontSize: 28)),
          const SizedBox(height: 8),
          Semantics(
            label: '$stars / 3',
            child: Row(mainAxisSize: MainAxisSize.min, children: [
              for (var i = 0; i < 3; i++) Opacity(opacity: i < stars ? 1 : 0.25, child: const Text('⭐', style: TextStyle(fontSize: 30))),
            ]),
          ),
          const SizedBox(height: 6),
          Text('${t['gameMistakes']} ${_game.round.mistakes}', style: const TextStyle(fontSize: 17)),
          const SizedBox(height: 12),
          KidButton(label: t['gameAgain'], icon: Icons.replay, onPressed: _game.again),
        ],
      ),
    );
  }
}

/// 주운 자리의 반짝이 6개 + 쓰레기를 머리에 인 꽃게가 봉투까지 옆걸음(웹 beach-burst · beach-carry)
class _PickEffect extends StatelessWidget {
  const _PickEffect({super.key, required this.item, required this.box});
  final BeachItem item;
  final BoxConstraints box;

  static const _burst = [0, 60, 120, 180, 240, 300]; // 반짝이가 퍼지는 방향(도)

  @override
  Widget build(BuildContext context) {
    final w = box.maxWidth, h = box.maxHeight;
    final trashSize = (w * 0.065).clamp(30.0, 48.0);
    final crabSize = (w * 0.09).clamp(40.0, 64.0);
    return Positioned.fill(
      child: IgnorePointer(
        child: TweenAnimationBuilder<double>(
          tween: Tween(begin: 0, end: pickEffectMs.toDouble()),
          duration: const Duration(milliseconds: pickEffectMs),
          builder: (context, ms, _) {
            final c = carryAt(ms, item.x, item.y);
            final b = (ms / 700).clamp(0.0, 1.0); // 반짝이는 0.7초
            return Stack(
              clipBehavior: Clip.none,
              children: [
                if (b < 1)
                  for (final a in _burst)
                    Positioned(
                      left: w * item.x / 100 + math.sin(a * math.pi / 180) * 46 * b - 11,
                      top: h * item.y / 100 - math.cos(a * math.pi / 180) * 46 * b - 11,
                      child: Opacity(
                        opacity: 1 - b,
                        child: Transform.scale(scale: 0.6 + 0.6 * b, child: const Text('✨', style: TextStyle(fontSize: 18))),
                      ),
                    ),
                Positioned(
                  left: w * c.x / 100 - crabSize / 2,
                  top: h * c.y / 100 - (trashSize + crabSize - 8) / 2,
                  child: Opacity(
                    opacity: c.opacity,
                    child: Transform.scale(
                      scale: c.scale,
                      child: Column(mainAxisSize: MainAxisSize.min, children: [
                        KidArt('beach_${item.kind}', width: trashSize, height: trashSize),
                        Transform.translate(offset: const Offset(0, -8), child: KidArt('crab', width: crabSize, height: crabSize)),
                      ]),
                    ),
                  ),
                ),
              ],
            );
          },
        ),
      ),
    );
  }
}

/// 모래밭 오른쪽 아래의 줍깅 봉투(웹 TrashBag). 쓰레기가 들어갈 때마다(count 가 바뀜) 통 튀어요
class _TrashBag extends StatelessWidget {
  const _TrashBag({required this.count, required this.box});
  final int count;
  final BoxConstraints box;

  @override
  Widget build(BuildContext context) {
    final size = (box.maxWidth * 0.13).clamp(56.0, 92.0);
    final still = count == 0 || MediaQuery.of(context).disableAnimations;
    return Positioned(
      right: box.maxWidth * 0.03,
      bottom: box.maxHeight * 0.03,
      width: size,
      height: size,
      child: IgnorePointer(
        child: TweenAnimationBuilder<double>(
          key: ValueKey('bag-$count'),
          tween: Tween(begin: still ? pickEffectMs.toDouble() : 0, end: pickEffectMs.toDouble()),
          duration: const Duration(milliseconds: pickEffectMs),
          builder: (context, ms, child) {
            final (sx, sy) = bagSquashAt(ms);
            return Transform(alignment: Alignment.bottomCenter, transform: Matrix4.diagonal3Values(sx, sy, 1), child: child);
          },
          child: const CustomPaint(painter: _BagPainter()),
        ),
      ),
    );
  }
}

/// 민트색 줍깅 봉투(웹 TrashBag 의 SVG 를 100 × 100 기준으로 그대로)
class _BagPainter extends CustomPainter {
  const _BagPainter();

  @override
  void paint(Canvas canvas, Size size) {
    canvas.scale(size.width / 100, size.height / 100);
    final line = Paint()
      ..color = KidColors.ink
      ..style = PaintingStyle.stroke
      ..strokeWidth = 5
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;
    final body = Path()
      ..moveTo(22, 38)
      ..quadraticBezierTo(16, 92, 50, 94)
      ..quadraticBezierTo(84, 92, 78, 38)
      ..close();
    canvas.drawPath(body, Paint()..color = KidColors.mint);
    canvas.drawPath(body, line);
    canvas.drawPath(Path()..moveTo(22, 38)..quadraticBezierTo(50, 30, 78, 38), line);
    canvas.drawPath(
        Path()
          ..moveTo(40, 34)
          ..quadraticBezierTo(36, 14, 50, 20)
          ..quadraticBezierTo(64, 14, 60, 34),
        line);
    final faint = Paint()
      ..color = KidColors.ink.withValues(alpha: 0.5)
      ..strokeWidth = 4
      ..strokeCap = StrokeCap.round;
    canvas.drawLine(const Offset(38, 60), const Offset(62, 60), faint);
    canvas.drawLine(const Offset(40, 72), const Offset(60, 72), faint);
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

/// 바다 · 물거품 · 모래밭(웹 게임의 바탕 그림, 400 × 300 기준을 늘려 그립니다)
class _BeachPainter extends CustomPainter {
  const _BeachPainter();

  @override
  void paint(Canvas canvas, Size size) {
    final sx = size.width / 400, sy = size.height / 300;
    canvas.drawRect(Offset.zero & size, Paint()..color = KidColors.sand);
    final sea = Path()
      ..moveTo(0, 0)
      ..lineTo(size.width, 0)
      ..lineTo(size.width, 78 * sy);
    for (var x = 400.0; x > 0; x -= 100) {
      sea.quadraticBezierTo((x - 50) * sx, 96 * sy, (x - 100) * sx, 80 * sy);
    }
    sea.close();
    canvas.drawPath(sea, Paint()..color = KidColors.blue);
    final foam = Path()..moveTo(0, 84 * sy);
    for (var x = 0.0; x < 400; x += 100) {
      foam.quadraticBezierTo((x + 50) * sx, 70 * sy, (x + 100) * sx, 80 * sy);
    }
    canvas.drawPath(
      foam,
      Paint()
        ..color = Colors.white
        ..style = PaintingStyle.stroke
        ..strokeWidth = 5
        ..strokeCap = StrokeCap.round,
    );
    final pebble = Paint()..color = const Color(0xFFCFAE74);
    for (final (x, y) in const [(40.0, 150.0), (120.0, 230.0), (210.0, 170.0), (300.0, 250.0), (360.0, 140.0), (80.0, 270.0)]) {
      canvas.drawOval(Rect.fromCenter(center: Offset(x * sx, y * sy), width: 12 * sx, height: 6 * sy), pebble);
    }
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}
