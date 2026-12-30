#!/usr/bin/env python3
"""Upload an episode through YouTube Studio in the human's own Chrome.

  youtube.py check   <slug>   read publish.md and the tray, try the upload page; sends nothing
  youtube.py upload  <slug>   send the video, save it as private
  youtube.py fill    <slug>   put publish.md's metadata on the video, save
  youtube.py verify  <slug>   compare what YouTube saved with publish.md
  youtube.py publish <slug>   verify, then make it public

Needs the `chrome` skill, Studio in Korean, and ffmpeg. Stops at the first
thing that isn't as expected and leaves its tab open to look at. One run at a
time.
"""
import base64
import fcntl
import hashlib
import json
import re
import subprocess
import sys
import tempfile
import time
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
CHROME = Path.home() / ".claude/skills/chrome/scripts/chrome.sh"
CHANNEL_ID, CHANNEL_NAME = "UCQyrXQkYvmwkQ2W8oaQEy1w", "루트와이"
# docs/channel.md → Upload defaults
DEFAULT_TAGS = ["루트와이", "수학", "과학"]
RADIOS = {  # publish.md label: (radio for No, radio for Yes)
    "Audience": ("VIDEO_MADE_FOR_KIDS_NOT_MFK", "VIDEO_MADE_FOR_KIDS_MFK"),
    "Paid promotion": ("VIDEO_PAID_PRODUCT_PLACEMENT_NO", "VIDEO_PAID_PRODUCT_PLACEMENT_NOTIFY"),
    "Altered or synthetic content": ("VIDEO_HAS_ALTERED_CONTENT_NO", "VIDEO_HAS_ALTERED_CONTENT_YES"),
}

VIDEO_LINK = r"(?:youtube\.com/shorts/|youtu\.be/|[?&]v=)([\w-]{11})"

HELPERS = r"""
const S = ms => new Promise(r => setTimeout(r, ms));
const vis = e => !!(e && (e.offsetWidth || e.offsetHeight));
const press = e => (e.querySelector("button") || e).click();
const until = async (what, f, ms = 20000) => { const end = Date.now() + ms;
  for (;;) { const v = f(); if (v) return v; if (Date.now() > end) throw new Error("timed out: " + what + (document.hidden ? " (the tab was in the background; Studio doesn't open its menus there)" : "")); await S(200); } };
const text = e => e.innerText.replace(/\u00a0/g, " ").trim();
const type = async (box, value) => { box.focus(); const r = document.createRange(); r.selectNodeContents(box);
  const s = getSelection(); s.removeAllRanges(); s.addRange(r); document.execCommand("insertText", false, value);
  await S(600); box.blur(); await S(300); if (text(box) !== value) throw new Error("field reads: " + text(box).slice(0, 200)); };
const drop = (input, bytes, name, mime) => { const d = new DataTransfer(); d.items.add(new File([bytes], name, {type: mime}));
  input.files = d.files; input.dispatchEvent(new Event("change", {bubbles: true})); };
const visibility = () => text(document.querySelector("ytcp-video-metadata-visibility")).split("\n").pop().trim();
const radio = n => document.querySelector(`tp-yt-paper-radio-button[name=${n}]`);
const save = async () => { const b = await until("save button", () => [...document.querySelectorAll("ytcp-button#save, #save-button")].filter(e => !e.closest("tp-yt-paper-dialog")).find(vis));
  if (b.getAttribute("aria-disabled") === "true") return "nothing to save";
  press(b); await until("save to finish", () => b.getAttribute("aria-disabled") === "true"); return "saved"; };
"""


def fail(message):
    sys.exit(f"youtube.py: {message}")


