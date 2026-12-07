// 관찰 사진 기록 — 사진 미션에서 찍은 사진을 탐험 수첩 스탬프에 붙이는 순수 함수와 네 언어 글.
// 웹 lib/photo-log.ts 와 같은 규칙입니다. 사진은 서버로 절대 보내지 않아요. 사진 자체는 기기 파일로,
// 수첩(progress)에는 "이 스탬프에 사진이 있다"는 시각만 남겨요. 그래서 개인정보 동의 항목도 늘지 않습니다.
import '../models/lang.dart';
import 'progress_logic.dart';

/// 저장 전에 긴 변을 이만큼으로 줄여요 — 기기 저장 공간을 아끼려고
const photoMaxSide = 1024;

/// 긴 변이 max 를 넘으면 비율을 지켜 줄인 크기. 작은 사진은 그대로(키우지 않아요)
({int width, int height}) fitSize(num width, num height, [int max = photoMaxSide]) {
  if (!(width > 0) || !(height > 0) || !width.isFinite || !height.isFinite) return (width: 0, height: 0);
  final longest = width > height ? width : height;
  final scale = longest > max ? max / longest : 1.0;
  int side(num v) => (v * scale).round().clamp(1, max);
  return (width: side(width), height: side(height));
}

Progress _withStamps(Progress p, Map<String, Stamp> stamps) => Progress(stamps: stamps, words: p.words, friends: p.friends);

/// 사진을 스탬프에 붙여요. 아직 스탬프가 없으면 사진을 찍은 것으로 미션 완료(스탬프)도 함께
Progress attachPhoto(Progress p, String missionId, Stamp stamp, int savedAt) {
  final cur = p.stamps[missionId] ?? stamp;
  return _withStamps(p, {...p.stamps, missionId: Stamp(spot: cur.spot, region: cur.region, name: cur.name, photo: savedAt)});
}

/// 사진 표시만 떼요. 스탬프는 그대로 남습니다(미션은 이미 했으니까). 사진이 없으면 같은 객체
Progress detachPhoto(Progress p, String missionId) {
  final cur = p.stamps[missionId];
  if (cur == null || cur.photo == null) return p;
  return _withStamps(p, {...p.stamps, missionId: Stamp(spot: cur.spot, region: cur.region, name: cur.name)});
}

/// 모든 사진 표시를 떼요(스탬프는 남김). 사진이 하나도 없으면 같은 객체
Progress detachAllPhotos(Progress p) =>
    [for (final e in p.stamps.entries) if (e.value.photo != null) e.key].fold(p, detachPhoto);

typedef PhotoEntry = ({String missionId, String spot, String name, int savedAt});

/// 사진이 붙은 스탬프 목록, 최근 것부터
List<PhotoEntry> photoEntries(Progress p) {
  final list = [
    for (final e in p.stamps.entries)
      if (e.value.photo != null) (missionId: e.key, spot: e.value.spot, name: e.value.name, savedAt: e.value.photo!),
  ]..sort((a, b) {
      final t = b.savedAt.compareTo(a.savedAt);
      return t != 0 ? t : a.missionId.compareTo(b.missionId);
    });
  return list;
}

/// 수첩 표시와 기기에 실제로 남은 사진을 맞춰 봅니다.
/// missing: 수첩엔 사진이 있다는데 파일이 없음 → 표시를 떼요.
/// orphans: 파일은 있는데 수첩엔 없음(수첩 저장이 막혔을 때) → 파일을 지워 공간을 돌려줘요.
({List<String> missing, List<String> orphans}) reconcilePhotos(Progress p, Iterable<String> storedIds) {
  final stored = storedIds.toSet();
  final marked = {for (final e in photoEntries(p)) e.missionId};
  return (
    missing: [for (final id in marked) if (!stored.contains(id)) id]..sort(),
    orphans: [for (final id in stored) if (!marked.contains(id)) id]..sort(),
  );
}

/// 미션 id → 기기 파일 이름. 파일 이름에 못 쓰는 글자는 '_' 로(미션 id 는 'C004-upper-1' 같은 모양)
String photoFileName(String missionId) => '${missionId.replaceAll(RegExp(r'[^A-Za-z0-9_-]'), '_')}.jpg';

/// '사진 3장'. 영어는 하나일 때 photo
String photoCountText(Lang lang, int n) =>
    lang == Lang.en && n == 1 ? '1 photo' : fillText(photoText[lang]!['count']!, {'n': n});

/// '사진 2장을 모두 지울까요?…'
String removeAllAskText(Lang lang, int n) => lang == Lang.en && n == 1
    ? "Delete all 1 photo? This can't be undone. Stamps stay."
    : fillText(photoText[lang]!['removeAllAsk']!, {'n': n});

