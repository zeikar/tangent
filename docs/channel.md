# Channel

Channel-wide settings, and the rules the publish step follows for each
episode. Channels:

- [루트와이 (√y, "root why")](https://www.youtube.com/channel/UCQyrXQkYvmwkQ2W8oaQEy1w)
  (`@루트와이`): Korean. Every episode is published here, and everything below
  applies to it.
- [Root Why](https://www.youtube.com/channel/UCPf5uD3ktXORf20cHAnGRtA)
  (`@sqrtwhy`): English, created 2026-09-26 and held for English versions
  (decisions.md → Language). Nothing uploaded yet; its settings go here when
  English versions start. Same avatar and watermark; banner is `BannerEn`.
  `@rootwhy` belongs to an unrelated channel with a similar premise, and a
  spoken "root why" typed without the `-` or `_` lands there, hence `sqrtwhy`.

## Channel settings (YouTube Studio → Settings → Channel)

Set once by hand. The Korean channel's Studio runs in Korean, so labels and
options carry their Korean UI text in parentheses.

- **Keywords** (Basic info; 키워드, 기본 정보):
  ```
  수학 과학 공학 원리 수학원리 과학원리 수학상식 과학상식 일상속수학 수학쇼츠 과학쇼츠 시각화 애니메이션 루트와이 √y math science explained
  ```
- **Country** (국가): South Korea (대한민국)
- **Audience** (Advanced settings; 시청자층, 고급 설정): No, it's not made
  for kids (아니요, 아동용 채널이 아닙니다). Aimed at teens and adults.

## Upload defaults (YouTube Studio → Settings → Upload defaults)

These pre-fill every upload, so an episode only needs its title,
description, tags, thumbnail, and playlist.

| Field | Value | Why |
| ----- | ----- | --- |
| Title, description (제목, 설명) | (empty) | Per episode |
| Visibility (공개 상태) | Private (비공개) | A last look before it goes public |
| Tags (태그) | 루트와이, 수학, 과학 | Channel-wide; episode tags are added |
| Category (카테고리) | Education (교육) | Concept explainers (Science & Technology, 과학기술, would also be accurate) |
| License (라이선스) | Standard YouTube License (표준 YouTube 라이선스) | Episode content is all rights reserved (README → License) |
| Allow embedding (퍼가기 허용) | Yes (예) | |
| Video language; title and description language (동영상 언어, 제목 및 설명 언어) | Korean (한국어) | Korean first (decisions.md → Language) |
| Comments (댓글) | On, holding potentially inappropriate comments for review (사용, 부적절할 수 있는 댓글은 검토를 위해 보류) | |
| Show like count (좋아요 수 표시) | Yes (예) | |

Three per-video answers the defaults don't cover: Audience, "No, it's not made
for kids" (시청자층, "아니요, 아동용이 아닙니다"); Paid promotion, "No" (유료
프로모션, "아니요"); and Altered or synthetic content, "No" (변경되거나 합성된
콘텐츠, "아니요"; labelled AI 사용 in Studio as of 2026-12-27; below).

## AI disclosure

YouTube requires disclosure only for realistic content made or meaningfully
altered with AI: a real person appearing to say or do something they didn't,
altered footage of a real event or place, or a realistic scene that didn't
happen. Its own examples list AI-generated music as requiring disclosure, and
fully animated video and production help (scripts, thumbnails, titles) as not
requiring it
([YouTube Help](https://support.google.com/youtube/answer/14328491?hl=en),
checked 2026-09-25).

Our episodes use a stock synthetic voice (not a real person's) over
code-rendered animation, so the answer is No (아니요), from 004 on
(2026-10-04). Gemini TTS embeds a SynthID watermark in every clip
([Google DeepMind](https://deepmind.google/models/gemini-audio/)), and since
2026-05-27 YouTube labels content its systems detect as AI even when the
creator answered No
([YouTube Blog](https://blog.youtube/news-and-events/improving-ai-labels-viewers-creators/)),
so the episodes carry an AI label either way. Where it shows depends on the
answer:

- **No (001, 002):** YouTube's own label, inside the expanded description.
- **Yes (003):** the answer says the video is realistic synthetic content,
  and on Shorts the label sits over the video itself (too blatant for the
  human, 2026-10-04; the blog: Shorts get "an overlay on the
  video itself", non-realistic content the expanded description).

003 answered Yes (2026-09-29) for fear that answering No while YouTube
detects AI every time would read as not disclosing, which the help page
warns can bring penalties. But the penalties are for content that requires
disclosure, and by the help page's own examples ours doesn't; the detected
label still tells viewers the voice is AI. Switching TTS engines to avoid
the label isn't a reason to switch: the voice would still be AI. The
description doesn't mention the TTS voice; the label covers it.

## Uploading by API

Not used yet. Videos uploaded through `videos.insert` from an API project
that hasn't passed YouTube's audit are locked private, can't be made public,
and can't be appealed; they must be re-uploaded
([docs](https://developers.google.com/youtube/v3/docs/videos/insert),
[help](https://support.google.com/youtube/answer/7300965?hl=en)). The
`upload` skill drives Studio in the human's Chrome instead (since 007). If
Studio's pages change too often for it, the next cheapest path is to upload
the file in Studio and fill the metadata with `videos.update`, which the lock
doesn't affect.

## Per-episode metadata

- **Title:** under ~40 characters (Shorts truncate), containing the words
  someone would search for, posed in terms the viewer already knows. Never
  put the answer in the title, and don't presuppose a fact most viewers don't
  know: start from something they have seen. Avoid "~의 비밀" (dated,
  over-promises). For 001: "A4 용지는 왜 하필 210×297일까?" (numbers everyone
  has seen), not "A4 용지는 왜 1:√2일까?" (gives the answer), "A4 용지는 왜
  반으로 접어도 모양이 똑같을까?" (assumes a property few know), or "A4 용지
  비율의 비밀" (clumsy). The description's three hashtags follow the question
  at the end of the title (the human's call, 2026-10-11, from 006 on); the
  ~40 characters are for the question, so truncation cuts hashtags first.
- **Description:** first two lines show the phenomenon, not the answer; then
  the key math or reasoning in plain text, variables defined; decimals
  written so they don't read as exact (297 ÷ 210 ≈ 1.41429 next to √2 ≈
  1.41421, not "1.414…"). Then 출처 (sources), kept compact (the
  human's call, 2026-09-28): the one best source per claim the video relies
  on, primary over secondary, a few in all; only sources that were actually
  read (a standard we couldn't open is named in the body, not cited; a
  standard read through a preview is cited with that note), each source a
  "- " line (no middle dot; wording per `docs/korean.md`, since 2026-09-28,
  so 001 and 002 as uploaded still use ·). YouTube rejects < and > in titles
  and descriptions, so a source name containing them is described instead. Then three hashtags. They also end the title, and the first three show above
  it, so they follow the title's rule too: no answer (001 uses #용지규격, not
  #루트2).
- **Tags:** the topic's search terms in Korean and English, spaced and
  unspaced (A4 용지, A4용지); nothing the video doesn't show and never other
  channels' names. The channel-wide tags come from the upload defaults. Tags
  matter little for discovery.
- **Playlists:** by theme. Current: `일상 속 수학` (math in everyday
  objects), `우주 이야기` (space and astronomy, opened with 002 since the
  next space topic was already shelved; the human's pick, 2026-09-28),
  `빛 이야기` (light: reflection and color, opened with 003 before a second
  episode was lined up, since magenta and graphite vs. diamond are open
  light topics; the human's pick, 2026-09-30, since it can change later),
  `집합론` (set theory: the sizes of infinite sets, opened with 005 since
  the uncountable episode was lined up; the human's pick over 무한 이야기,
  무한의 크기 and 상상 속 수학, 2026-10-05, as the accurate field name),
  `정수론` (number theory, opened with 006 since 1/3 in base 12 is lined up;
  the human's pick over 수열, 2026-10-11, a field name like 집합론),
  `전기 이야기` (electricity, opened with 007 before a second episode was
  lined up; the human wanted an electricity list, 2026-12-27),
  `온도 이야기` (heat and temperature, opened with 008 before a second
  episode was lined up; the human's pick, 2026-12-30). Add
  a theme playlist when a second episode shares a theme, or with the first
  when another in that theme is already lined up; otherwise an episode
  whose theme has no playlist goes in none, and publish.md names its theme
  in the notes.
- **Thumbnail:** a frame that shows the subject and the title's question, not
  the answer, holding for at least ~1 s. The `upload` skill uploads the exact
  PNG in Studio; the time range is for picking the frame by hand if that
  ever fails.

## `publish.md` format

Copy-ready: every field the uploader pastes is alone in its own code block, in
upload order, and nothing else is inside those blocks. Notes for us (reasons,
the claim map) go below a rule at the end. The `upload` skill reads the three
blocks and the Playlist, Audience, Paid promotion and Altered lines, so keep
their labels, and start the last three with Yes or No.

````markdown
# <NNN> · <title>

Published: <YouTube URL> (<date>)   ← added after upload

Video: `publish/<slug>.mp4` · Thumbnail: `publish/<slug>.thumb.png`

## Title
```
<title> #<hashtag> #<hashtag> #<hashtag>
```

## Description
```
<description>
```

## Tags
```
<comma-separated tags>
```

## When uploading
- Thumbnail: <m:ss.s> (anywhere in <start>–<end> s), <what it shows>
- Playlist: <playlist>, `<playlist> (new: create it with this upload)`, or none
- Audience: No, it's not made for kids (아니요, 아동용이 아닙니다)
- Paid promotion: No (아니요)
- Altered or synthetic content: No (아니요)
- Everything else: the upload defaults

---

## Notes (not for upload)
- Line by line: <line → claim IDs>
- <why this title / thumbnail, anything unusual>
````
