import { Fragment, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { projects } from "../data/projects";
import Media from "../components/Media";
import ArrowLeft from "../components/ArrowLeft";
import ProcessGallery from "../components/ProcessGallery";

function MediaBlock({
  item,
  priority,
}: {
  item: Parameters<typeof Media>[0]["item"];
  priority?: boolean;
}) {
  return (
    <div className="media-block">
      <Media item={item} fit="flow" priority={priority} zoomable />
    </div>
  );
}

export default function Project() {
  const { slug } = useParams();
  const index = projects.findIndex((item) => item.slug === slug);
  const project = projects[index];
  const neighbors = [
    { label: "Previous", project: projects[index - 1], reverse: false },
    { label: "Next", project: projects[index + 1], reverse: true },
  ];

  useEffect(() => {
    if (project) document.title = `${project.title} — Yewon Jang`;
  }, [project]);

  if (!project) {
    return (
      <main className="project">
        <div className="project-grid">
          <div className="project-info">
            <h1>Not found</h1>
            <Link to="/" className="project-back">
              Index
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const firstVideo = project.media.find((item) => item.type === "video");
  const processPath = `/${project.slug}/process`;

  return (
    <main className="project">
      <div className="project-grid">
        {/* Column 1 — information */}
        <aside className="project-info">
          <Link to="/" className="nav-btn page-back-arrow" aria-label="Back to Work">
            <ArrowLeft />
          </Link>
          <h1>
            {project.title}
            {project.status && <> <em className="project-title-status">{project.status}</em></>}
          </h1>

          {project.description && (
            <p className="project-desc">
              {typeof project.description === "string" ? project.description : project.description.map((part) => (
                typeof part === "string" ? part : "href" in part ? (
                  part.href.startsWith("/") ? (
                    <Link key={part.href} to={part.href}>{part.text}</Link>
                  ) : (
                    <a key={part.href} href={part.href} target="_blank" rel="noopener noreferrer">{part.text}</a>
                  )
                ) : <em key={part.emphasis}>{part.emphasis}</em>
              ))}
            </p>
          )}
        </aside>

        {/* Columns 2–4 — continuous, full-width media */}
        <section className="project-media">
          {project.media.map((item, i) => (
            <Fragment key={item.src}>
              <MediaBlock item={item} priority={i === 0 || item === firstVideo} />
              {project.inlineProcess.filter(({ after }) => after === item.src).map(({ images }) => (
                <section className="inline-process" aria-label="Process" key={item.src}>
                  <ProcessGallery
                    images={images}
                    title={project.title}
                    detailsHref={processPath}
                  />
                </section>
              ))}
            </Fragment>
          ))}
        </section>
      </div>

      <nav className="project-nav" aria-label="Project navigation">
        {neighbors.map(({ label, project: neighbor, reverse }) => (
          neighbor ? (
            <Link key={label} className="nav-btn"
              to={`/${neighbor.slug}`} aria-label={`${label} project: ${neighbor.title}`} title={neighbor.title}>
              <span className={reverse ? "project-arrow-next" : undefined}><ArrowLeft /></span>
            </Link>
          ) : (
            <span key={label} className="nav-btn disabled" aria-hidden="true">
              <span className={reverse ? "project-arrow-next" : undefined}><ArrowLeft /></span>
            </span>
          )
        ))}
      </nav>
    </main>
  );
}
