// 꼬마 탐험대의 문구 · 자료 (assets/explorer/content.json).
// 이 파일은 웹(web/src/lib)에서 app/tool/export_web_content.mjs 로 옮겨 온 것이라, 웹과 앱이 늘 같은 글을 씁니다.
// 서버(DB)에서 오는 자료(해안 사진 · 바닷속 친구 · 금어기)는 여기가 아니라 api/api_client.dart 로 받습니다.
import 'dart:convert';

import 'package:flutter/services.dart' show rootBundle;

import 'kid_food.dart';
import 'lang.dart';

const contentAsset = 'assets/explorer/content.json';

enum Region { north, east, south, west }

/// 화면에 나오는 짧은 문구 한 언어치. 없는 이름을 찾으면 이름 그대로 돌려줘 화면이 죽지 않게 합니다.
class UiText {
  const UiText(this._map);
  final Map<String, String> _map;

  String operator [](String key) => _map[key] ?? key;
}

/// 바당이 플래너 문구 한 언어치(웹 PlanText). 나이대 · 알림은 안쪽 표에서 찾아요. 없는 이름은 이름 그대로.
class PlanText {
  const PlanText(this._map);
  final Map<String, dynamic> _map;

  String operator [](String key) => _map[key] is String ? _map[key] as String : key;
  String companion(String id) => ((_map['companions'] as Map?) ?? const {})[id] as String? ?? id;
  String note(String id) => ((_map['notes'] as Map?) ?? const {})[id] as String? ?? id;
}

class CoastPlace {
  const CoastPlace({
    required this.name,
    required this.kind,
    required this.area,
    required this.x,
    required this.y,
    required this.overview,
    this.word,
    this.mission,
  });

  final Localized name;
  final String kind; // beach · sight · port · island
  final Localized area;

  /// 330 × 170 지도 그림 위의 자리
  final double x;
  final double y;
  final Localized overview;

  /// 이곳에서 떠올려 볼 바다 낱말(한국어)
  final String? word;

  /// 암호 미션 이름(한국어, missionName 의 키)
  final String? mission;

  factory CoastPlace.fromJson(Map<String, dynamic> j) => CoastPlace(
        name: Localized.fromJson(j['name']),
        kind: j['kind'] as String,
        area: Localized.fromJson(j['area']),
        x: (j['x'] as num).toDouble(),
        y: (j['y'] as num).toDouble(),
        overview: Localized.fromJson(j['overview']),
        word: j['word'] as String?,
        mission: j['mission'] as String?,
      );
}

class SeaWord {
  const SeaWord({
    required this.word,
    required this.video,
    required this.reading,
    required this.place,
    required this.tone,
    required this.meaning,
    required this.story,
  });

  /// 제주어 낱말 — 화면에는 늘 한국어로 크게
  final String word;

  /// 해녀 삼춘 그림 영상 id (bulteok · tewak · gujaengi · muljil)
  final String video;
  final Localized reading;
  final Localized place;

  /// 카드 색 (coral · yellow · mint · lime)
  final String tone;
  final Localized meaning;
  final Localized story;

  factory SeaWord.fromJson(Map<String, dynamic> j) => SeaWord(
        word: j['word'] as String,
        video: j['video'] as String,
        reading: Localized.fromJson(j['reading']),
        place: Localized.fromJson(j['place']),
        tone: j['tone'] as String,
        meaning: Localized.fromJson(j['meaning']),
        story: Localized.fromJson(j['story']),
      );
}

/// 목소리 높이 · 빠르기. 웹의 브라우저 음성 값(1.0 = 보통)을 그대로 둡니다.
enum VoiceGender { male, female }

/// 읽어 줄 목소리. pitch(높이) · rate(빠르기)는 웹 브라우저 음성 기준(1.0 이 보통), gender 는 고를 음성의 성별.
class Voice {
  const Voice({required this.pitch, required this.rate, this.gender = VoiceGender.female});
  final double pitch;
  final double rate;

  /// 기기 기본 음성이 보통 여자 목소리라 따로 적지 않으면 여자
  final VoiceGender gender;

  factory Voice.fromJson(Map<String, dynamic> j) => Voice(
        pitch: (j['pitch'] as num).toDouble(),
        rate: (j['rate'] as num).toDouble(),
        gender: j['gender'] == 'male' ? VoiceGender.male : VoiceGender.female,
      );
}