class Episode:
    def __init__(self, slug):
        self.slug = slug
        self.dir = ROOT / "episodes" / slug
        self.video = ROOT / "publish" / f"{slug}.mp4"
        self.thumb = ROOT / "publish" / f"{slug}.thumb.png"
        # {"id": null until YouTube gives one, "sha256": of the video sent, "thumb": of the thumbnail once verified}
        self.record = ROOT / "publish" / f"{slug}.upload.json"
        path = self.dir / "publish.md"
        if not path.is_file():
            fail(f"no {path.relative_to(ROOT)}")
        # Notes below the rule may quote the same labels.
        md = path.read_text(encoding="utf-8")
        head, _, self.answers = md.partition("\n## When uploading\n")
        self.answers = self.answers.partition("\n---")[0]
        published = re.search(r"^Published: (\S+)", md, re.M)
        self.published = published and published.group(1)

        def block(name):
            m = re.search(rf"^## {name}\n```\n(.*?)\n```", head, re.S | re.M)
            return m.group(1).strip() if m else fail(f"publish.md has no {name} block")

        self.title, self.description = block("Title"), block("Description")
        self.tags = [t.strip() for t in block("Tags").split(",") if t.strip()]
        playlist = self.answer("Playlist")
        self.playlist = None if playlist.startswith("none") else playlist.split(" (")[0].strip()
        self.new_playlist = "(new" in playlist
        self.radios = {}
        for label, (no, yes) in RADIOS.items():
            word = re.match(r"(No|Yes)\b", self.answer(label))
            if not word:
                fail(f'publish.md: "{label}" must start with Yes or No')
            self.radios[label] = no if word.group(1) == "No" else yes

    def answer(self, label):
        m = re.search(rf"^- {re.escape(label)}: (.+)$", self.answers, re.M)
        return m.group(1).strip() if m else fail(f'publish.md has no "- {label}: ..." line under When uploading')

    def problems(self):
        out = []
        for path in (self.video, self.thumb):
            if not path.is_file():
                out.append(f"missing {path.relative_to(ROOT)}")
        render = self.dir / "render.mp4"
        if not render.is_file():
            out.append("no render.mp4 to check the tray's video against")
        elif self.video.is_file() and digest(self.video) != digest(render):
            out.append("publish/ holds a different cut than the episode's render.mp4")
        if len(self.title) > 100 or "\n" in self.title:
            out.append("title must be one line of at most 100 characters")
        if len(self.description.encode()) > 5000:
            out.append("description is over 5000 bytes")
        if re.search("[<>]", self.title + self.description):
            out.append("YouTube rejects < and > in the title and description")
        if self.published:
            out.append(f"already published: {self.published}")
        elif self.record.is_file():
            out.append(f"already sent to YouTube, maybe only partly: see {self.record.relative_to(ROOT)} and Studio's content list")
        return out

    def video_id(self):
        """The ID of this episode's video, once its cut is known to be the tray's."""
        if self.record.is_file():
            sent = json.loads(self.record.read_text())
            if not sent["id"]:
                fail("an upload was started but its ID never arrived; look in Studio's content list (SKILL.md, When it stops)")
            if not self.video.is_file():
                fail(f"missing {self.video.relative_to(ROOT)}; copy it back from render.mp4 or the GitHub release")
            if digest(self.video) != sent["sha256"]:
                fail("the video on YouTube is not the cut in publish/ (SKILL.md, When it stops)")
            return sent["id"]
        m = re.search(VIDEO_LINK, self.published or "")
        return m.group(1) if m else fail("not uploaded yet")

    def thumb_recorded(self):
        """False when the tray's thumbnail isn't the one last sent. Episodes uploaded by hand have no record."""
        return not self.record.is_file() or json.loads(self.record.read_text()).get("thumb") == digest(self.thumb)

    def record_thumb(self):
        if self.record.is_file():
            sent = json.loads(self.record.read_text())
            self.record.write_text(json.dumps(sent | {"thumb": digest(self.thumb)}) + "\n")


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def chrome(*args, code=None):
    r = subprocess.run([CHROME, *args], input=code, text=True, capture_output=True)
    if r.returncode:
        fail(r.stderr.strip() or f"chrome.sh {args[0]} failed")
    return r.stdout.strip()


