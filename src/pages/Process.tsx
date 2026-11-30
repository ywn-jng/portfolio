import { useEffect, useLayoutEffect, useRef } from "react";
import { Link, useParams } from "react-router-dom";
import { getProject } from "../data/projects";
import ArrowLeft from "../components/ArrowLeft";
import { useLightbox } from "../components/Lightbox";

export default function Process() {
  const { slug } = useParams();
  const project = slug ? getProject(slug) : undefined;
  const { open } = useLightbox();
  const galleryRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (project) document.title = `${project.title} — Process`;
  }, [project]);

  useLayoutEffect(() => {
    const gallery = galleryRef.current;
    if (!gallery) return;

    const images = [...gallery.querySelectorAll<HTMLImageElement>("img")];
    const layout = () => {
      const style = getComputedStyle(gallery);
      const columns = Number(style.getPropertyValue("--process-columns"));
      const gap = parseFloat(style.columnGap);
      const columnWidth = (gallery.clientWidth - gap * (columns - 1)) / columns;
      if (!(columnWidth > 0)) return;

      for (const image of images) {
        const tile = image.parentElement;
        if (!tile || !image.naturalWidth || !image.naturalHeight) continue;
        const ratio = image.naturalWidth / image.naturalHeight;
        const columnsWide = ratio >= 1.35 ? 2 : 1;
        const width = columnWidth * columnsWide + gap * (columnsWide - 1);
        tile.style.gridColumnEnd = `span ${columnsWide}`;
        tile.style.gridRowEnd = `span ${Math.ceil(width / ratio + gap)}`;
      }
    };

    let previousWidth = gallery.clientWidth;
    const resize = new ResizeObserver(() => {
      const width = gallery.clientWidth;
      if (width === previousWidth) return;
      previousWidth = width;
      layout();
    });
    gallery.addEventListener("load", layout, true);
    resize.observe(gallery);
    layout();

    return () => {
      gallery.removeEventListener("load", layout, true);
      resize.disconnect();
    };
  }, [project]);

  if (!project) {
    return (
      <main className="process-page">
        <div className="process-head">
          <Link to="/" className="process-back">
            Index
          </Link>
        </div>
        <div className="process-empty">Not found</div>
      </main>
    );
  }

  const heading = (
    <>
      <Link
        to={`/${project.slug}`}
        className="nav-btn page-back-arrow"
        aria-label={`Back to ${project.title}`}
      >
        <ArrowLeft />
      </Link>
      <h1 className="process-title">
        <Link to={`/${project.slug}`} className="process-back">{project.title}</Link>
      </h1>
    </>
  );

  return (
    <main className="process-page">
      <div className="process-head">{heading}</div>
      {project.process.length ? (
        <section
          ref={galleryRef}
          className="process-masonry"
          aria-label={`${project.title} — process images`}
        >
          {project.process.map((item, index) => {
            const alt = item.alt ?? `${project.title} process ${index + 1}`;
            return (
              <button
                className="process-masonry-image zoomable"
                type="button"
                key={item.src}
                onClick={() => open(item.src, alt)}
                aria-label={`Enlarge ${alt}`}
              >
                <img src={item.src} alt={alt} decoding="async" />
              </button>
            );
          })}
        </section>
      ) : (
        <div className="process-empty">No process images yet.</div>
      )}
    </main>
  );
}
