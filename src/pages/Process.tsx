import { useEffect, useLayoutEffect, useRef } from "react";
import { Link, useParams } from "react-router-dom";
import { getProject } from "../data/projects";
import ArrowLeft from "../components/ArrowLeft";
import { useLightbox } from "../components/Lightbox";
import Media from "../components/Media";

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

    const tiles = [...gallery.querySelectorAll<HTMLElement>(".process-masonry-tile")];
    const layout = () => {
      const style = getComputedStyle(gallery);
      const columns = Number(style.getPropertyValue("--process-columns"));
      const gap = parseFloat(style.columnGap);
      const columnWidth = (gallery.clientWidth - gap * (columns - 1)) / columns;
      if (!(columnWidth > 0)) return;

      for (const tile of tiles) {
        const image = tile.querySelector("img");
        const ratio = image?.naturalHeight ? image.naturalWidth / image.naturalHeight : Number(tile.dataset.ratio);
        if (!(ratio > 0)) continue;
        const columnsWide = ratio >= 1.35 ? 2 : 1;
        const width = columnWidth * columnsWide + gap * (columnsWide - 1);
        const audioHeight = tile.querySelector("audio")?.offsetHeight ?? 0;
        tile.style.gridColumnEnd = `span ${columnsWide}`;
        tile.style.gridRowEnd = `span ${Math.ceil(width / ratio + audioHeight + gap)}`;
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

  const tiles = project.process.map((item, index) => {
    const alt = item.alt ?? `${project.title} process ${index + 1}`;
    const imageSrc = item.processAudio?.cover ?? item.src;
    return (
      <div className="process-masonry-tile" data-ratio={item.ratio} key={item.src}>
        {item.type === "video" ? (
          <Media item={item} />
        ) : (
          <button
            className="process-masonry-image zoomable"
            type="button"
            onClick={() => open(item.src, alt)}
            aria-label={`Enlarge ${alt}`}
          >
            <img src={imageSrc} alt={alt} decoding="async" />
          </button>
        )}
        {item.processAudio && (
          <audio controls preload="none" src={item.processAudio.src} aria-label={item.processAudio.label} />
        )}
      </div>
    );
  });
  const hasInterviewLayout = project.slug === "what-could-you-be" && tiles.length === 10;

  return (
    <main className="process-page">
      <div className="process-head">{heading}</div>
      {hasInterviewLayout ? (
        <section className="process-editorial" aria-label={`${project.title} — process images`}>
          <div className="process-pair">{tiles.slice(0, 4)}</div>
          <div className="process-interview">
            {tiles[4]}
            <div className="process-pair process-interview-studies">{tiles.slice(5, 8)}</div>
          </div>
          <div className="process-pair">{tiles.slice(8)}</div>
        </section>
      ) : tiles.length ? (
        <section
          ref={galleryRef}
          className="process-masonry"
          aria-label={`${project.title} — process images`}
        >
          {tiles}
        </section>
      ) : (
        <div className="process-empty">No process images yet.</div>
      )}
    </main>
  );
}