class Tab:
    """A tab of our own, in the window that already has YouTube Studio open."""

    def __init__(self, url):
        rows = [line.split("\t") for line in chrome("tabs").splitlines()]
        window = next((r[1] for r in rows if r[2].startswith("https://studio.youtube.com/")), None)
        if not window:
            fail(f"open YouTube Studio for {CHANNEL_NAME} in Chrome first")
        self.id = chrome("open", "-w", window, url)
        self.js('if (!location.href.startsWith(url)) throw new Error("wrong page: " + location.href);', url=url)
        home = self.js('return (await until("Studio menu", () => document.querySelector("a#home-button[href*=channel]"))).getAttribute("href");')
        if home != f"/channel/{CHANNEL_ID}":
            fail(f"this window is signed in to another channel ({home}), not {CHANNEL_NAME}")

    def js(self, body, **values):
        consts = "".join(f"const {k} = {json.dumps(v)};\n" for k, v in values.items())
        out = chrome("js", "-t", self.id, code=f"(async () => {{ {HELPERS}\n{consts}\nreturn JSON.stringify(await (async () => {{ {body} }})() ?? null); }})()")
        return json.loads(out)

    def load(self, path):
        """Put a file's bytes on window.__file, checked against the original."""
        raw = path.read_bytes()
        encoded = base64.b64encode(raw).decode()
        self.js("window.__parts = [];")
        for i in range(0, len(encoded), 1_000_000):
            self.js("window.__parts.push(part);", part=encoded[i : i + 1_000_000])
        got = self.js("""const bin = atob(window.__parts.join("")); window.__parts = null;
            window.__file = Uint8Array.from(bin, c => c.charCodeAt(0));
            const h = await crypto.subtle.digest("SHA-256", window.__file);
            return [...new Uint8Array(h)].map(x => x.toString(16).padStart(2, "0")).join("");""")
        if got != hashlib.sha256(raw).hexdigest():
            fail(f"{path.name} arrived in the page damaged")

    def close(self):
        chrome("close", "-t", self.id)


def upload_page():
    tab = Tab(f"https://studio.youtube.com/channel/{CHANNEL_ID}/videos/upload?d=ud")
    tab.js('await until("upload dialog", () => document.querySelector("ytcp-uploads-dialog input[type=file]"));')
    return tab


def edit_page(ep):
    tab = Tab(f"https://studio.youtube.com/video/{ep.video_id()}/edit")
    # The file name ties the video to the episode: a wrong ID would overwrite another live one.
    tab.js("""const shown = await until("file name", () => (document.querySelector("ytcp-video-info")?.innerText.match(/파일 이름\\s*\\n\\s*(\\S[^\\n]*)/) || [])[1]);
        if (shown.trim() !== file) throw new Error(`this video was uploaded from ${shown}, not ${file}`);
        await until("details form", () => { const b = document.querySelector("#title-textarea #textbox"); return b && text(b); }); await S(1000);
        if (!vis(radio("VIDEO_HAS_ALTERED_CONTENT_NO"))) press(await until("show more", () => document.querySelector("#toggle-button")));
        await until("all options", () => vis(radio("VIDEO_HAS_ALTERED_CONTENT_NO")));""", file=ep.video.name)
    return tab


def check(ep):
    print(f"Channel:     {CHANNEL_NAME}\nTitle:       {ep.title}\nPlaylist:    {ep.playlist or 'none'}{' (new, public)' if ep.new_playlist else ''}")
    for label in RADIOS:
        print(f"{label}: {ep.answer(label)}")
    print(f"Tags:        {', '.join(DEFAULT_TAGS + ep.tags)}\nDescription:\n{ep.description}\n")
    problems = ep.problems()
    for p in problems:
        print(f"PROBLEM: {p}")
    if ep.video.is_file():
        tab = upload_page()
        tab.load(ep.video)
        tab.close()
        print("The upload page works and the video reaches it intact. Nothing was sent.")
    if problems:
        sys.exit(1)


