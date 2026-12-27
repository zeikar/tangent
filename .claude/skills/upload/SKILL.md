---
name: upload
description: This skill should be used when the user asks to upload a tangent episode to YouTube, publish it, or fix its metadata there ("업로드해줘", "유튜브에 올려줘", "007 공개해줘", "upload 008"). It drives YouTube Studio in the user's own Chrome, from the approved publish.md and the publish/ tray, and is stage 10 of the episode runbook.
---

# Upload to YouTube

`scripts/youtube.py` uploads an episode through YouTube Studio with the
global `chrome` skill, so it needs no API project (docs/channel.md →
Uploading by API). Everything it enters comes from the episode's
`publish.md`; to change a field, change it there first.

Before starting: the final checkpoint is in `checkpoints.md`, and YouTube
Studio is open in Chrome on the Korean channel (루트와이), in Korean.

## Steps

Run from the repo root, `Y=.claude/skills/upload/scripts/youtube.py`:

1. `python3 $Y check <slug>` prints all that would go out and tries the
   upload page without sending anything. Fix every `PROBLEM`.
2. 🛑 Show the human the title, the description's first two lines, playlist
   (say so when it's new: it's created public), and the three answers
   (audience, paid promotion, AI), and ask to upload it as private. An
   approved cut is not yet a yes to uploading.
3. `python3 $Y upload <slug>` sends the video and saves it as **private**.
   Run it in the background: it can wait up to 45 minutes on a slow
   connection, and killing it midway leaves a partial upload. What was sent
   goes to `publish/<slug>.upload.json`, which stops a second upload.
4. `python3 $Y fill <slug>` enters the metadata, saves, reloads the page and
   compares every field and the thumbnail with `publish.md`. A new playlist
   becomes public here, empty to viewers until the video is.
5. 🛑 Give the human the Studio link to look at, with what YouTube's
   copyright check said, and ask to make it public.
6. `python3 $Y publish <slug>` compares once more, makes it public, and
   confirms it from outside the account. It refuses while YouTube is still
   processing the HD version.
7. Add the link to `publish.md` and the release notes (episode runbook,
   stage 10).

Run one command at a time, with nothing else opening Chrome tabs: tabs opened
at the same moment get each other's ids. The script refuses a second run of
itself, and any video whose file name isn't `<slug>.mp4`.

After a metadata change, before or after publishing: edit `publish.md`, ask
the human, run `fill`. It enters only what differs. It never removes tags;
`verify` reports extra ones. 001–006 need a `Paid promotion` line in
`publish.md` first, and 001, 002 and 004 their thumbnail from the GitHub
release. They and 007 have no `.upload.json`, so a small thumbnail edit on
them goes unnoticed: have the human look in Studio.

## When it stops

It stops at the first unexpected thing and leaves its tab open. Read the
message, look at that page with the `chrome` skill, and fix the script when
Studio's page has changed; don't click around the problem by hand.

- **`upload` stopped:** never just run it again. Its tab may still be sending:
  let that finish or close the tab, reload Studio's content list, and look for
  the video or a draft.
  - It's there and plays: have the human finish the draft as private in
    Studio, put its ID in `publish/<slug>.upload.json` if that says `null`,
    and go on with `fill`.
  - It's there but was cut off or failed to process: the human deletes it.
    Then delete the `.upload.json` and upload again.
  - It isn't there after the reload, and the human agrees: delete the
    `.upload.json`, then upload.
- **The video on YouTube is not the cut in `publish/`:** the cut changed after
  the upload. YouTube can't swap a video's file. If it's still private, the
  human deletes it, then delete the `.upload.json` and upload again. Never
  delete a published video over this: put its own cut back in the tray, or
  ask the human.
- **`no playlist "…"`:** the name is wrong, or it's new: mark it
  `(new: create it with this upload)` in `publish.md` once the human has
  picked the name.

`fill`, `verify` and `publish` are safe to run again.

`check` and `verify` have run against the real pages (007, 2026-12-27);
`fill` only with nothing to change, or with saving switched off. `upload`,
`publish`, saving, sending a thumbnail and creating a playlist did the same
steps by hand for 007 but first run as this script with the next episode:
watch them, then drop this paragraph.
