// 출항 화면 전환(웹 SailTransition): 시작 화면과 같은 바다 풍경(하늘 · 해 · 구름 · 물결) 위로 갈매기가 날고
// 돌고래가 뛰어오르는 사이, 바당이 배가 왼쪽에서 오른쪽으로 천천히 건너가요. 2.6초 뒤 onDone 을 부릅니다.
// 움직임을 끈 기기는 이 위젯을 쓰지 않고 바로 넘어가요(intro_screen.dart).
import 'dart:math' as math;

import 'package:flutter/material.dart';

import '../theme.dart';
import 'kid_ui.dart';

/// 웹 INTRO_LEAVE_MS 와 같은 길이
const sailDuration = Duration(milliseconds: 2600);

class SailTransition extends StatefulWidget {
  const SailTransition({super.key, required this.text, required this.onDone});

  final String text;
  final VoidCallback onDone;

  @override
  State<SailTransition> createState() => _SailTransitionState();
}

class _SailTransitionState extends State<SailTransition> with SingleTickerProviderStateMixin {
  late final AnimationController _c = AnimationController(vsync: this, duration: sailDuration)
    ..addStatusListener((s) {
      if (s == AnimationStatus.completed) widget.onDone();
    })
    ..forward();

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  /// 전체 2.6초 중 [startMs, startMs+lenMs] 구간의 0~1 진행(구간 밖은 0 · 1로 자름)
  static double _span(double ms, double startMs, double lenMs) => ((ms - startMs) / lenMs).clamp(0.0, 1.0);

  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(
      animation: _c,
      builder: (context, _) {
        final ms = _c.value * sailDuration.inMilliseconds;
        return LayoutBuilder(builder: (context, box) {
          final w = box.maxWidth;
          final h = box.maxHeight;
          final seaTop = h * 0.48;
          final boatW = (w * 0.34).clamp(240.0, 440.0);
          final boatP = Curves.easeInOut.transform(_span(ms, 300, 2000));
          final bob = math.sin(ms / 1000 * 2 * math.pi * 2);
          final flap = math.sin(ms / 1000 * 2 * math.pi * 3);
          return Opacity(
            opacity: _span(ms, 0, 350),
            child: ColoredBox(
              color: KidColors.seaLight,
              child: Stack(clipBehavior: Clip.hardEdge, children: [
                Positioned.fill(child: CustomPaint(painter: _SkyPainter())),
                // 하늘을 나는 갈매기: (높이 비율, 시작 ms, 걸리는 ms, 크기)
                for (final g in const [(0.14, 200.0, 2400.0, 96.0), (0.26, 700.0, 2200.0, 70.0), (0.08, 1100.0, 2300.0, 84.0)])
                  Positioned(
                    left: -w * 0.12 + (w * 1.2) * _span(ms, g.$2, g.$3),
                    top: h * g.$1,
                    child: CustomPaint(size: Size(g.$4, g.$4 * 0.5), painter: _GullPainter(flap: flap)),
                  ),
                // 바다: 뒤 물결 → 돌고래 → 배 → 앞 물결
                Positioned(left: 0, right: 0, top: seaTop, bottom: 0, child: ColoredBox(color: KidColors.mint)),
                Positioned(
                  left: 0,
                  right: 0,
                  top: seaTop - h * 0.03,
                  height: h * 0.14,
                  child: CustomPaint(painter: _WavePainter(color: KidColors.mint, phase: ms / 2400)),
                ),
                _dolphin(h: h, seaTop: seaTop, x: 0.22 * w, size: math.min(160.0, math.max(90.0, w * 0.11)), p: _span(ms, 600, 1000)),
                _dolphin(h: h, seaTop: seaTop, x: 0.58 * w, size: math.min(120.0, math.max(70.0, w * 0.08)), p: _span(ms, 1300, 1000)),
                Positioned(
                  left: -w * 0.45 + w * 1.5 * boatP,
                  top: seaTop - h * 0.08 + bob * 4,
                  child: Transform.rotate(angle: bob * 0.04, child: KidArt('intro_boat_bare', width: boatW)),
                ),
                Positioned(
                  left: 0,
                  right: 0,
                  bottom: 0,
                  height: (h - seaTop) * 0.34,
                  child: CustomPaint(painter: _WavePainter(color: KidColors.blue, phase: ms / 1600)),
                ),
                Positioned(
                  left: 0,
                  right: 0,
                  bottom: h * 0.05,
                  child: Opacity(
                    opacity: _span(ms, 400, 500),
                    child: Text(
                      widget.text,
                      textAlign: TextAlign.center,
                      style: const TextStyle(fontSize: 18, color: Colors.white, decoration: TextDecoration.none, fontWeight: FontWeight.w500),
                    ),
                  ),
                ),
              ]),
            ),
          );
        });
      },
    );
  }

  /// 물 위로 포물선을 그리며 뛰어올랐다 들어가는 돌고래(p: 0~1)
  Widget _dolphin({required double h, required double seaTop, required double x, required double size, required double p}) {
    if (p <= 0 || p >= 1) return const SizedBox.shrink();
    final arc = 1 - math.pow(2 * p - 1, 2); // 0 → 1 → 0
    return Positioned(
      left: x + p * size * 1.2,
      top: seaTop + h * 0.04 + size * (0.6 - 1.5 * arc),
      child: Transform.rotate(
        angle: (p - 0.5) * math.pi * 0.6,
        child: CustomPaint(size: Size(size, size * 0.55), painter: _DolphinPainter()),
      ),
    );
  }
}