def upload(ep):
    if problems := ep.problems():
        fail("; ".join(problems))
    tab = upload_page()
    tab.load(ep.video)
    # Recorded before the first byte leaves, so no failure can lead to a second upload.
    sent = {"id": None, "sha256": digest(ep.video)}
    ep.record.write_text(json.dumps(sent) + "\n")
    tab.js('drop(document.querySelector("ytcp-uploads-dialog input[type=file]"), window.__file, name, "video/mp4");', name=ep.video.name)

    dialog = 'return {text: text(document.querySelector("ytcp-uploads-dialog")), links: [...document.querySelectorAll("ytcp-uploads-dialog a[href]")].map(a => a.href)};'

    def wait_for(what, found, seconds, required=True):
        deadline = time.time() + seconds
        while True:
            state = tab.js(dialog)
            foot = " ".join(state["text"].split("\n")[-4:])
            if re.search("실패|중단|오류", foot):
                fail(f"YouTube says: {foot}")
            if result := found(state, foot):
                return result
            if time.time() > deadline:
                if not required:
                    return f"no clear answer on {what}: {foot}"
                fail(f"timed out waiting for {what}: {foot}")
            time.sleep(2)

    sent["id"] = wait_for("the video link", lambda state, _: next((m.group(1) for a in state["links"] if (m := re.search(VIDEO_LINK, a))), None), 600)
    ep.record.write_text(json.dumps(sent) + "\n")
    print(f"Uploading as {sent['id']}", flush=True)
    # Closing the tab earlier would cut the transfer off.
    wait_for("the transfer to finish", lambda _, foot: "업로드 중" not in foot and re.search("업로드 완료|까지 처리|검사가 완료", foot), 1800)
    tab.js("""const d = document.querySelector("ytcp-uploads-dialog"); const last = () => vis(d.querySelector("#done-button"));
        for (let i = 0; i < 5 && !last(); i++) { press(d.querySelector("#next-button")); await S(1500); }
        const r = await until("private option", () => [...d.querySelectorAll("tp-yt-paper-radio-button[name=PRIVATE]")].find(vis));
        if (r.getAttribute("aria-checked") !== "true") { r.click(); await S(500); }
        if (r.getAttribute("aria-checked") !== "true") throw new Error("could not select private");""")
    checks = wait_for("the copyright check", lambda _, foot: foot if "검사가 완료" in foot else None, 180, required=False)
    tab.js("""const d = document.querySelector("ytcp-uploads-dialog"); press(d.querySelector("#done-button"));
        await until("the dialog to close", () => !vis(d.querySelector("#done-button")));""")
    require_visibility(ep, "비공개")
    tab.close()
    print(f"Saved as private: https://studio.youtube.com/video/{sent['id']}/edit\nYouTube: {checks}")


def require_visibility(ep, wanted):
    """Read it from a freshly loaded page: Studio's save button says nothing about what was stored."""
    tab = edit_page(ep)
    # A fresh page can show the old visibility for a moment (008).
    if (now := tab.js("for (let i = 0; i < 50 && visibility() !== wanted; i++) await S(200); return visibility();", wanted=wanted)) != wanted:
        fail(f"visibility is {now!r}, expected {wanted!r}")
    tab.close()


def set_playlist(tab, ep):
    if tab.js('return text(document.querySelector("ytcp-video-metadata-playlists"));') == (ep.playlist or "선택"):
        return
    tab.js("""const t0 = performance.now(); const t = document.querySelector("ytcp-video-metadata-playlists").querySelector("ytcp-dropdown-trigger, ytcp-text-dropdown-trigger");
        (t.querySelector("[role=button], button") || t).click();
        const picker = await until("playlist picker", () => [...document.querySelectorAll("ytcp-playlist-dialog tp-yt-paper-dialog")].find(vis));
        const rows = () => [...picker.querySelectorAll("ytcp-checkbox-lit")].map(c => ({name: text(c.closest("label, li") || c), box: c.querySelector("[role=checkbox]")}));
        // Lists load late; one that isn't there yet would be created a second time.
        for (let seen = 0, same = 0; same < 10;) { await S(200); const n = rows().length; same = n && n === seen ? same + 1 : 0; seen = n; if (performance.now() - t0 > 20000) throw new Error("playlists did not load"); }
        const on = r => r.box.getAttribute("aria-checked") === "true";
        if (name && !rows().some(r => r.name === name)) {
          if (!create) throw new Error(`no playlist "${name}"; there are: ` + rows().map(r => r.name).join(", "));
          press([...picker.querySelectorAll(".new-playlist-button")].find(vis));
          (await until("new playlist menu", () => [...document.querySelectorAll("tp-yt-paper-item[test-id=new_playlist]")].find(vis))).click();
          const d = await until("new playlist form", () => [...document.querySelectorAll("ytcp-playlist-creation-dialog")].find(vis)); await S(800);
          if (!/공개 상태\\n+공개\\n/.test(d.innerText)) throw new Error("new playlist would not be public");
          await type(d.querySelector("#textbox"), name);
          press(await until("create button", () => [...d.querySelectorAll("#create-button")].find(b => vis(b) && b.getAttribute("aria-disabled") === "false")));
          // The form's outer element keeps its size once closed; its button doesn't.
          await until("the new playlist", () => ![...d.querySelectorAll("#create-button")].some(vis) && rows().some(r => r.name === name)); await S(800);
        }
        for (const r of rows()) if (on(r) !== (r.name === name)) { r.box.click(); await S(300); }
        const chosen = rows().filter(on).map(r => r.name).join(", ");
        if (chosen !== (name || "")) throw new Error("playlists selected: " + chosen);
        press([...picker.querySelectorAll(".done-button")].find(vis)); await S(800);""", name=ep.playlist, create=ep.new_playlist)


