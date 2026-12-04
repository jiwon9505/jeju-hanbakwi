// 구름 모양 말풍선(웹 Manners.tsx 의 CloudShape). 뭉게뭉게 흰 구름 + 굵은 검은 테두리 + 그림자.
// 글 상자 크기에 맞춰 늘어나도 테두리 두께는 그대로 두려고(웹 non-scaling-stroke), SVG 대신 직접 그립니다.
import 'package:flutter/material.dart';

import '../theme.dart';

class CloudBubble extends StatelessWidget {
  const CloudBubble({super.key, required this.child});
  final Widget child;

  @override
  Widget build(BuildContext context) {
    return Stack(
      // 글 상자가 구름보다 좁을 때도 구름 한가운데에 오게
      alignment: Alignment.center,
      clipBehavior: Clip.none,
      children: [
        Positioned.fill(child: CustomPaint(painter: _CloudPainter())),
        // 꼬리: 이모 쪽(왼쪽 아래)으로 작은 구름 방울 둘
        Positioned(left: -16, bottom: 8, child: _dot(16)),
        Positioned(left: -28, bottom: -8, child: _dot(10)),
        Padding(padding: const EdgeInsets.symmetric(horizontal: 34, vertical: 30), child: child),
      ],
    );
  }

  Widget _dot(double size) => Container(
        width: size,
        height: size,
        decoration: BoxDecoration(
          color: Colors.white,
          shape: BoxShape.circle,
          border: Border.all(color: KidColors.ink, width: 2.5),
        ),
      );
}

class _CloudPainter extends CustomPainter {
  // 웹과 같은 200 × 120 구름 길(Q 곡선). 앞의 두 수는 조절점, 뒤의 두 수는 닿는 점입니다.
  static const _curves = [
    [8, 100, 12, 80], [0, 62, 18, 50], [12, 28, 38, 26], [48, 6, 72, 14], [88, 0, 108, 12],
    [128, 0, 146, 16], [170, 12, 174, 36], [194, 44, 188, 64], [200, 86, 178, 96], [174, 114, 150, 108],
    [132, 120, 110, 110], [92, 120, 72, 110], [52, 118, 40, 106], [28, 110, 30, 100],
  ];

  Path _path(Size size, Offset shift) {
    final sx = size.width / 200, sy = size.height / 120;
    final p = Path()..moveTo(30 * sx + shift.dx, 100 * sy + shift.dy);
    for (final c in _curves) {
      p.quadraticBezierTo(c[0] * sx + shift.dx, c[1] * sy + shift.dy, c[2] * sx + shift.dx, c[3] * sy + shift.dy);
    }
    return p..close();
  }

  @override
  void paint(Canvas canvas, Size size) {
    canvas.drawPath(_path(size, const Offset(3, 3)), Paint()..color = KidColors.ink); // 그림자
    final cloud = _path(size, Offset.zero);
    canvas.drawPath(cloud, Paint()..color = Colors.white);
    canvas.drawPath(
      cloud,
      Paint()
        ..color = KidColors.ink
        ..style = PaintingStyle.stroke
        ..strokeWidth = 3
        ..strokeJoin = StrokeJoin.round,
    );
  }

  @override
  bool shouldRepaint(_CloudPainter old) => false;
}
