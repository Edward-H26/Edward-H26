// @ts-check
// A paper thumbnail: the figure (assets/papers/figures/<id>.webp) fills a rounded 2:1 frame, cropped at
// its center, with the flat venue badge inside its top left corner.
// One file serves both themes.
import { readFileSync } from "node:fs"
import path from "node:path"
import { UNDER_REVIEW } from "../data/index.mjs"
import { round } from "../numbers.mjs"
import { FIGURES_DIR } from "../paths.mjs"
import { THEMES, escapeXml, svgDocument, textWidth } from "../svg.mjs"

const FRAME = { width: 588, height: 294 }
const RADIUS = 18
// The badge of Edward-H26.github.io (src/styles/publications.css), scaled from its 360 px frame to this one.
const BADGE_FONT_SIZE = 21
const BADGE_HEIGHT = 38
const BADGE_INSET = 20
const BADGE_RADIUS = 10
const NAVY = "#13294B"
const UNDER_REVIEW_NAVY = "#4c5b73"

/** @param {import("../data/papers.mjs").Paper & { thumbnail: import("../data/papers.mjs").PaperThumbnail }} paper */
export function renderPaperThumbnail(paper) {
  const { badge, alt } = paper.thumbnail
  const figure = readFileSync(path.join(FIGURES_DIR, `${paper.id}.webp`)).toString("base64")
  const navy = badge === UNDER_REVIEW ? UNDER_REVIEW_NAVY : NAVY
  const badgeWidth = round(textWidth(badge, BADGE_FONT_SIZE, 700) + 2 * BADGE_FONT_SIZE)
  const id = `paper-${paper.id}`
  const body = [
    `<g clip-path="url(#${id}-frame)"><image xlink:href="data:image/webp;base64,${figure}" width="${FRAME.width}" height="${FRAME.height}" preserveAspectRatio="xMidYMid slice"/></g>`,
    `<rect x="1" y="1" width="${FRAME.width - 2}" height="${FRAME.height - 2}" rx="${RADIUS - 1}" fill="none" stroke="${NAVY}" stroke-opacity="0.22" stroke-width="2"/>`,
    `<g transform="translate(${BADGE_INSET} ${BADGE_INSET})"><rect width="${badgeWidth}" height="${BADGE_HEIGHT}" rx="${BADGE_RADIUS}" fill="${navy}" filter="url(#mat-drop-tight)"/><text x="${badgeWidth / 2}" y="26.5" text-anchor="middle" font-size="${BADGE_FONT_SIZE}" font-weight="700" letter-spacing="0.8" fill="#ffffff">${escapeXml(badge)}</text></g>`
  ].join("")
  const defs = `<clipPath id="${id}-frame"><rect width="${FRAME.width}" height="${FRAME.height}" rx="${RADIUS}"/></clipPath>`
  return svgDocument({ id, width: FRAME.width, height: FRAME.height, title: alt, theme: THEMES.light, defs, body, background: false })
}