def fill(ep):
    need_thumb(ep)
    tab = edit_page(ep)
    tab.js("""for (const [box, value] of [["#title-textarea", title], ["#description-textarea", description]]) {
          const b = document.querySelector(box + " #textbox"); if (text(b) !== value) await type(b, value); }
        for (const n of radios) { const r = radio(n); if (!r) throw new Error("no option " + n);
          if (r.getAttribute("aria-checked") !== "true") { r.click(); await S(300); } }
        const have = [...document.querySelectorAll("#tags-container ytcp-chip")].map(text); const add = tags.filter(t => !have.includes(t));
        if (add.length) { const i = document.querySelector("#tags-container input#text-input"); i.focus(); i.value = add.join(",") + ",";
          i.dispatchEvent(new Event("input", {bubbles: true}));
          for (const k of ["keydown", "keypress", "keyup"]) i.dispatchEvent(new KeyboardEvent(k, {key: "Enter", code: "Enter", keyCode: 13, which: 13, bubbles: true, cancelable: true}));
          await S(800); }""",
        title=ep.title, description=ep.description, radios=list(ep.radios.values()), tags=DEFAULT_TAGS + ep.tags)
    new_thumb = not (ep.thumb_recorded() and thumb_ok(tab, ep)[0])
    if new_thumb:
        tab.load(ep.thumb)
        tab.js("""const src = () => [...document.querySelectorAll("ytcp-thumbnail-uploader img")].find(x => x.naturalWidth)?.src; const before = src();
            drop(await until("thumbnail input", () => document.querySelector("ytcp-thumbnail-uploader input[type=file]"), 5000), window.__file, name, "image/png");
            await until("new thumbnail", () => src() && src() !== before && document.querySelector("ytcp-thumbnail-uploader").className.includes("Selected"));""", name=ep.thumb.name)
    set_playlist(tab, ep)
    print(saved := tab.js("return await save();"))
    if new_thumb and saved != "saved":
        fail("the new thumbnail was not saved")
    tab.close()
    verify(ep, thumb_sent=True)
    ep.record_thumb()


# On four published episodes the right thumbnail scored 3.2-3.9 and other scenes 11.6 up.
THUMB_LIMIT = 6


def need_thumb(ep):
    if not ep.thumb.is_file():
        fail(f"missing {ep.thumb.relative_to(ROOT)}; for an old episode, download it from its GitHub release")


def thumb_ok(tab, ep):
    """Whether the saved thumbnail is ours, and the largest difference found (None: no custom one).

    Compares 5x5 tiles, since one mean over a mostly dark frame hides a changed drawing.
    One changed digit still passes, which is why the file sent is recorded too.
    """
    data = tab.js("""if (!document.querySelector("ytcp-thumbnail-uploader").className.includes("Selected")) return null;
        const find = () => [...document.querySelectorAll("ytcp-thumbnail-uploader img")].find(x => x.naturalWidth);
        const i = await until("", find, 5000).catch(() => null); if (!i) return null;
        const b = await (await fetch(i.src)).blob(); return await new Promise(ok => { const f = new FileReader(); f.onload = () => ok(f.result.split(",")[1]); f.readAsDataURL(b); });""")
    if not data:
        return False, None
    width, height, size = 45, 80, 5

    def pixels(path, crop):
        r = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-vf", f"{crop},scale={width}:{height}:flags=area", "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True)
        return r.stdout if r.returncode == 0 else fail(f"ffmpeg: {r.stderr.decode().strip()}")

    with tempfile.NamedTemporaryFile(suffix=".jpg") as f:
        f.write(base64.b64decode(data))
        f.flush()
        # Studio puts the vertical picture in the middle of a 4:3 one, half a pixel off
        # the grid: hence the doubled size, and the 10 px margin that drops its edges.
        saved = pixels(f.name, "scale=1280:960,crop=520:940:380:10")
    ours = pixels(ep.thumb, "scale=540:960,crop=520:940:10:10")

    def tile(top, left):
        at = [(y * width + x) * 3 + c for y in range(top, top + size) for x in range(left, left + size) for c in range(3)]
        return sum(abs(saved[i] - ours[i]) for i in at) / len(at)

    worst = max(tile(y, x) for y in range(0, height, size) for x in range(0, width, size))
    return worst <= THUMB_LIMIT, worst