Paint _ink() => Paint()
  ..color = KidColors.ink
  ..style = PaintingStyle.stroke
  ..strokeWidth = 3
  ..strokeJoin = StrokeJoin.round
  ..strokeCap = StrokeCap.round;

/// 해 · 구름 (시작 화면 하늘과 같은 모양, 꾸밈)
class _SkyPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final s = size.width / 1200;
    final r = 44 * s.clamp(0.6, 1.2);
    final sun = Offset(110 * s + 40, 96 * s + 40);
    for (var a = 0; a < 8; a++) {
      final dir = Offset(math.cos(a * math.pi / 4), math.sin(a * math.pi / 4));
      canvas.drawLine(sun + dir * (r + 12), sun + dir * (r + 28), _ink());
    }
    canvas
      ..drawCircle(sun, r, Paint()..color = KidColors.yellow)
      ..drawCircle(sun, r, _ink());
    for (final c in const [(330.0, 70.0, 1.0), (980.0, 150.0, 0.8), (720.0, 60.0, 0.6)]) {
      final o = Offset(c.$1 * s, c.$2 * s + 30);
      final cw = 110 * c.$3 * s.clamp(0.7, 1.3);
      final rect = RRect.fromRectAndRadius(Rect.fromCenter(center: o, width: cw, height: cw * 0.42), Radius.circular(cw * 0.21));
      canvas
        ..drawRRect(rect, Paint()..color = Colors.white)
        ..drawRRect(rect, _ink())
        ..drawCircle(o + Offset(-cw * 0.12, -cw * 0.14), cw * 0.17, Paint()..color = Colors.white)
        ..drawCircle(o + Offset(cw * 0.1, -cw * 0.17), cw * 0.2, Paint()..color = Colors.white);
    }
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

class _GullPainter extends CustomPainter {
  _GullPainter({required this.flap});
  final double flap; // -1 ~ 1

  @override
  void paint(Canvas canvas, Size size) {
    final midY = size.height * 0.6;
    final lift = size.height * 0.5 * (0.4 + 0.6 * (flap + 1) / 2);
    final p = Path()
      ..moveTo(0, midY)
      ..quadraticBezierTo(size.width * 0.25, midY - lift, size.width / 2, midY)
      ..quadraticBezierTo(size.width * 0.75, midY - lift, size.width, midY);
    canvas.drawPath(p, _ink()..strokeWidth = 4);
  }

