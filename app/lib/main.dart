import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import 'api/api_client.dart';
import 'app.dart';
import 'brand.dart';
import 'models/explorer_content.dart';
import 'speech.dart';
import 'theme.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();

  // 0) 한글 글꼴을 먼저 다 불러온 뒤 화면을 그립니다.
  //    글꼴이 늦게 오면 첫 화면의 단추 너비가 잘못 계산되어 글자가 잘립니다(웹 실행에서 발생).
  await _loadFonts();

  // 1) 웹에서 옮겨 온 네 언어 문구 · 자료. 앱 안의 파일이라 보통은 실패하지 않지만, 혹시 못 읽어도 앱이 죽지 않게 합니다.
  final ExplorerContent content;
  try {
    content = await ExplorerContent.load();
  } catch (_) {
    runApp(const MaterialApp(home: Scaffold(body: Center(child: Text(Brand.contentError)))));
    return;
  }

  runApp(JejuApp(api: ApiClient(), content: content, speaker: TtsSpeaker()));
}

Future<void> _loadFonts() async {
  for (final entry in KidFonts.files.entries) {
    final loader = FontLoader(entry.key);
    for (final path in entry.value) {
      loader.addFont(rootBundle.load(path));
    }
    await loader.load();
  }
}
