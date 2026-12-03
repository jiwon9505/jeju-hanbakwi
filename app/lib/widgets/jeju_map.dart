// 제주 지도(웹 JejuMap) — AI 실사화 이미지(타원으로 자른 섬 사진) 위에 고른 권역만 밝게 두고 명소 번호 점을 찍습니다.
// 원색 일러스트와 부딪치지 않게 흰 바탕 · 얇은 테두리의 차분한 액자로 따로 감싸고, 'AI 생성 이미지'와 출처를 늘 붙여요.
// 좌표는 웹과 같은 330 × 170 그림 기준입니다.
import 'package:flutter/material.dart';

import '../models/explorer_content.dart';
import '../theme.dart';

/// 웹 public/real/jeju-map.jpg 를 내보내기 도구가 옮겨 둔 파일
const jejuMapAsset = 'assets/real_coast/jeju-map.jpg';

// 사진 비율(1.91:1)에 맞춘 타원 — 섬 모양이 거의 찌그러지지 않아요(웹과 같은 값)
const _island = Rect.fromLTWH(15, 6.6, 300, 156.8);

class JejuMap extends StatelessWidget {
  const JejuMap({
    super.key,
    required this.region,
    required this.spots,
    required this.selected,
    required this.label,
    required this.badge,
    required this.credit,
  });

  final Region region;
  final List<CoastPlace> spots;
  final int selected;
  final String label;

  /// 'AI 생성 이미지' 표시
  final String badge;

  /// 사진 아래 출처 한 줄
  final String credit;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(10),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: KidColors.ink.withValues(alpha: 0.2)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Semantics(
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
                    Positioned(
                      left: _island.left * sx,
                      top: _island.top * sy,
                      width: _island.width * sx,
                      height: _island.height * sy,
                      child: ClipOval(
                        // 파일이 빠졌어도 화면이 죽지 않게 옅은 바다색으로 채워요.
                        child: Image.asset(jejuMapAsset, fit: BoxFit.fill, errorBuilder: (_, _, _) => Container(color: KidColors.sky)),
                      ),
                    ),
                    Positioned.fill(child: CustomPaint(painter: _VeilPainter(region))),
                    Positioned(
                      left: 2,
                      top: 0,
                      child: Container(
                        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 2),
                        decoration: BoxDecoration(color: KidColors.ink.withValues(alpha: 0.8), borderRadius: BorderRadius.circular(99)),
                        child: Text(badge, style: const TextStyle(fontSize: 12, color: Colors.white)),
                      ),
                    ),
                    for (var i = 0; i < spots.length; i++) _dot(i, spots[i].x * sx, spots[i].y * sy, i == selected),
                  ],
                );
              }),
            ),
          ),
          const SizedBox(height: 6),
          Text(credit, style: TextStyle(fontSize: 12, height: 1.35, color: KidColors.muted)),
        ],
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

/// 고르지 않은 권역만 옅은 흰 막으로 덮어요(색을 입히면 사진이 탁해져서 고른 권역은 사진 그대로).
class _VeilPainter extends CustomPainter {
  _VeilPainter(this.region);
  final Region region;

  @override
  void paint(Canvas canvas, Size size) {
    canvas.scale(size.width / 330, size.height / 170);
    // 섬 가운데(165,85)에서 네 모서리로 나눈 삼각형 = 네 권역
    const corners = {
      Region.north: [Offset(0, 0), Offset(330, 0)],
      Region.east: [Offset(330, 0), Offset(330, 170)],
      Region.south: [Offset(330, 170), Offset(0, 170)],
      Region.west: [Offset(0, 170), Offset(0, 0)],
    };
    canvas.save();
    canvas.clipPath(Path()..addOval(_island));
    final veil = Paint()..color = Colors.white.withValues(alpha: 0.55);
    for (final e in corners.entries) {
      if (e.key == region) continue;
      canvas.drawPath(
        Path()
          ..moveTo(e.value[0].dx, e.value[0].dy)
          ..lineTo(e.value[1].dx, e.value[1].dy)
          ..lineTo(165, 85)
          ..close(),
        veil,
      );
    }
    canvas.restore();
    canvas.drawOval(
      _island,
      Paint()
        ..color = KidColors.ink.withValues(alpha: 0.25)
        ..style = PaintingStyle.stroke
        ..strokeWidth = 1,
    );
  }

  @override
  bool shouldRepaint(_VeilPainter old) => old.region != region;
}
