#!/usr/bin/env python3
"""Give every paper figure the same frame and let each one fill as much of it as the venue badge allows.

Paper figures arrive at whatever size and with whatever white border the authors left in. This trims each figure to
its own ink and places it on one shared 16:9 canvas, as large as an even margin allows. The sites and the README draw
the venue badge over the top-left corner, so a figure that would meet the badge moves the shortest way right (its
left edge just past the badge) or down (its top edge just below it), whichever keeps it larger, and shrinks only when
neither move fits. It is not recentred in the space left over. A tall figure (AC3S, 1.28:1) moves right at full
height, a wide one (REVA, 2.19:1) moves down at nearly full width (Qiran, 2026-12-04, option A; it replaces the white
band of 2026-10-21 that the badge used to sit in).

Run it after adding or replacing any figure. It is idempotent: a figure already at its place is left untouched, so a
second run writes the same bytes.
"""

import json
import subprocess
from pathlib import Path

from PIL import Image, ImageChops

CANVAS = (1200, 675)  # 16:9, the frame both sites and the README use
MARGIN = 24  # even margin around the figure, 2% of the width
GAP = 12  # clearance between the badge and the figure
# Right and bottom edge, in canvas pixels, of the venue badge that every renderer draws in the top-left corner: the
# largest of the three at their real sizes. The site badge at its 10 px font floor on a 320 px phone
# (Edward-H26.github.io src/styles/publications.css) is larger than the README keycap (scripts/cards/
# paper-thumbnail.mjs) and the island card badge (PersonalWebsite src/styles/publications.css, on its 200 px
# thumbnail). Measured in Chromium at widths from 320 to 1920 px on 2026-12-04 as the .paper-badge box over the
# .paper-thumb box, scaled to the canvas width; measure again when a badge style or label changes.
BADGES = {"ECCV": (265, 120), "ICDM": (257, 120), "TMLR": (265, 120), "Under review": (480, 120)}
TOLERANCE = 2  # pixels an ink edge may move when lossy WebP re-encodes a placed figure
WHITE = (255, 255, 255)
REPO = Path(__file__).resolve().parent.parent
# The README owns the figures; the two sites read their own copies of the same files.
SOURCE = REPO / "assets/papers/figures"
COPIES = [
    Path.home() / "Desktop/Edward-H26.github.io/public/images/papers",
    Path.home() / "Desktop/PersonalWebsite/public/images/papers",
]


def paper_badges():
    """The badge label of each paper figure, read from scripts/data/papers.mjs so the labels have one source."""
    script = (
        'import { PAPERS } from "./scripts/data/papers.mjs";'
        "const badges = PAPERS.filter((p) => p.thumbnail).map((p) => [p.id, p.thumbnail.badge]);"
        "console.log(JSON.stringify(Object.fromEntries(badges)))"
    )
    command = ["node", "--input-type=module", "-e", script]
    result = subprocess.run(command, cwd=REPO, check=True, capture_output=True, text=True)
    return json.loads(result.stdout)


def content_box(image):
    """The figure's own ink, ignoring the white border the author left around it."""
    diff = ImageChops.difference(image, Image.new("RGB", image.size, WHITE))
    return diff.convert("L").point([0] * 9 + [255] * 247).getbbox()


def fit(size, region):
    """The largest box with the figure's aspect ratio inside a region (width, height), in whole pixels. A box that
    already fits its region exactly comes back unchanged, which keeps placement stable from one run to the next."""
    if size[0] * region[1] >= size[1] * region[0]:  # the width limits
        return region[0], size[1] * region[0] // size[0]
    return size[0] * region[1] // size[1], region[1]


def placement(size, badge):
    """The boxes (left, top, right, bottom) a figure with this ink size may take on the canvas beside this badge, the
    one to write first. A second box comes back when moving right and moving down give the same size to a pixel:
    rounding can tip such a near tie either way on the next run, so a figure already in either box stays there."""
    width, height = CANVAS
    clear_x, clear_y = badge[0] + GAP, badge[1] + GAP
    w, h = fit(size, (width - 2 * MARGIN, height - 2 * MARGIN))
    x, y = (width - w) // 2, (height - h) // 2
    if x >= clear_x or y >= clear_y:
        return [(x, y, x + w, y + h)]
    rw, rh = fit(size, (width - MARGIN - clear_x, height - 2 * MARGIN))
    dw, dh = fit(size, (width - 2 * MARGIN, height - MARGIN - clear_y))
    right = (clear_x, (height - rh) // 2, clear_x + rw, (height - rh) // 2 + rh)
    down = ((width - dw) // 2, clear_y, (width - dw) // 2 + dw, clear_y + dh)
    # The larger figure wins; at equal size, the one moved less from the centre.
    right_first = rw * rh > dw * dh or (
        rw * rh == dw * dh and right[0] - (width - rw) // 2 <= down[1] - (height - dh) // 2
    )
    moves = [right, down] if right_first else [down, right]
    return moves if abs(rw - dw) <= 1 and abs(rh - dh) <= 1 else moves[:1]


def near(box, other):
    return all(abs(a - b) <= TOLERANCE for a, b in zip(box, other))


def normalize(path, badge):
    """Place one figure; returns its ink box before and after, and whether the file was rewritten."""
    image = Image.open(path).convert("RGB")
    ink = content_box(image)
    if ink:
        if badge not in BADGES:
            raise SystemExit(f"{path.name}: no measured box for the badge {badge!r}; measure it and add it to BADGES")
        boxes = placement((ink[2] - ink[0], ink[3] - ink[1]), BADGES[badge])
        target = next((box for box in boxes if near(ink, box)), boxes[0])
        placed = image.size == CANVAS and near(ink, target)
    else:  # a blank placeholder stays blank
        target = None
        placed = image.size == CANVAS
    if not placed:
        canvas = Image.new("RGB", CANVAS, WHITE)
        if ink and target:  # a target exists exactly when the figure has ink
            figure = image.crop(ink).resize((target[2] - target[0], target[3] - target[1]), Image.Resampling.LANCZOS)
            canvas.paste(figure, target[:2])
        canvas.save(path, "WEBP", quality=92, method=6)
    return ink, target, not placed


def fill(box):
    return 0 if not box else (box[2] - box[0]) * (box[3] - box[1]) / (CANVAS[0] * CANVAS[1])


def main():
    badges = paper_badges()
    for path in sorted(SOURCE.glob("*.webp")):
        ink, target, written = normalize(path, badges.get(path.stem))
        state = "written" if written else "unchanged"
        detail = "blank" if not ink else f"ink {ink} fill {fill(ink):.1%} -> {target} fill {fill(target):.1%}"
        print(f"{path.name:22s} {state:9s} {detail}")
        for directory in COPIES:
            (directory / path.name).write_bytes(path.read_bytes())


if __name__ == "__main__":
    main()
