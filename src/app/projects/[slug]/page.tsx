import type { Metadata, ResolvingMetadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, cache } from "react";
import { getData } from "@/lib/db";
import { SITE_URL } from "@/lib/site";
import { orderProjects, projectPath, projectSlug, summarize } from "@/lib/projects";
import { videoInfo } from "@/lib/video";
import { CaseStudy } from "@/components/site/ProjectCaseStudies";
import ViewTracker from "@/components/site/ViewTracker";

/*
 * One page per project, e.g. /projects/spendly-expense-tracker-app, so each case study
 * can be found on Google by itself. On the home page the same content opens in a popup.
 */

// Read the database once per request, shared by the metadata and the page.
const getSiteData = cache(getData);

const absolute = (path: string) => (/^https?:\/\//.test(path) ? path : `${SITE_URL}${path}`);

export async function generateMetadata(
  { params }: PageProps<"/projects/[slug]">,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const { slug } = await params;
  const { profile, projects } = await getSiteData();
  const project = projects.find((p) => projectSlug(p) === slug);
  if (!project) notFound();

  const title = `${project.title} | ${profile.name}`;
  const description = summarize(project.description);
  const path = projectPath(project);
  // The project's cover is its link preview; without one, keep the site-wide preview image.
  const images = project.imageUrl
    ? [{ url: project.imageUrl, alt: `${project.title} screenshot` }]
    : ((await parent).openGraph?.images ?? []);

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, type: "article", images },
  };
}

export default function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  return (
    <div className="site relative flex-1 overflow-x-clip">
      <Suspense fallback={<div className="min-h-screen" />}>
        <ProjectView params={params} />
      </Suspense>
    </div>
  );
}

async function ProjectView({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getSiteData();
  const { profile } = data;
  const projects = orderProjects(data.projects);
  const index = projects.findIndex((p) => projectSlug(p) === slug);
  if (index === -1) notFound();

  const project = projects[index];
  const others = projects.filter((_, i) => i !== index);
  const url = absolute(projectPath(project));
  const firstName = profile.name.split(" ")[0] ?? profile.name;

  // Structured data: what this page is, who made it, and where it sits in the site.
  const video = videoInfo(project.videoUrl);
  const image = project.imageUrl ? absolute(project.imageUrl) : undefined;
  const poster = project.videoUrl ? absolute(project.videoUrl.replace(/\.\w+$/, "-poster.jpg")) : undefined;
  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "CreativeWork",
      name: project.title,
      description: project.description,
      url,
      ...(image ? { image } : {}),
      keywords: project.tags.join(", "),
      author: { "@type": "Person", name: profile.name, url: SITE_URL },
      ...(video?.native && project.createdAt
        ? {
            video: {
              "@type": "VideoObject",
              name: project.title,
              description: project.description,
              contentUrl: absolute(project.videoUrl!),
              thumbnailUrl: image ?? poster,
              uploadDate: project.createdAt,
            },
          }
        : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: profile.name, item: SITE_URL },
        { "@type": "ListItem", position: 2, name: project.title, item: url },
      ],
    },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }}
      />
      <ViewTracker />

      <header className="border-b border-white/5">
        <nav className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="text-lg font-extrabold tracking-wide text-white">
            {firstName.toUpperCase()}
            <span className="text-[var(--blue)]">.</span>
          </Link>
          <Link
            href="/#projects"
            className="rounded-full border border-white/15 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-widest text-white transition hover:border-[var(--blue)] hover:bg-[var(--blue)]/10"
          >
            ← All projects
          </Link>
        </nav>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
        <nav aria-label="Breadcrumb" className="mb-6 text-xs text-zinc-500">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/" className="transition hover:text-white">
                Home
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li>
              <Link href="/#projects" className="transition hover:text-white">
                Projects
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li aria-current="page" className="text-zinc-300">
              {project.title}
            </li>
          </ol>
        </nav>

        <article className="overflow-hidden rounded-3xl border border-white/10 bg-[#0a0b10]">
          <CaseStudy project={project} index={index} page />
        </article>

        <section className="panel mt-10 flex flex-col items-start justify-between gap-5 p-6 sm:flex-row sm:items-center sm:p-8">
          <div>
            <h2 className="text-lg font-bold text-white">Have a project in mind?</h2>
            <p className="mt-1 text-sm leading-relaxed text-zinc-400">
              I&apos;m {profile.name}, {profile.role}
              {profile.location ? ` based in ${profile.location}` : ""}. Tell me what you want to build.
            </p>
          </div>
          <Link
            href="/#contact"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[var(--blue)] px-6 py-3 text-sm font-semibold text-white shadow-[0_0_24px_rgba(51,102,255,0.4)] transition hover:bg-[#2552e6]"
          >
            Get in touch
          </Link>
        </section>

        {others.length > 0 && (
          <section className="mt-14">
            <h2 className="text-2xl font-bold tracking-tight text-white">More projects</h2>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((other) => (
                <li key={other.id}>
                  <Link
                    href={projectPath(other)}
                    className="panel group flex h-full flex-col p-5 transition hover:border-[var(--blue)]/40"
                  >
                    <span className="text-[11px] uppercase tracking-wider text-zinc-500">
                      {other.videoUrl ? "Video editing" : "Development"}
                    </span>
                    <span className="mt-1 font-bold text-white transition group-hover:text-[var(--blue-soft)]">
                      {other.title}
                    </span>
                    <span className="mt-2 line-clamp-2 text-sm leading-relaxed text-zinc-400">{other.description}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>

      <footer className="border-t border-white/5">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-10 text-xs text-zinc-500 sm:px-6">
          <p>
            © {new Date().getFullYear()} {profile.name}. All rights reserved.
          </p>
          <Link href="/" className="transition hover:text-white">
            Back to portfolio
          </Link>
        </div>
      </footer>
    </>
  );
}