  @override
  bool shouldRepaint(covariant _GullPainter old) => old.flap != flap;
}

/// 옆으로 흐르는 물결: 윗선을 그리고 그 아래를 화면 끝까지 채웁니다(옆 · 아래에는 선을 긋지 않아요).
class _WavePainter extends CustomPainter {
  _WavePainter({required this.color, required this.phase});
  final Color color;
  final double phase; // 흐른 물결 수(소수)

  @override
  void paint(Canvas canvas, Size size) {
    final len = size.width / 4;
    final top = size.height * 0.3;
    final amp = size.height * 0.2;
    final off = -(phase % 1) * len * 2;
    final line = Path()..moveTo(off, top);
    for (var x = off; x < size.width + len * 2; x += len * 2) {
      line
        ..quadraticBezierTo(x + len * 0.5, top - amp * 2, x + len, top)
        ..quadraticBezierTo(x + len * 1.5, top + amp * 2, x + len * 2, top);
    }
    final fill = Path.from(line)
      ..lineTo(size.width + len * 2, size.height + 2)
      ..lineTo(off, size.height + 2)
      ..close();
    canvas
      ..drawPath(fill, Paint()..color = color)
      ..drawPath(line, _ink());
  }

  @override
  bool shouldRepaint(covariant _WavePainter old) => old.phase != phase || old.color != color;
}

class _DolphinPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final sx = size.width / 150;
    final sy = size.height / 80;
    // 웹 Dolphin 그림(viewBox -8 0 150 80)과 같은 점
    Offset o(double x, double y) => Offset((x + 8) * sx, y * sy);
    final body = Path()
      ..moveTo(o(10, 58).dx, o(10, 58).dy)
      ..quadraticBezierTo(o(30, 14).dx, o(30, 14).dy, o(78, 18).dx, o(78, 18).dy)
      ..quadraticBezierTo(o(96, 20).dx, o(96, 20).dy, o(104, 28).dx, o(104, 28).dy)
      ..lineTo(o(134, 30).dx, o(134, 30).dy)
      ..quadraticBezierTo(o(122, 40).dx, o(122, 40).dy, o(106, 40).dx, o(106, 40).dy)
      ..quadraticBezierTo(o(92, 66).dx, o(92, 66).dy, o(52, 66).dx, o(52, 66).dy)
      ..quadraticBezierTo(o(26, 66).dx, o(26, 66).dy, o(10, 58).dx, o(10, 58).dy)
      ..close();
    final tail = Path()
      ..moveTo(o(12, 56).dx, o(12, 56).dy)
      ..quadraticBezierTo(o(-2, 52).dx, o(-2, 52).dy, o(-6, 38).dx, o(-6, 38).dy)
      ..quadraticBezierTo(o(8, 42).dx, o(8, 42).dy, o(18, 52).dx, o(18, 52).dy)
      ..close();
    final fin = Path()
      ..moveTo(o(56, 22).dx, o(56, 22).dy)
      ..quadraticBezierTo(o(60, 2).dx, o(60, 2).dy, o(78, 16).dx, o(78, 16).dy)
      ..close();
    final blue = Paint()..color = KidColors.blue;
    for (final p in [tail, body, fin]) {
      canvas
        ..drawPath(p, blue)
        ..drawPath(p, _ink());
    }
    final belly = Path()
      ..moveTo(o(32, 61).dx, o(32, 61).dy)
      ..quadraticBezierTo(o(62, 67).dx, o(62, 67).dy, o(98, 42).dx, o(98, 42).dy)
      ..quadraticBezierTo(o(72, 56).dx, o(72, 56).dy, o(32, 61).dx, o(32, 61).dy);
    canvas
      ..drawPath(belly, Paint()..color = Colors.white)
      ..drawCircle(o(100, 30), 3.5 * sx.clamp(0.6, 1.2), Paint()..color = KidColors.ink);
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}
