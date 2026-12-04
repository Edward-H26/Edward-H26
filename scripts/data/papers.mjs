// @ts-check
// Papers in README order. A paper with a `thumbnail` gets a figure card: its cropped figure
// (assets/papers/figures/<id>.webp) is rendered into assets/papers/<id>.svg with the venue badge.
// Papers under review carry a neutral concept illustration rather than their figures. Each link
// label renders as one keycap button (assets/paper-link-<label>).

/**
 * @typedef {{ label: string, url: string }} PaperLink
 * @typedef {{ badge: string, alt: string }} PaperThumbnail
 * @typedef {{ id: string, title: string, authors: string[], equalContribution?: string[], venue: string, thumbnail?: PaperThumbnail, links: PaperLink[] }} Paper
 */

/** Venue text of a paper that has not been accepted yet; such papers get no primary link. */
export const UNDER_REVIEW = "Under review"

/** @type {Paper[]} */
export const PAPERS = [
  {
    id: "ac3s",
    title: "AC3S: Adaptive Conditioning for 3D-Aware Synthetic Data Generation",
    authors: ["Eric Ji", "Qiran Hu", "Wufei Ma", "Sarthak Jain", "Yingying Li", "Minh N. Do", "Yaoyao Liu"],
    venue: "European Conference on Computer Vision (ECCV) 2026 (Poster)",
    thumbnail: {
      badge: "ECCV",
      alt: "The AC3S pipeline: a CAD model rendered and turned into a canny edge prompt, a modulator that sets the ControlNet conditioning scale, a diffusion generator that returns a photo in the same 3D pose, and a multi-agent vision language model that composes the text prompt"
    },
    links: [
      { label: "arXiv", url: "https://arxiv.org/abs/2606.31204" },
      { label: "Code", url: "https://ac3s.cvmlgroup.web.illinois.edu/" },
      { label: "Video", url: "https://youtu.be/3jOJaT2a8iQ" },
      { label: "BibTeX", url: "https://arxiv.org/bibtex/2606.31204" }
    ]
  },
  {
    id: "reva",
    title: "REVA: Reusable Evidence View Aggregation for Context-Efficient RAG Serving",
    authors: ["Tuan Nguyen", "Qiran Hu", "Banruo Liu", "Khoa D. Doan", "Kok-Seng Wong", "Fan Lai"],
    venue: "IEEE International Conference on Data Mining (ICDM) 2026",
    thumbnail: {
      badge: "ICDM",
      alt: "The REVA system: past requests leave reusable word scores in a word-score store, and a new request materializes per-document views from them"
    },
    links: [
      { label: "arXiv", url: "https://arxiv.org/abs/2609.11209" },
      { label: "Code", url: "https://github.com/UIUC-MLSys/REVA" },
      { label: "BibTeX", url: "https://arxiv.org/bibtex/2609.11209" }
    ]
  },
  {
    id: "alphawise",
    title: "AlphaWiSE: Adaptive Weight Interpolation for Continual Multimodal Representation Learning",
    authors: ["Sarthak Jain", "Qiran Hu", "Zhen Zhu", "Yaoyao Liu"],
    equalContribution: ["Sarthak Jain", "Qiran Hu"],
    venue: "Transactions on Machine Learning Research (TMLR) 2026",
    thumbnail: {
      badge: "TMLR",
      alt: "AlphaWiSE: an archive of audio, image, and text events grows over seven phases. Queried after phase 7 with a phase-2 guitar clip, sequential fine-tuning and a fixed 0.5 blend return the wrong photo and note, while AlphaWiSE, which composes two checkpoints with one coefficient per tensor, returns the guitar and keeps the three modalities together in the shared embedding space"
    },
    links: [
      { label: "arXiv", url: "https://arxiv.org/abs/2607.15094" },
      { label: "Code", url: "https://github.com/cvml-illinois/AlphaWiSE" },
      { label: "BibTeX", url: "https://arxiv.org/bibtex/2607.15094" }
    ]
  },
  {
    id: "causaldiagnosis",
    title: "CausalDiagnosis: An Industrial Gym Environment for Causal Diagnosis and Intervention Evaluation",
    authors: ["Qiran Hu", "Peter Chen", "Minghao Liu", "Antony W. Zhuang", "Xinmian Sun", "Dhaval Patel"],
    venue: UNDER_REVIEW,
    thumbnail: { badge: UNDER_REVIEW, alt: "No public figure yet; this paper is under review" },
    links: []
  },
  {
    id: "acdn",
    title: "ACDN: Agent-Aware Content Delivery Network",
    authors: ["Tuan Nguyen", "Qiran Hu", "Dibyadeep Saha", "Banruo Liu", "Khoa D. Doan", "Kok-Seng Wong", "Fan Lai"],
    venue: UNDER_REVIEW,
    thumbnail: { badge: UNDER_REVIEW, alt: "No public figure yet; this paper is under review" },
    links: []
  },
  {
    id: "sv4d",
    title: "SV4D 3.0: Single-Step 3D-Aware Diffusion for Multi-View-Consistent 4D Scene Generation",
    authors: ["Qiran Hu", "Wei Cao", "Yaoyao Liu"],
    venue: UNDER_REVIEW,
    thumbnail: { badge: UNDER_REVIEW, alt: "No public figure yet; this paper is under review" },
    links: []
  },
  {
    id: "aisim",
    title: "Rehearsim: LLM-Simulated Participants as Inspectable Material for Early Interview-Protocol Design",
    authors: ["Hangyue Zhang", "Qiran Hu", "Ziyi Zhang", "Hyanghee Park", "Yun Huang"],
    venue: UNDER_REVIEW,
    thumbnail: { badge: UNDER_REVIEW, alt: "No public figure yet; this paper is under review" },
    links: []
  }
]

/** Every distinct link label across the papers, in first-seen order; one button file per label. */
export const PAPER_BUTTONS = [...new Set(PAPERS.flatMap((paper) => paper.links.map((link) => link.label)))]

/**
 * File stem of the button rendered for a link label: "BibTeX" becomes "paper-link-bibtex".
 * @param {string} label
 */
export const paperButtonId = (label) => `paper-link-${label.toLowerCase().replace(/\W+/g, "-")}`
