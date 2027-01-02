#!/usr/bin/env python3
"""Trim the white border of every paper figure and copy the figures to the two sites.

Paper figures arrive with whatever white border the authors left in. The README card and both sites fill a 2:1 frame
with the figure, cropped at its center, as the CVML Group homepages do
(https://pages.vision.ischool.illinois.edu/qiranhu/), and place the venue badge inside its top left corner. A border
left in the file would show inside that frame, so it is removed here. The figure itself is never cropped or scaled in the file.

Run it after adding or replacing any figure. It is idempotent: a trimmed figure is left untouched.
"""

from pathlib import Path

from PIL import Image, ImageChops

TOLERANCE = 2  # pixels of border that lossy WebP can leave around a trimmed figure
WHITE = (255, 255, 255)
# The README owns the figures; the two sites read their own copies of the same files.
SOURCE = Path(__file__).resolve().parent.parent / "assets/papers/figures"
COPIES = [
    Path.home() / "Desktop/Edward-H26.github.io/public/images/papers",
    Path.home() / "Desktop/PersonalWebsite/public/images/papers",
]


def content_box(image):
    """The figure's own ink, ignoring the white border the author left around it."""
    diff = ImageChops.difference(image, Image.new("RGB", image.size, WHITE))
    return diff.convert("L").point([0] * 9 + [255] * 247).getbbox()


def trim(path):
    """Cut the border off one figure; returns its size and whether the file was rewritten."""
    image = Image.open(path).convert("RGB")
    ink = content_box(image)
    if not ink:  # a blank placeholder stays blank
        return image.size, False
    border = max(ink[0], ink[1], image.width - ink[2], image.height - ink[3])
    if border <= TOLERANCE:
        return image.size, False
    figure = image.crop(ink)
    figure.save(path, "WEBP", quality=92, method=6)
    return figure.size, True


def main():
    for path in sorted(SOURCE.glob("*.webp")):
        size, written = trim(path)
        print(f"{path.name:22s} {'trimmed' if written else 'unchanged':9s} {size[0]}x{size[1]}")
        for directory in COPIES:
            (directory / path.name).write_bytes(path.read_bytes())


if __name__ == "__main__":
    main()