def verify(ep, thumb_sent=False):
    """Reload the video's page and compare. Returns its visibility."""
    need_thumb(ep)
    tab = edit_page(ep)
    got = tab.js("""const v = s => text(document.querySelector(s));
        return {title: v("#title-textarea #textbox"), description: v("#description-textarea #textbox"), playlist: v("ytcp-video-metadata-playlists"), visibility: visibility(),
          tags: [...document.querySelectorAll("#tags-container ytcp-chip")].map(text),
          radios: Object.fromEntries(Object.entries(radios).map(([k, n]) => [k, radio(n)?.getAttribute("aria-checked") === "true"]))};""", radios=ep.radios)
    same_thumb, diff = thumb_ok(tab, ep)
    results = {
        "title": got["title"] == ep.title,
        "description": got["description"] == ep.description,
        "tags": sorted(got["tags"]) == sorted(DEFAULT_TAGS + ep.tags),
        "playlist": got["playlist"] == (ep.playlist or "선택"),
        "thumbnail": same_thumb and (thumb_sent or ep.thumb_recorded()),
        **got["radios"],
    }
    for name, ok in results.items():
        print(f"{'ok  ' if ok else 'DIFF'} {name}" + (f" (difference {diff:.1f})" if name == "thumbnail" and diff is not None else ""))
    print(f"Visibility: {got['visibility']}")
    if not all(results.values()):
        fail("YouTube doesn't match publish.md; the tab is left open")
    tab.close()
    return got["visibility"]


def publish(ep):
    state = verify(ep)
    if state == "비공개":
        tab = edit_page(ep)
        tab.js("""if (!document.querySelector("#badge-hd")?.className.includes("BadgeHdProcessed")) throw new Error("YouTube is still processing the HD version; try again in a few minutes");
            document.querySelector("ytcp-video-metadata-visibility").querySelector("#select-button, ytcp-dropdown-trigger, [role=button], button").click();
            const r = await until("public option", () => [...document.querySelectorAll("tp-yt-paper-radio-button[name=PUBLIC]")].find(vis)); r.click(); await S(800);
            if (r.getAttribute("aria-checked") !== "true") throw new Error("could not select public");
            press([...r.closest("ytcp-video-visibility-edit-popup, tp-yt-paper-dialog").querySelectorAll("#save-button")].find(vis)); await S(1200);
            if (await save() !== "saved") throw new Error("the change to public was not saved");""")
        require_visibility(ep, "공개")
        tab.close()
    elif state != "공개":
        fail(f"visibility is {state!r}, expected 비공개")
    video = ep.video_id()
    url = f"https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v={video}"
    for _ in range(10):
        try:
            with urllib.request.urlopen(url, timeout=10) as r:
                print(f"Public as \"{json.load(r)['title']}\"\nhttps://youtube.com/shorts/{video}")
                return
        except OSError:
            time.sleep(3)
    fail("saved as public, but YouTube doesn't show it to signed-out viewers yet")


COMMANDS = {"check": check, "upload": upload, "fill": fill, "verify": verify, "publish": publish}

if __name__ == "__main__":
    if len(sys.argv) != 3 or sys.argv[1] not in COMMANDS:
        sys.exit(__doc__)
    lock = open(__file__)
    try:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except BlockingIOError:
        fail("another run is still going")
    COMMANDS[sys.argv[1]](Episode(sys.argv[2]))
