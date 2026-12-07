// 관찰 사진 기록(웹 PhotoLog.tsx) — 사진 미션 안의 '사진 찍기 / 고르기'(PhotoMission)와 수첩 속 사진 모음(PhotoAlbum).
// 사진은 이 기기에만 저장하고 서버로 보내지 않아요. 한 장 지우기 · 모두 지우기 모두 한 번 더 묻습니다.
// 받아오기 · 저장 · 지우기는 controllers/photo_controller.dart, 목록 계산은 logic/photo_log_logic.dart.
import 'dart:typed_data';

import 'package:flutter/material.dart';

import '../app_scope.dart';
import '../controllers/photo_controller.dart';
import '../logic/photo_log_logic.dart';
import '../logic/progress_logic.dart';
import '../models/lang.dart';
import '../theme.dart';
import 'kid_ui.dart';

/// 두 안내: 얼굴이 나오지 않게 · 이 기기에만 (+ 웹 빌드면 이번 방문 동안만)
class PhotoNotes extends StatelessWidget {
  const PhotoNotes({super.key, required this.lang});
  final Lang lang;

  @override
  Widget build(BuildContext context) {
    final t = photoText[lang]!;
    final persistent = AppScope.of(context).data.photos.store.persistent;
    const style = TextStyle(fontSize: 14, height: 1.35);
    return Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      Text('🙈 ${t['noFace']}', style: style),
      Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
        const Padding(padding: EdgeInsets.only(top: 2), child: Icon(Icons.verified_user_outlined, size: 16)),
        const SizedBox(width: 4),
        Expanded(child: Text(t['deviceOnly']!, style: style)),
      ]),
      if (!persistent) Text('ℹ️ ${t['visitOnly']}', style: style.copyWith(color: KidColors.muted)),
    ]);
  }
}

/// 기기에 저장한 사진 한 장. savedAt 이 바뀌면(다시 찍으면) 새로 읽어요
class PhotoThumb extends StatefulWidget {
  const PhotoThumb({super.key, required this.lang, required this.missionId, required this.savedAt, required this.name});
  final Lang lang;
  final String missionId;
  final int savedAt;
  final String name;

  @override
  State<PhotoThumb> createState() => _PhotoThumbState();
}

class _PhotoThumbState extends State<PhotoThumb> {
  Future<Uint8List?>? _bytes;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _bytes ??= AppScope.of(context).data.photos.load(widget.missionId);
  }

  @override
  void didUpdateWidget(PhotoThumb old) {
    super.didUpdateWidget(old);
    if (old.savedAt != widget.savedAt || old.missionId != widget.missionId) {
      _bytes = AppScope.of(context).data.photos.load(widget.missionId);
    }
  }

  @override
  Widget build(BuildContext context) {
    final t = photoText[widget.lang]!;
    return AspectRatio(
      aspectRatio: 4 / 3,
      child: Container(
        clipBehavior: Clip.antiAlias,
        decoration: BoxDecoration(
          color: KidColors.sky,
          borderRadius: BorderRadius.circular(12),
          border: Border.all(color: KidColors.ink, width: 2),
        ),
        child: FutureBuilder<Uint8List?>(
          future: _bytes,
          builder: (context, snap) {
            final Widget child;
            if (snap.connectionState != ConnectionState.done) {
              child = const Text('🫧 …');
            } else if (snap.hasError) {
              child = Text('⚠️ ${t['loadError']}', textAlign: TextAlign.center);
            } else if (snap.data == null) {
              child = Text('📭 ${t['missing']}', textAlign: TextAlign.center);
            } else {
              return Image.memory(
                snap.data!,
                fit: BoxFit.cover,
                semanticLabel: fillText(t['alt']!, {'name': widget.name}),
                errorBuilder: (_, _, _) => Center(child: Text('⚠️ ${t['loadError']}', textAlign: TextAlign.center)),
              );
            }
            return Center(child: Padding(padding: const EdgeInsets.all(8), child: DefaultTextStyle.merge(style: const TextStyle(fontSize: 14), child: child)));
          },
        ),
      ),
    );
  }
}

