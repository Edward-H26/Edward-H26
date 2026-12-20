// @ts-check
// The README blocks that mirror scripts/data (links, featured papers, the paper list, skills, the
// views counter) are generated between HTML comment markers, so the data stays the single source
// of truth. Everything outside the markers is written by hand.
import { LINKS, PAPERS, PHONE, PROFILE, SKILL_CATEGORIES, UNDER_REVIEW, paperButtonId } from "./data/index.mjs"
import { escapeXml } from "./svg.mjs"

const FEATURED_THUMBNAIL_WIDTH = 400
const LIST_THUMBNAIL_WIDTH = 300
const LINK_ICON_HEIGHT = 44
const PAPER_BUTTON_HEIGHT = 36

/**
 * A theme-aware image: the dark and light files of a card, the dark one as the fallback.
 * @param {string} name file stem under assets/, without the theme suffix
 * @param {string} alt
 * @param {number} height
 */
const picture = (name, alt, height) =>
  `<picture><source media="(prefers-color-scheme: dark)" srcset="assets/${name}-dark.svg" /><source media="(prefers-color-scheme: light)" srcset="assets/${name}-light.svg" /><img height="${height}" alt="${escapeXml(alt)}" src="assets/${name}-dark.svg" /></picture>`

function links() {
  const icons = LINKS.map((link) => `  <a href="${escapeXml(link.url)}" title="${escapeXml(link.label)}">${picture(`link-${link.id}`, link.label, LINK_ICON_HEIGHT)}</a>`).join("&nbsp;&nbsp;\n")
  return `<p align="center">\n${icons}\n</p>\n\n<p align="center">${escapeXml(PHONE)}</p>`
}

/**
 * The venue acronym in parentheses is bold, as on academic homepages.
 * @param {string} text
 */
const venue = (text) => escapeXml(text).replace(/\(([A-Za-z]+)\)/, "(<b>$1</b>)")

/**
 * The author list with his name in bold; equal contributors carry an asterisk and the key follows.
 * @param {import("./data/papers.mjs").Paper} paper
 */
const authors = (paper) => {
  const names = paper.authors.map((author) => {
    const name = escapeXml(author) + (paper.equalContribution?.includes(author) ? "*" : "")
    return author === PROFILE.name ? `<b>${name}</b>` : name
  })
  return names.join(", ") + (paper.equalContribution?.length ? " (*equal contribution)" : "")
}

/**
 * A paper row: the thumbnail beside the title, authors, venue and link buttons, or the text across both columns
 * for a paper without a thumbnail. The first https link is the primary one the title and thumbnail open.
 * @param {import("./data/papers.mjs").Paper} paper
 * @param {number} width of the thumbnail column
 */
function paperRow(paper, width) {
  const primary = paper.links.find((link) => /^https:/.test(link.url))?.url
  /** @param {string} inner */
  const wrap = (inner) => (primary ? `<a href="${primary}">${inner}</a>` : inner)
  const details = `<b>${wrap(escapeXml(paper.title))}</b><br/>\n${authors(paper)}<br/>\n<i>${venue(paper.venue)}</i>`
  if (!paper.thumbnail) return `<tr>\n<td colspan="2" valign="top">\n${details}\n</td>\n</tr>`
  const buttons = paper.links.length
    ? `<br/><br/>\n${paper.links.map((link) => `<a href="${escapeXml(link.url)}">${picture(paperButtonId(link.label), link.label, PAPER_BUTTON_HEIGHT)}</a>`).join("\n")}`
    : ""
  return `<tr>
<td width="${width}" valign="top">${wrap(`<img src="assets/papers/${paper.id}.svg" width="${width}" alt="${escapeXml(paper.thumbnail.alt)}"/>`)}</td>
<td valign="top">
${details}${buttons}
</td>
</tr>`
}

/**
 * Papers as the rows of one table. GitHub sizes a table to its content (width: max-content), so a table per paper
 * came out narrower for a short title; the rows of one table share one width. Each row sits in its own tbody, so
 * GitHub's stripe on every second row of a body does not grey every other paper.
 * @param {import("./data/papers.mjs").Paper[]} papers
 * @param {number} width of the thumbnail column
 */
export const paperTable = (papers, width) => `<table width="100%">\n${papers.map((paper) => `<tbody>\n${paperRow(paper, width)}\n</tbody>`).join("\n")}\n</table>`

const ACCEPTED_PAPERS = PAPERS.filter((paper) => paper.venue !== UNDER_REVIEW)

const skills = () =>
  Object.entries(SKILL_CATEGORIES)
    .map(([category, items]) => `**${category}:** ${items.join(", ")}`)
    .join("\n\n")

const views = () => `<p align="center">\n  <img src="https://komarev.com/ghpvc/?username=${PROFILE.handle}&style=flat&color=E84A27&label=Profile+views" alt="Profile views" />\n</p>`

/**
 * One renderer per marker pair `<!-- name:start -->` ... `<!-- name:end -->` in README.md.
 * @type {Record<string, () => string>}
 */
export const SECTIONS = {
  links,
  views,
  skills,
  "featured-paper": () => paperTable(ACCEPTED_PAPERS, FEATURED_THUMBNAIL_WIDTH),
  papers: () => paperTable(PAPERS, LIST_THUMBNAIL_WIDTH)
}

/**
 * The README with every marked block regenerated; throws when a marker pair is missing, so a
 * block can never silently disappear.
 * @param {string} markdown
 */
export function renderReadme(markdown) {
  return Object.entries(SECTIONS).reduce((text, [name, render]) => {
    const pattern = new RegExp(`<!-- ${name}:start -->\\n[\\s\\S]*?<!-- ${name}:end -->`)
    if (!pattern.test(text)) throw new Error(`README is missing the ${name} markers`)
    return text.replace(pattern, () => `<!-- ${name}:start -->\n${render()}\n<!-- ${name}:end -->`)
  }, markdown)
}
