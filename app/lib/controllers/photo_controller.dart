import 'dart:io';

import 'package:flutter/foundation.dart';
import 'package:image_picker/image_picker.dart';
import 'package:path_provider/path_provider.dart';

import '../logic/photo_log_logic.dart';
import '../logic/progress_logic.dart';
import 'progress_controller.dart';

/// 관찰 사진을 두는 곳. 사진은 이 기기 밖으로 나가지 않아요 — 여기에도 네트워크 코드가 없습니다.
abstract class PhotoStore {
  /// 앱을 다시 켜도 남는지(Flutter 웹 빌드는 파일 저장소가 없어 이번 방문 동안만)
  bool get persistent;
  Future<void> save(String missionId, Uint8List bytes);
  Future<Uint8List?> load(String missionId);
  Future<void> delete(String missionId);
  Future<void> clear();
  Future<List<String>> ids();
}

/// 휴대폰: 앱 문서 폴더 안 'kkoma-photos' 에 미션마다 JPEG 파일 하나
class FilePhotoStore implements PhotoStore {
  static const folder = 'kkoma-photos';

  @override
  bool get persistent => true;

  Future<Directory> _dir() async {
    final dir = Directory('${(await getApplicationDocumentsDirectory()).path}/$folder');
    if (!await dir.exists()) await dir.create(recursive: true);
    return dir;
  }

  Future<File> _file(String missionId) async => File('${(await _dir()).path}/${photoFileName(missionId)}');

  @override
  Future<void> save(String missionId, Uint8List bytes) async => (await _file(missionId)).writeAsBytes(bytes, flush: true);

  @override
  Future<Uint8List?> load(String missionId) async {
    final f = await _file(missionId);
    return await f.exists() ? f.readAsBytes() : null;
  }

  @override
  Future<void> delete(String missionId) async {
    final f = await _file(missionId);
    if (await f.exists()) await f.delete();
  }

  @override
  Future<void> clear() async {
    final dir = await _dir();
    await for (final f in dir.list()) {
      if (f is File) await f.delete();
    }
  }

  /// 파일 이름 → 미션 id. 미션 id 는 'C004-upper-1' 처럼 파일 이름에 그대로 쓸 수 있는 글자라 확장자만 떼요
  @override
  Future<List<String>> ids() async => [
        await for (final f in (await _dir()).list())
          if (f is File && f.path.endsWith('.jpg')) f.uri.pathSegments.last.replaceAll(RegExp(r'\.jpg$'), ''),
      ];
}

/// Flutter 웹 빌드 · 테스트: 메모리에만(창을 닫으면 사라져요)
class MemoryPhotoStore implements PhotoStore {
  final Map<String, Uint8List> files = {};

  @override
  bool get persistent => false;

  @override
  Future<void> save(String missionId, Uint8List bytes) async => files[missionId] = bytes;

  @override
  Future<Uint8List?> load(String missionId) async => files[missionId];

  @override
  Future<void> delete(String missionId) async => files.remove(missionId);

  @override
  Future<void> clear() async => files.clear();

  @override
  Future<List<String>> ids() async => files.keys.toList();
}

PhotoStore defaultPhotoStore() => kIsWeb ? MemoryPhotoStore() : FilePhotoStore();

/// 사진 받아오기. 테스트에서는 가짜로 바꿔 끼웁니다
abstract class PhotoPicker {
  /// camera: true 면 카메라, false 면 앨범. 고르지 않고 닫으면 null
  Future<Uint8List?> pick({required bool camera});
}

/// image_picker: 기기 안에서 긴 변 1024px 로 줄여 JPEG 로 돌려줘요(위치 같은 메타데이터도 대부분 떨어짐)
class ImagePickerPhotoPicker implements PhotoPicker {
  final _picker = ImagePicker();

  @override
  Future<Uint8List?> pick({required bool camera}) async {
    final x = await _picker.pickImage(
      source: camera ? ImageSource.camera : ImageSource.gallery,
      maxWidth: photoMaxSide.toDouble(),
      maxHeight: photoMaxSide.toDouble(),
      imageQuality: 82,
    );
    return x == null ? null : await x.readAsBytes();
  }
}

enum TakeResult { ok, cancelled, error }

/// 관찰 사진: 받아오기 → 기기에 저장 → 수첩 스탬프에 표시, 그리고 지우기 · 맞춰 보기(웹 hooks/usePhotos.ts).
/// 실패는 던지지 않고 결과로만 알려요.
class PhotoController extends ChangeNotifier {
  PhotoController(this.store, this.picker, this.progress, {int Function()? now})
      : _now = now ?? (() => DateTime.now().millisecondsSinceEpoch);

  final PhotoStore store;
  final PhotoPicker picker;
  final ProgressController progress;
  final int Function() _now;

  Future<TakeResult> take(String missionId, Stamp stamp, {required bool camera}) async {
    final Uint8List? bytes;
    try {
      bytes = await picker.pick(camera: camera);
    } catch (_) {
      return TakeResult.error; // 카메라 권한을 거절했거나 기기에 카메라가 없을 때
    }
    if (bytes == null || bytes.isEmpty) return TakeResult.cancelled;
    try {
      await store.save(missionId, bytes);
    } catch (_) {
      return TakeResult.error;
    }
    progress.apply((p) => attachPhoto(p, missionId, stamp, _now()));
    notifyListeners(); // 같은 미션을 다시 찍으면 그림을 새로 읽게
    return TakeResult.ok;
  }

  Future<Uint8List?> load(String missionId) => store.load(missionId);

  Future<bool> remove(String missionId) async {
    try {
      await store.delete(missionId);
    } catch (_) {
      return false;
    }
    progress.apply((p) => detachPhoto(p, missionId));
    return true;
  }

  Future<bool> removeAll() async {
    try {
      await store.clear();
    } catch (_) {
      return false;
    }
    progress.apply(detachAllPhotos);
    return true;
  }

  /// 수첩을 열 때: 기기에서 사라진 사진의 표시를 떼고, 수첩에 없는 사진 파일은 지워요. 저장소를 못 쓰면 아무것도 안 해요
  Future<void> reconcile() async {
    try {
      final r = reconcilePhotos(progress.progress, await store.ids());
      for (final id in r.orphans) {
        await store.delete(id);
      }
      if (r.missing.isNotEmpty) progress.apply((p) => r.missing.fold(p, detachPhoto));
    } catch (_) {}
  }
}
