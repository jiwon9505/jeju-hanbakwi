// 제주를 타원으로 단순하게 그린 지도(웹 JejuMap). 고른 권역만 색을 칠하고 명소 번호 점을 찍습니다.
// 좌표는 웹과 같은 330 × 170 그림 기준입니다.
import 'package:flutter/material.dart';

import '../models/explorer_content.dart';
import '../theme.dart';
import 'kid_ui.dart';

class JejuMap extends StatelessWidget {
  const JejuMap({super.key, required this.region, required this.spots, required this.selected, required this.label});

  final Region region;
  final List<CoastPlace> spots;
  final int selected;
  final String label;

  @override
  Widget build(BuildContext context) {
    return Semantics(
      label: label,
      image: true,
      child: AspectRatio(
        aspectRatio: 330 / 170,
        child: LayoutBuilder(builder: (context, box) {
          final sx = box.maxWidth / 330;
          final sy = box.maxHeight / 170;
          return Stack(
            clipBehavior: Clip.none,
            children: [
              Positioned.fill(child: CustomPaint(painter: _IslandPainter(region))),
              for (var i = 0; i < spots.length; i++)
                _dot(i, spots[i].x * sx, spots[i].y * sy, i == selected),
            ],
          );
        }),
      ),
    );
  }

  Widget _dot(int i, double x, double y, bool on) {
    final size = on ? 34.0 : 24.0;
    return Positioned(
      left: x - size / 2,
      top: y - size / 2,
      width: size,
      height: size,
      child: ExcludeSemantics(
        child: Container(
          alignment: Alignment.center,
          decoration: BoxDecoration(
            shape: BoxShape.circle,
            color: on ? KidColors.orange : KidColors.ink,
            border: Border.all(color: Colors.white, width: 2.5),
          ),
          child: Text('${i + 1}', style: const TextStyle(color: Colors.white, fontSize: 13, fontWeight: FontWeight.w700)),
        ),
      ),
    );
  }
}

class _IslandPainter extends CustomPainter {
  _IslandPainter(this.region);
  final Region region;

  Color _fill(Region r) => r == region ? regionColor(r) : KidColors.gray;

  @override
  void paint(Canvas canvas, Size size) {
    canvas.scale(size.width / 330, size.height / 170);
    final island = Rect.fromCenter(center: const Offset(165, 85), width: 300, height: 140);
    final stroke = Paint()
      ..color = KidColors.ink
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2;

    // 섬 가운데(165,85)에서 네 모서리로 나눈 삼각형 = 네 권역
    const corners = {
      Region.north: [Offset(0, 0), Offset(330, 0)],
      Region.east: [Offset(330, 0), Offset(330, 170)],
      Region.south: [Offset(330, 170), Offset(0, 170)],
      Region.west: [Offset(0, 170), Offset(0, 0)],
    };
    canvas.save();
    canvas.clipPath(Path()..addOval(island));
    for (final e in corners.entries) {
      final p = Path()
        ..moveTo(e.value[0].dx, e.value[0].dy)
        ..lineTo(e.value[1].dx, e.value[1].dy)
        ..lineTo(165, 85)
        ..close();
      canvas.drawPath(p, Paint()..color = _fill(e.key));
    }
    canvas.restore();
    canvas.drawOval(island, stroke);

    // 우도(동) · 마라도(서 · 남쪽 끝)
    final udo = Rect.fromCenter(center: const Offset(324, 40), width: 18, height: 12);
    final mara = Rect.fromCenter(center: const Offset(66, 164), width: 12, height: 8);
    canvas
      ..drawOval(udo, Paint()..color = _fill(Region.east))
      ..drawOval(udo, stroke..strokeWidth = 1.6)
      ..drawOval(mara, Paint()..color = _fill(Region.west))
      ..drawOval(mara, stroke);
    // 한라산
    canvas.drawPath(
      Path()
        ..moveTo(150, 85)
        ..lineTo(165, 66)
        ..lineTo(180, 85)
        ..close(),
      Paint()..color = KidColors.ink.withValues(alpha: 0.25),
    );
  }

  @override
  bool shouldRepaint(_IslandPainter old) => old.region != region;
}
