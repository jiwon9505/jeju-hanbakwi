// 고른 해안 명소의 사진(웹 SpotPhoto). 저작권 없는 사진이나 직접 그린 그림만 쓰고, 아래에 만든 사람과 라이선스를 늘 적습니다.
// 사진 정보는 서버(/coast-spots)에서 오고, 불러오는 중 · 오류 · 사진 없음을 따로 보여 줍니다.
import 'package:flutter/material.dart';
import 'package:flutter_svg/flutter_svg.dart';
import 'package:url_launcher/url_launcher.dart';

import '../controllers/load_controller.dart';
import '../logic/explorer_logic.dart';
import '../models/explorer_content.dart';
import '../theme.dart';

class SpotPhotoView extends StatelessWidget {
  const SpotPhotoView({super.key, required this.status, required this.photo, required this.t, this.onRetry});

  final LoadStatus status;
  final SpotPhoto? photo;
  final UiText t;
  final VoidCallback? onRetry;

  @override
  Widget build(BuildContext context) {
    // 사진이 없을 때도 자리를 비우지 않고 같은 크기의 안내를 보여 줍니다(카드 높이가 들쭉날쭉하지 않게).
    if (status == LoadStatus.loading) return _box('📷 ${t['photoLoading']}');
    if (status == LoadStatus.error) return _box('🔌 ${t['photoError']}', onRetry: onRetry);
    final p = photo;
    if (p == null) return _box('🌊 ${t['noPhoto']}');

    final src = imageSource(p.url);
    final Widget image;
    if (src.isAsset) {
      image = SvgPicture.asset(src.path, fit: BoxFit.cover, placeholderBuilder: (_) => const SizedBox.shrink());
    } else if (src.path.toLowerCase().endsWith('.svg')) {
      image = SvgPicture.network(src.path, fit: BoxFit.cover);
    } else {
      image = Image.network(src.path, fit: BoxFit.cover, errorBuilder: (_, _, _) => Center(child: Text('🌊 ${t['noPhoto']}')));
    }
    // 원본 주소가 웹 안의 그림(/coast/…)이면 앱에서 열 곳이 없으므로 링크 없이 글자만 적습니다.
    final link = p.sourceUrl.startsWith('http') ? Uri.tryParse(p.sourceUrl) : null;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.end,
      children: [
        AspectRatio(
          aspectRatio: 16 / 9,
          child: Container(
            clipBehavior: Clip.antiAlias,
            decoration: BoxDecoration(
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: KidColors.ink, width: 2),
            ),
            child: image,
          ),
        ),
        const SizedBox(height: 4),
        GestureDetector(
          onTap: link == null ? null : () => launchUrl(link, mode: LaunchMode.externalApplication),
          child: Text(
            '${t['photoBy']}: ${p.credit} · ${p.license}',
            style: TextStyle(
              fontSize: 13,
              color: KidColors.muted,
              decoration: link == null ? null : TextDecoration.underline,
            ),
          ),
        ),
      ],
    );
  }

  Widget _box(String text, {VoidCallback? onRetry}) {
    return AspectRatio(
      aspectRatio: 16 / 9,
      child: Container(
        alignment: Alignment.center,
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: KidColors.sky,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: KidColors.ink.withValues(alpha: 0.4), width: 2),
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(text, textAlign: TextAlign.center, style: TextStyle(fontSize: 15, color: KidColors.muted)),
            if (onRetry != null) IconButton(onPressed: onRetry, tooltip: '다시 불러오기', icon: const Icon(Icons.refresh)),
          ],
        ),
      ),
    );
  }
}
