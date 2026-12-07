import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { readDb } from "@/lib/db";
import { projectPath } from "@/lib/projects";
import { SITE_URL } from "@/lib/site";

// The list of public pages Google should index: the home page and one page per project.
// Projects come from the database, so ones added in the dashboard appear here automatically.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Build the list on each request (outside the try, so Next.js can see this is intentional).
  await connection();
  const home: MetadataRoute.Sitemap[number] = { url: SITE_URL, changeFrequency: "monthly", priority: 1 };
  try {
    const { projects } = await readDb();
    return [
      home,
      ...projects.map((p) => ({
        url: `${SITE_URL}${projectPath(p)}`,
        changeFrequency: "yearly" as const,
        priority: 0.7,
      })),
    ];
  } catch {
    // If the database can't be reached, still list the home page.
    return [home];
  }
}