/// 지우기 전에 한 번 더 묻는 작은 상자
class _ConfirmBox extends StatelessWidget {
  const _ConfirmBox({required this.lang, required this.ask, required this.onYes, required this.onNo});
  final Lang lang;
  final String ask;
  final VoidCallback onYes;
  final VoidCallback onNo;

  @override
  Widget build(BuildContext context) {
    final t = photoText[lang]!;
    return KidBox(
      color: KidColors.coralLight,
      radius: 12,
      padding: const EdgeInsets.all(12),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text(ask, style: const TextStyle(fontSize: 15)),
        const SizedBox(height: 8),
        Wrap(spacing: 8, runSpacing: 8, children: [
          KidButton(label: t['yes']!, small: true, onPressed: onYes),
          KidButton(label: t['no']!, small: true, color: Colors.white, onPressed: onNo),
        ]),
      ]),
    );
  }
}

/// 사진 한 장 지우기(묻고 나서)
class _RemoveOne extends StatefulWidget {
  const _RemoveOne({super.key, required this.lang, required this.missionId});
  final Lang lang;
  final String missionId;

  @override
  State<_RemoveOne> createState() => _RemoveOneState();
}

class _RemoveOneState extends State<_RemoveOne> {
  bool _asking = false;
  bool _failed = false;

  @override
  Widget build(BuildContext context) {
    final t = photoText[widget.lang]!;
    final photos = AppScope.of(context).data.photos;
    if (_asking) {
      return Padding(
        padding: const EdgeInsets.only(top: 8),
        child: _ConfirmBox(
          lang: widget.lang,
          ask: t['removeAsk']!,
          onNo: () => setState(() => _asking = false),
          onYes: () async {
            setState(() => _asking = false);
            final ok = await photos.remove(widget.missionId);
            if (mounted) setState(() => _failed = !ok);
          },
        ),
      );
    }
    return Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      const SizedBox(height: 6),
      KidButton(label: t['remove']!, icon: Icons.delete_outline, small: true, color: Colors.white, onPressed: () => setState(() => _asking = true)),
      if (_failed) Text('⚠️ ${t['removeError']}', style: const TextStyle(fontSize: 14)),
    ]);
  }
}

/// 사진 미션 칸: 안내 → (붙인 사진 · 지우기) → 찍기 / 고르기
class PhotoMission extends StatefulWidget {
  const PhotoMission({super.key, required this.lang, required this.missionId, required this.stamp, required this.savedAt});
  final Lang lang;
  final String missionId;
  final Stamp stamp;
  final int? savedAt;

  @override
  State<PhotoMission> createState() => _PhotoMissionState();
}

class _PhotoMissionState extends State<PhotoMission> {
  String? _state; // saving · ok · error

  Future<void> _take() async {
    final t = photoText[widget.lang]!;
    // 카메라 · 앨범 중 고르기
    final camera = await showModalBottomSheet<bool>(
      context: context,
      builder: (context) => SafeArea(
        child: Column(mainAxisSize: MainAxisSize.min, children: [
          ListTile(leading: const Icon(Icons.photo_camera), title: Text(t['camera']!), onTap: () => Navigator.pop(context, true)),
          ListTile(leading: const Icon(Icons.photo_library), title: Text(t['gallery']!), onTap: () => Navigator.pop(context, false)),
        ]),
      ),
    );
    if (camera == null || !mounted) return;
    setState(() => _state = 'saving');
    final r = await AppScope.of(context).data.photos.take(widget.missionId, widget.stamp, camera: camera);
    if (!mounted) return;
    setState(() => _state = switch (r) { TakeResult.ok => 'ok', TakeResult.cancelled => null, TakeResult.error => 'error' });
  }

