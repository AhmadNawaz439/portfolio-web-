import type { Project } from "./types";

/**
 * The web address name of a project page, made from its title:
 * "Spendly: Expense Tracker App" → "spendly-expense-tracker-app".
 * Changing a project's title in the dashboard changes its address too.
 */
export function projectSlug(project: Pick<Project, "id" | "title">): string {
  const words = project.title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    // Drop a word repeated straight after itself ("UniMind AI: AI Study…" → "unimind-ai-study…").
    .filter((word, i, all) => word !== all[i - 1]);
  return words.join("-") || project.id;
}

export function projectPath(project: Pick<Project, "id" | "title">): string {
  return `/projects/${projectSlug(project)}`;
}

/** Development projects first, video editing projects after; featured first within each. */
export function orderProjects(projects: Project[]): Project[] {
  return [...projects].sort(
    (a, b) => Number(Boolean(a.videoUrl)) - Number(Boolean(b.videoUrl)) || Number(b.featured) - Number(a.featured),
  );
}

/** Shortens text for a meta description (Google shows about 155–160 characters). */
export function summarize(text: string, max = 158): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:.\s]+$/, "")}…`;
}