class CrewLine {
  const CrewLine({required this.name, required this.sub, required this.role, required this.quote});
  final String name;
  final String sub;
  final String role;
  final String quote;
}

class CrewSpeech {
  const CrewSpeech({required this.name, required this.text, required this.voice});
  final String name;
  final String text;
  final Voice voice;
}

class KidPlace {
  const KidPlace({required this.name, required this.kind, required this.area, required this.desc, required this.animal});
  final Localized name;
  final String kind; // museum · play · history
  final Localized area;
  final Localized desc;
  final bool animal;
}

class Nearby {
  const Nearby(this.id, this.km);
  final String id;
  final double km;
}

class IconText {
  const IconText({required this.icon, required this.name, this.hint});
  final String icon;
  final Localized name;
  final Localized? hint;
}

class OfficialLink {
  const OfficialLink(this.id, this.href);
  final String id; // visitjeju · ferry · khoa · kma
  final String? href; // null 이면 아직 주소를 정하지 못한 칸(지어내지 않음)
}

/// 어린이 플로깅을 여럿이 함께하는 곳(웹 PLOGGING_LINKS). 운영처와 누리집이 열리는지 확인한 곳만 둡니다.
class PloggingLink {
  const PloggingLink({required this.id, required this.href, required this.title, required this.desc});
  final String id;
  final String href;
  final String title; // ui 문구 키
  final String desc; // ui 문구 키
}

/// 도움이 필요할 때 연락처(웹 CONTACTS). 번호는 공식 누리집에서 확인한 것만 둡니다.
class Contact {
  const Contact({required this.id, required this.number, required this.tel, required this.urgent, required this.name, required this.desc});
  final String id;
  final String number; // 화면에 적는 번호
  final String tel; // 어디서 걸어도 되는 번호(120 은 제주 밖에서 064-120)
  final bool urgent; // 119 · 112 처럼 급할 때 거는 번호는 다른 색으로
  final String name; // ui 문구 키
  final String desc; // ui 문구 키
}