const Map<Lang, Map<String, String>> photoText = {
  Lang.ko: {
    'title': '관찰 사진',
    'camera': '카메라로 찍기',
    'gallery': '앨범에서 고르기',
    'visitOnly': '이 브라우저에서는 이번 방문 동안만 보여요.',
    'take': '사진 찍기 / 고르기',
    'retake': '다시 찍기',
    'noFace': '얼굴이 나오지 않게 찍어요',
    'deviceOnly': '사진은 이 기기에만 저장돼요 (서버로 보내지 않아요)',
    'saving': '사진을 저장하는 중…',
    'saved': '수첩에 사진을 붙였어요!',
    'saveError': '사진을 저장하지 못했어요. 미션 완료는 그대로 할 수 있어요.',
    'notImage': '사진 파일만 고를 수 있어요.',
    'loadError': '사진을 불러오지 못했어요.',
    'missing': '사진이 이 기기에서 지워졌어요.',
    'empty': '아직 사진이 없어요. 해안 지도의 사진 미션에서 찍어 보세요!',
    'count': '사진 {n}장',
    'remove': '사진 지우기',
    'removeAsk': '이 사진을 지울까요? 스탬프는 남아요.',
    'removeAll': '사진 모두 지우기',
    'removeAllAsk': '사진 {n}장을 모두 지울까요? 되돌릴 수 없어요. 스탬프는 남아요.',
    'yes': '네, 지울게요',
    'no': '아니요',
    'removeError': '사진을 지우지 못했어요. 잠시 뒤 다시 해 보세요.',
    'alt': '{name}에서 찍은 관찰 사진',
  },
  Lang.en: {
    'title': 'Observation photos',
    'camera': 'Take with camera',
    'gallery': 'Choose from album',
    'visitOnly': 'In this browser, photos stay only for this visit.',
    'take': 'Take / choose a photo',
    'retake': 'Take again',
    'noFace': 'Keep faces out of the photo',
    'deviceOnly': 'Photos are saved on this device only (never sent to a server)',
    'saving': 'Saving the photo…',
    'saved': 'Photo added to your notebook!',
    'saveError': "Couldn't save the photo. You can still finish the mission.",
    'notImage': 'Please choose a photo file.',
    'loadError': "Couldn't load the photo.",
    'missing': 'This photo was removed from this device.',
    'empty': 'No photos yet. Try a photo mission on the coast map!',
    'count': '{n} photos',
    'remove': 'Delete photo',
    'removeAsk': 'Delete this photo? The stamp stays.',
    'removeAll': 'Delete all photos',
    'removeAllAsk': "Delete all {n} photos? This can't be undone. Stamps stay.",
    'yes': 'Yes, delete',
    'no': 'No',
    'removeError': "Couldn't delete the photo. Please try again in a moment.",
    'alt': 'Observation photo taken at {name}',
  },
  Lang.ja: {
    'title': '観察写真',
    'camera': 'カメラでとる',
    'gallery': 'アルバムからえらぶ',
    'visitOnly': 'このブラウザでは今回の訪問のあいだだけ見られます。',
    'take': '写真をとる / えらぶ',
    'retake': 'もう一度とる',
    'noFace': '顔がうつらないようにとろう',
    'deviceOnly': '写真はこの端末だけに保存されます（サーバーには送りません）',
    'saving': '写真を保存中…',
    'saved': '手帳に写真をはったよ！',
    'saveError': '写真を保存できませんでした。ミッション完了はそのままできます。',
    'notImage': '写真ファイルだけ選べます。',
    'loadError': '写真を読みこめませんでした。',
    'missing': '写真はこの端末から消えました。',
    'empty': 'まだ写真がありません。海岸マップの写真ミッションでとってみよう！',
    'count': '写真{n}枚',
    'remove': '写真を消す',
    'removeAsk': 'この写真を消しますか？スタンプは残ります。',
    'removeAll': '写真を全部消す',
    'removeAllAsk': '写真{n}枚を全部消しますか？もとに戻せません。スタンプは残ります。',
    'yes': 'はい、消します',
    'no': 'いいえ',
    'removeError': '写真を消せませんでした。少ししてからもう一度やってみてください。',
    'alt': '{name}でとった観察写真',
  },
  Lang.zh: {
    'title': '觀察照片',
    'camera': '用相機拍',
    'gallery': '從相簿選',
    'visitOnly': '在這個瀏覽器中，照片只在這次瀏覽時顯示。',
    'take': '拍照 / 選照片',
    'retake': '重新拍',
    'noFace': '拍照時不要拍到臉',
    'deviceOnly': '照片只儲存在這台裝置（不會傳到伺服器）',
    'saving': '正在儲存照片…',
    'saved': '照片貼到手冊了！',
    'saveError': '無法儲存照片。任務仍然可以完成。',
    'notImage': '只能選照片檔案。',
    'loadError': '無法讀取照片。',
    'missing': '這張照片已從這台裝置刪除。',
    'empty': '還沒有照片。在海岸地圖的拍照任務拍拍看吧！',
    'count': '照片 {n} 張',
    'remove': '刪除照片',
    'removeAsk': '要刪除這張照片嗎？印章會留下。',
    'removeAll': '刪除全部照片',
    'removeAllAsk': '要刪除全部 {n} 張照片嗎？無法復原。印章會留下。',
    'yes': '是，刪除',
    'no': '否',
    'removeError': '無法刪除照片，請稍後再試。',
    'alt': '在{name}拍的觀察照片',
  },
};
