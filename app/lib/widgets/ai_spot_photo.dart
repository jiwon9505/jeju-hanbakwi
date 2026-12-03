// 해안 명소의 AI 실사화 이미지(웹 AiSpotPhoto). 원색 일러스트(굵은 검은 테두리)와 부딪치지 않게
// 흰 바탕 · 얇은 테두리의 차분한 액자 카드로 따로 감싸고, 'AI 생성 이미지'와 출처를 늘 함께 적습니다.
// 실제 풍경과 다를 수 있는 근사 이미지라서 그 사실도 사진 바로 아래에 밝혀요.
import 'package:flutter/material.dart';

import '../logic/explorer_logic.dart';
import '../models/explorer_content.dart';
import '../theme.dart';

class AiSpotPhotoView extends StatelessWidget {
  const AiSpotPhotoView({super.key, required this.photo, required this.t});

  final AiPhoto photo;
  final UiText t;

  @override
  Widget build(BuildContext context) {
    final muted = TextStyle(fontSize: 13, height: 1.35, color: KidColors.muted);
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
          AspectRatio(
            aspectRatio: 16 / 9,
            child: ClipRRect(
              borderRadius: BorderRadius.circular(10),
              child: Stack(
                fit: StackFit.expand,
                children: [
                  // 파일이 빠졌어도 화면이 죽지 않게 안내 글로 바꿔 보여 줍니다.
                  Image.asset(photo.asset, fit: BoxFit.cover, errorBuilder: (_, _, _) => Center(child: Text('🌊 ${t['noPhoto']}'))),
                  Positioned(
                    left: 8,
                    top: 8,
                    child: Container(
                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 2),
                      decoration: BoxDecoration(color: KidColors.ink.withValues(alpha: 0.8), borderRadius: BorderRadius.circular(99)),
                      child: Text(t['aiPhotoBadge'], style: const TextStyle(fontSize: 12, color: Colors.white)),
                    ),
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 8),
          Text(t['aiPhotoNote'], style: muted),
          Text('${t['aiPhotoSource']}: ${photo.tool} · ${t['aiPhotoMade']}', style: muted),
          // 과제 목적 외 사용 제한 · 공식 링크 확인(웹 AiSpotPhoto 와 같음)
          Text(t['aiUse'], style: muted),
        ],
      ),
    );
  }
}