class ExplorerContent {
  ExplorerContent._(Map<String, dynamic> j)
      : langLabels = {
          for (final o in (j['langOptions'] as List).cast<Map<String, dynamic>>())
            Lang.parse(o['code'] as String): o['label'] as String,
        },
        _ui = {
          for (final e in (j['ui'] as Map<String, dynamic>).entries)
            Lang.parse(e.key): UiText(Map<String, String>.from(e.value as Map)),
        },
        regionOrder = [for (final r in j['regionOrder'] as List) Region.values.byName(r as String)],
        _regionText = {
          for (final e in (j['regionText'] as Map<String, dynamic>).entries)
            Region.values.byName(e.key): {
              for (final l in (e.value as Map<String, dynamic>).entries) Lang.parse(l.key): List<String>.from(l.value as List),
            },
        },
        kindText = _localizedMap(j['kindText']),
        spots = {
          for (final e in (j['spots'] as Map<String, dynamic>).entries)
            Region.values.byName(e.key): [
              for (final s in (e.value as List).cast<Map<String, dynamic>>()) CoastPlace.fromJson(s),
            ],
        },
        words = [for (final w in (j['words'] as List).cast<Map<String, dynamic>>()) SeaWord.fromJson(w)],
        missionName = _localizedMap(j['missionName']),
        haenyeoTools = {
          for (final e in (j['haenyeoTools'] as Map<String, dynamic>).entries)
            e.key: (name: (e.value as Map)['name'] as String, gloss: Localized.fromJson((e.value as Map)['gloss'])),
        },
        crewOrder = List<String>.from(j['crewOrder'] as List),
        crewSpeech = {
          for (final e in (j['crewSpeech'] as Map<String, dynamic>).entries)
            e.key: CrewSpeech(
              name: (e.value as Map)['name'] as String,
              text: (e.value as Map)['text'] as String,
              voice: Voice.fromJson(Map<String, dynamic>.from(e.value as Map)),
            ),
        },
        _crewText = {
          for (final e in (j['crewText'] as Map<String, dynamic>).entries)
            Lang.parse(e.key): {
              for (final c in (e.value as Map<String, dynamic>).entries)
                c.key: CrewLine(
                  name: (c.value as Map)['name'] as String,
                  sub: (c.value as Map)['sub'] as String,
                  role: (c.value as Map)['role'] as String,
                  quote: (c.value as Map)['quote'] as String,
                ),
            },
        },
        badangVoice = Voice.fromJson(j['badangVoice'] as Map<String, dynamic>),
        wordVoice = Voice.fromJson(j['wordVoice'] as Map<String, dynamic>),
        officialLinks = [
          for (final o in (j['officialLinks'] as List).cast<Map<String, dynamic>>())
            OfficialLink(o['id'] as String, o['href'] as String?),
        ],
        ploggingLinks = [
          for (final o in (j['ploggingLinks'] as List).cast<Map<String, dynamic>>())
            PloggingLink(id: o['id'] as String, href: o['href'] as String, title: o['title'] as String, desc: o['desc'] as String),
        ],
        contacts = [
          for (final o in (j['contacts'] as List).cast<Map<String, dynamic>>())
            Contact(
              id: o['id'] as String,
              number: o['number'] as String,
              tel: o['tel'] as String,
              urgent: o['urgent'] == true,
              name: o['name'] as String,
              desc: o['desc'] as String,
            ),
        ],
        haenyeoImoLine = j['haenyeoImoLine'] as String,
        haenyeoImoVoice = Voice.fromJson(j['haenyeoImoVoice'] as Map<String, dynamic>),
        aiCoastPhotos = ((j['aiCoastPhotos'] as Map?) ?? const {}).map((k, v) => MapEntry(k as String, v as String)),
        _planText = {
          for (final e in ((j['planText'] as Map?) ?? const {}).entries) Lang.parse(e.key as String): PlanText(Map<String, dynamic>.from(e.value as Map)),
        },
        refLinks = ((j['refLinks'] as Map?) ?? const {}).map((k, v) => MapEntry(k as String, v as String)),
        realStoryVideos = ((j['realStoryVideos'] as Map?) ?? const {}).map((k, v) => MapEntry(k as String, v as String)),
        kidPlaces = {
          for (final e in (j['kidPlaces'] as Map<String, dynamic>).entries)
            e.key: KidPlace(
              name: Localized.fromJson((e.value as Map)['name']),
              kind: (e.value as Map)['kind'] as String,
              area: Localized.fromJson((e.value as Map)['area']),
              desc: Localized.fromJson((e.value as Map)['desc']),
              animal: (e.value as Map)['animal'] == true,
            ),
        },
        nearby = {
          for (final e in (j['nearby'] as Map<String, dynamic>).entries)
            e.key: Nearby((e.value as Map)['id'] as String, ((e.value as Map)['km'] as num).toDouble()),
        },
        kidKindText = _localizedMap(j['kidKindText']),
        animalText = Localized.fromJson(j['animalText']),
        taxonText = _iconTextMap(j['taxonText']),
        seasonText = _iconTextMap(j['seasonText']),
        _storyCaptions = {
          for (final e in (j['storyCaptions'] as Map<String, dynamic>).entries)
            e.key: {
              for (final l in (e.value as Map<String, dynamic>).entries) Lang.parse(l.key): List<String>.from(l.value as List),
            },
        },
        beachItemText = _localizedMap(j['beachItemText']),
        seaNameText = _localizedMap(j['seaNameText'] ?? const <String, dynamic>{}),
        food = FoodTip.fromJson(j['food']);

  /// JSON 글자에서 만듭니다(테스트는 파일을 직접 읽어 이걸 부릅니다).
  factory ExplorerContent.parse(String text) => ExplorerContent._(jsonDecode(text) as Map<String, dynamic>);

  /// 앱에 함께 넣은 content.json 을 읽습니다.
  static Future<ExplorerContent> load() async => ExplorerContent.parse(await rootBundle.loadString(contentAsset));

  final Map<Lang, String> langLabels;
  final Map<Lang, UiText> _ui;
  final List<Region> regionOrder;
  final Map<Region, Map<Lang, List<String>>> _regionText;
  final Map<String, Localized> kindText;
  final Map<Region, List<CoastPlace>> spots;
  final List<SeaWord> words;
  final Map<String, Localized> missionName;
  final Map<String, ({String name, Localized gloss})> haenyeoTools;
  final List<String> crewOrder;
  final Map<String, CrewSpeech> crewSpeech;
  final Map<Lang, Map<String, CrewLine>> _crewText;
  final Voice badangVoice;
  final Voice wordVoice;
  final List<OfficialLink> officialLinks;
  final List<PloggingLink> ploggingLinks;
  final List<Contact> contacts;