  @override
  Widget build(BuildContext context) {
    final t = photoText[widget.lang]!;
    final saved = widget.savedAt;
    return Container(
      margin: const EdgeInsets.only(top: 8),
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
      decoration: BoxDecoration(
        color: KidColors.yellowLight,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: KidColors.ink.withValues(alpha: 0.6), width: 2),
      ),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        PhotoNotes(lang: widget.lang),
        if (saved != null) ...[
          const SizedBox(height: 8),
          ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 260),
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              PhotoThumb(lang: widget.lang, missionId: widget.missionId, savedAt: saved, name: widget.stamp.name),
              _RemoveOne(key: ValueKey('remove-${widget.missionId}'), lang: widget.lang, missionId: widget.missionId),
            ]),
          ),
        ],
        const SizedBox(height: 8),
        KidButton(
          label: t[saved != null ? 'retake' : 'take']!,
          icon: Icons.photo_camera,
          small: true,
          color: KidColors.yellow,
          onPressed: _state == 'saving' ? null : _take,
        ),
        if (_state != null)
          Padding(
            padding: const EdgeInsets.only(top: 6),
            child: Text(
              switch (_state) { 'saving' => '🫧 ${t['saving']}', 'ok' => '📸 ${t['saved']}', _ => '⚠️ ${t['saveError']}' },
              style: const TextStyle(fontSize: 14),
            ),
          ),
      ]),
    );
  }
}

/// 탐험 수첩 속 '관찰 사진' — 최근 사진부터, 한 장 · 모두 지우기
class PhotoAlbum extends StatefulWidget {
  const PhotoAlbum({super.key, required this.p, required this.lang});
  final Progress p;
  final Lang lang;

  @override
  State<PhotoAlbum> createState() => _PhotoAlbumState();
}

class _PhotoAlbumState extends State<PhotoAlbum> {
  bool _asking = false;
  bool _failed = false;
  bool _reconciled = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    // 수첩을 열 때 한 번: 기기에서 사라진 사진 표시 떼기 · 수첩에 없는 파일 지우기
    if (!_reconciled) {
      _reconciled = true;
      AppScope.of(context).data.photos.reconcile();
    }
  }

  @override
  Widget build(BuildContext context) {
    final t = photoText[widget.lang]!;
    final list = photoEntries(widget.p);
    final photos = AppScope.of(context).data.photos;
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      Row(children: [
        Expanded(child: Semantics(header: true, child: Text(t['title']!, style: KidType.of(context).display.copyWith(fontSize: 21)))),
        Text(photoCountText(widget.lang, list.length), style: const TextStyle(fontSize: 15)),
      ]),
      PhotoNotes(lang: widget.lang),
      const SizedBox(height: 8),
      if (list.isEmpty)
        KidBox(
          faint: true,
          radius: 12,
          padding: const EdgeInsets.all(12),
          child: Text('📷 ${t['empty']}', style: const TextStyle(fontSize: 16)),
        )
      else ...[
        LayoutBuilder(builder: (context, box) {
          final cols = box.maxWidth >= 480 ? 3 : 2;
          final w = (box.maxWidth - 12 * (cols - 1)) / cols;
          return Wrap(spacing: 12, runSpacing: 12, children: [
            for (final e in list)
              SizedBox(
                key: ValueKey('photo-${e.missionId}'),
                width: w,
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  PhotoThumb(lang: widget.lang, missionId: e.missionId, savedAt: e.savedAt, name: e.name),
                  const SizedBox(height: 4),
                  Text(e.name, style: const TextStyle(fontSize: 15)),
                  _RemoveOne(lang: widget.lang, missionId: e.missionId),
                ]),
              ),
          ]);
        }),
        const SizedBox(height: 12),
        if (_asking)
          _ConfirmBox(
            lang: widget.lang,
            ask: removeAllAskText(widget.lang, list.length),
            onNo: () => setState(() => _asking = false),
            onYes: () async {
              setState(() => _asking = false);
              final ok = await photos.removeAll();
              if (mounted) setState(() => _failed = !ok);
            },
          )
        else
          Align(
            alignment: Alignment.centerLeft,
            child: KidButton(label: t['removeAll']!, icon: Icons.delete_sweep_outlined, small: true, color: Colors.white, onPressed: () => setState(() => _asking = true)),
          ),
        if (_failed) Text('⚠️ ${t['removeError']}', style: const TextStyle(fontSize: 14)),
      ],
    ]);
  }
}
