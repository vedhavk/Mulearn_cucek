"""Import public feed posts and reels from an extracted Instagram media export."""
import argparse
import hashlib
import json
import re
import shutil
from datetime import datetime, timezone
from pathlib import Path

from PIL import Image, ImageOps

PROJECT = Path(__file__).resolve().parents[1]
PUBLIC = PROJECT / "public" / "activities"
DATA = PROJECT / "content" / "instagram-activities.ts"
IMAGE_SUFFIXES = {".jpg", ".jpeg", ".png", ".webp"}

# Reviewed headings for posts whose opening caption line is long, decorative, or ambiguous.
HEADINGS = {
    "17971877676187302": "Intro to Cybersecurity",
    "17884224990624386": "Build a Smart Weather Station",
    "18129502609705448": "Python to Model",
    "18114890795101356": "DSA Series: Arrays",
    "18021670487723156": "DSA and Placement Talk",
    "18115134043900048": "Genesis into IoT",
    "17958607104008770": "S. Janaki Musical Tribute",
    "18091524422305898": "UI Design Session",
    "18116327383769221": "Website Developer Call",
    "18433420957125697": "DevOps Fundamentals",
    "17946608706194317": "Eid ul-Adha Wishes",
    "17887955565542556": "ATS Resume Workshop",
    "18078347096149666": "Build with AI: Speaker Thanks",
    "17938657866195718": "Build with AI: Highlights",
    "18016595534674479": "Vishu Wishes",
    "18075522587561907": "Build with AI: Workshop Invite",
    "17994053585929924": "8th in μLearn Kerala",
    "18089489714237982": "Easter Wishes",
    "17930535198228770": "Sketching Session Certificates",
    "18150818983457081": "Drawing with Structures: Recap",
    "18118822522621394": "Eid Mubarak",
    "17915772705315944": "Meet Our Lead Enabler",
    "18068924723272463": "Drawing with Structure: Invite",
    "17844665892693286": "Meet the CUCEK Leads",
    "18051742121708878": "Olympus: The HR Icon",
    "18457749076102099": "There's More To You",
    "17939217645152862": "Open Execom Roles",
    "17852254776631456": "Execom Recruitment",
    "18111130339587941": "CUCEK Online Orientation",
    "18096666631767518": "μLearn at CUCEK",
    "18113529853947188": "Musical Tribute: Reel",
}
# Merge this post into the existing story for the same workshop.
SLUGS = {"17938657866195718": "build-with-ai-zero-to-one"}


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def export_root(folder):
    roots = [path.parent.parent for path in folder.rglob("your_instagram_activity/media")
             if path.is_dir()]
    if len(roots) != 1:
        raise SystemExit("Choose one extracted Instagram media export directory.")
    return roots[0].resolve()


def caption_text(value):
    # Some Instagram JSON exports store UTF-8 bytes as Latin-1 code points.
    try:
        return value.encode("latin-1").decode("utf-8")
    except UnicodeError:
        return value


def heading_for(caption, kind, first_id):
    if first_id in HEADINGS:
        return HEADINGS[first_id]
    line = next((line.strip() for line in caption.splitlines() if line.strip()), "")
    line = re.sub(r"^[^\w]+|[^\w)!?]+$", "", line.split("|", 1)[0])
    if len(line) > 42:
        line = line[:42].rsplit(" ", 1)[0] or line[:42]
        line += "…"
    return line or ("Campus reel" if kind == "reels" else "Campus post")


def asset_path(root, uri, kind):
    allowed = (root / "media" / kind).resolve()
    source = (root / uri).resolve()
    if not source.is_relative_to(allowed) or not source.is_file():
        raise ValueError(f"Missing or unexpected {kind} media: {uri}")
    return source


def publish_asset(source, digest):
    suffix = source.suffix.lower()
    if suffix in IMAGE_SUFFIXES:
        name = f"{digest[:24]}.webp"
        with Image.open(source) as original:
            image = ImageOps.exif_transpose(original)
            image.thumbnail((1440, 1440), Image.Resampling.LANCZOS)
            image = image.convert("RGB")
            image.save(PUBLIC / name, "WEBP", quality=86, method=6)
            return {"kind": "image", "src": f"/activities/{name}", "width": image.width, "height": image.height}
    if suffix == ".mp4":
        name = f"{digest[:24]}.mp4"
        shutil.copyfile(source, PUBLIC / name)
        asset = {"kind": "video", "src": f"/activities/{name}"}
        poster = f"{digest[:24]}-poster.webp"
        if (PUBLIC / poster).is_file():
            asset["poster"] = f"/activities/{poster}"
        return asset
    raise ValueError(f"Unsupported feed media type: {suffix}")


def selected_records(root):
    metadata = root / "your_instagram_activity" / "media"
    # Prefer numbered post files: the unnumbered file can be a private metadata
    # index with a duplicate cover instead of the ordered carousel.
    post_files = sorted(metadata.glob("posts_[0-9]*.json"))
    if not post_files and (metadata / "posts.json").is_file():
        post_files = [metadata / "posts.json"]
    for file in post_files:
        for record in read_json(file):
            if record.get("media"):
                yield "posts", record
    if (metadata / "reels.json").is_file():
        for record in read_json(metadata / "reels.json")["ig_reels_media"]:
            if record.get("media"):
                yield "reels", record


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("export", type=Path, help="Extracted Instagram export or its parent")
    root = export_root(parser.parse_args().export)
    PUBLIC.mkdir(parents=True, exist_ok=True)

    seen = set()
    assets = {}
    stories = []
    records = 0
    for kind, record in selected_records(root):
        records += 1
        items = [asset_path(root, item["uri"], kind) for item in record["media"]]
        hashes = tuple(hashlib.sha256(item.read_bytes()).hexdigest() for item in items)
        # Ignore duplicate representations of the same ordered post while still
        # keeping intentional repetitions within a carousel.
        if hashes in seen:
            continue
        seen.add(hashes)

        first = record["media"][0]
        first_id = items[0].stem
        stamp = record.get("creation_timestamp") or first["creation_timestamp"]
        caption = caption_text(record.get("title") or first.get("title") or "")
        heading = heading_for(caption, kind, first_id)
        media = []
        for index, (item, digest) in enumerate(zip(items, hashes), 1):
            if digest not in assets:
                assets[digest] = publish_asset(item, digest)
            asset = assets[digest].copy()
            if asset["kind"] == "image":
                asset["alt"] = f"{heading} — image {index} of {len(items)}" if len(items) > 1 else heading
            else:
                asset["alt"] = heading
            media.append(asset)

        stories.append({
            "slug": SLUGS.get(first_id, f"instagram-{hashlib.sha256(''.join(hashes).encode()).hexdigest()[:24]}"),
            "heading": heading,
            "title": heading,
            "date": datetime.fromtimestamp(stamp, timezone.utc).isoformat().replace("+00:00", "Z"),
            "dateLabel": "Posted",
            "description": caption,
            "photos": [],
            "media": media,
        })

    if not stories:
        raise SystemExit("The export contains no supported posts or reels.")
    stories.sort(key=lambda story: story["date"], reverse=True)
    data = json.dumps(stories, ensure_ascii=False, indent=2)
    DATA.write_text(
        '// Generated by scripts/import-instagram.py from public feed posts and reels.\n'
        'import type { ActivityStory } from "./activities";\n\n'
        f'export const instagramActivities: readonly ActivityStory[] = {data};\n',
        encoding="utf-8", newline="\n",
    )
    print(f"Imported {len(stories)} activities from {records} records and published {len(assets)} distinct media files.")


if __name__ == "__main__":
    main()