  /// 해녀 이모의 제주어 말풍선(번역하지 않고 그대로, 뜻은 ui 의 badge)
  final String haenyeoImoLine;

  /// 해녀 이모 말풍선 🔊 — 해녀 할머니 목소리(웹 HAENYEO_IMO_VOICE: 여자 음성 · 낮고 느리게)
  final Voice haenyeoImoVoice;

  /// 해안 명소 AI 실사화 이미지 — 명소 번호 → 만든 도구(웹 AI_COAST_PHOTOS). 비어 있으면 원래 그림만
  final Map<String, String> aiCoastPhotos;

  final Map<Lang, PlanText> _planText;

  /// 바당이 플래너 문구(웹 PLAN_TEXT). 없는 언어면 한국어
  PlanText planText(Lang lang) => _planText[lang] ?? _planText[Lang.ko] ?? const PlanText({});

  /// 공식 안내 주소(웹 REF_LINKS): ferryStatus · seaWeather · tide · visitjeju …
  final Map<String, String> refLinks;

  /// 해녀 삼춘 이야기 AI 실사 영상 — 이야기 id → 앱 안 mp4 경로(웹 REAL_STORY_VIDEOS). 없는 이야기는 그림 영상
  final Map<String, String> realStoryVideos;
  final Map<String, KidPlace> kidPlaces;
  final Map<String, Nearby> nearby;
  final Map<String, Localized> kidKindText;
  final Localized animalText;
  final Map<String, IconText> taxonText;
  final Map<String, IconText> seasonText;
  final Map<String, Map<Lang, List<String>>> _storyCaptions;
  final Map<String, Localized> beachItemText;

  /// 바닷속 친구 이름 번역(웹 lib/sea-names.ts). 서버는 한국어 이름만 줍니다.
  final Map<String, Localized> seaNameText;

  /// 바당이의 허니팁(웹 KidFoodTip) — 음식 갈래 · 메뉴 · 식당 · 어린이 혜택
  final FoodTip food;

  UiText ui(Lang lang) => _ui[lang] ?? _ui[Lang.ko]!;

  /// 권역 글자 세 가지: 0 탭 글자("동쪽"), 1 권역 이름("동쪽 해안"), 2 설명
  String regionText(Region r, Lang lang, int index) => (_regionText[r]?[lang] ?? _regionText[r]![Lang.ko]!)[index];

  CrewLine crew(Lang lang, String id) => (_crewText[lang] ?? _crewText[Lang.ko]!)[id]!;

  /// 바닷속 친구 이름 하나를 그 언어로. 표에 없으면 받은 한국어 이름 그대로(빈칸이 되지 않게).
  String seaName(String name, Lang lang) => seaNameText[name]?.of(lang) ?? name;

  /// 금어기 퀴즈 이름. 한국어는 '구쟁기(소라)', 다른 언어는 'Turban shell (gujaengi)' 처럼 뜻을 먼저(웹 closedSeasonName).
  String closedSeasonName(String name, String? localName, Lang lang) {
    if (localName == null) return seaName(name, lang);
    return lang == Lang.ko ? '$localName($name)' : '${seaName(name, lang)} (${seaName(localName, lang)})';
  }

  List<String> storyCaptions(String id, Lang lang) => _storyCaptions[id]?[lang] ?? _storyCaptions[id]![Lang.ko]!;

  static Map<String, Localized> _localizedMap(Object? json) => {
        for (final e in (json as Map<String, dynamic>).entries) e.key: Localized.fromJson(e.value),
      };

  static Map<String, IconText> _iconTextMap(Object? json) => {
        for (final e in (json as Map<String, dynamic>).entries)
          e.key: IconText(
            icon: (e.value as Map)['icon'] as String,
            name: Localized.fromJson((e.value as Map)['name']),
            hint: (e.value as Map)['hint'] == null ? null : Localized.fromJson((e.value as Map)['hint']),
          ),
      };
}
