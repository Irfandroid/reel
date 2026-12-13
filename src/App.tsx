import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type RefObject,
} from "react";
import {
  ArrowRight,
  BookmarkSimple,
  Check,
  FilmSlate,
  MagnifyingGlass,
  Star,
  X,
} from "@phosphor-icons/react";
import { FILMS, GENRES, type Film } from "./data";

const WATCHLIST_KEY = "reel-watchlist-v1";
const pad = (value: number) => String(value).padStart(2, "0");

function readWatchlist(): string[] {
  try {
    const raw = window.localStorage.getItem(WATCHLIST_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const known = new Set(FILMS.map((film) => film.id));
    return [
      ...new Set(
        parsed.filter(
          (id): id is string => typeof id === "string" && known.has(id),
        ),
      ),
    ];
  } catch {
    return [];
  }
}

function storeWatchlist(ids: string[]) {
  try {
    window.localStorage.setItem(WATCHLIST_KEY, JSON.stringify(ids));
  } catch {
    // Storage can be unavailable in private or restricted contexts.
  }
}

function Poster({ film }: { film: Film }) {
  const style = {
    "--art-from": film.art.from,
    "--art-to": film.art.to,
    "--art-ink": film.art.ink,
  } as CSSProperties;

  return (
    <div className="poster" style={style}>
      <span className="poster-wash" aria-hidden="true" />
      <span className="poster-frame" aria-hidden="true" />
      <div className="poster-head">
        <span className="poster-no">No. {pad(film.no)}</span>
        <span className="poster-year">{film.year}</span>
      </div>
      <span className="poster-mark" aria-hidden="true">
        {film.mark}
      </span>
      <div className="poster-foot">
        <span className="poster-rule" aria-hidden="true" />
        <span className="poster-dir">Dir. {film.director}</span>
      </div>
    </div>
  );
}

type FilmCardProps = {
  film: Film;
  order: number;
  saved: boolean;
  onOpen: (film: Film, trigger: HTMLElement) => void;
  onToggle: (id: string) => void;
};

function FilmCard({ film, order, saved, onOpen, onToggle }: FilmCardProps) {
  return (
    <article className="card" style={{ "--order": order } as CSSProperties}>
      <button
        type="button"
        className="card-hit"
        aria-label={`Open details for ${film.title} (${film.year})`}
        onClick={(event) => onOpen(film, event.currentTarget)}
      />
      <div className="card-poster" aria-hidden="true">
        <Poster film={film} />
      </div>
      <div className="card-info">
        <p className="card-genres">{film.genres.join(" / ")}</p>
        <h3 className="card-title">{film.title}</h3>
        <div className="card-foot">
          <p className="card-credit">
            {film.director}
            <span className="credit-year">
              <span aria-hidden="true"> · </span>
              {film.year}
            </span>
          </p>
          <p className="card-score">
            <Star size={11} weight="fill" aria-hidden="true" />
            <span className="sr-only">Rated </span>
            {film.rating.toFixed(1)}
            <span className="sr-only"> out of 10</span>
          </p>
        </div>
      </div>
      <button
        type="button"
        className={`save-toggle${saved ? " is-saved" : ""}`}
        aria-pressed={saved}
        aria-label={
          saved
            ? `Remove ${film.title} from watchlist`
            : `Add ${film.title} to watchlist`
        }
        onClick={() => onToggle(film.id)}
      >
        <BookmarkSimple
          size={16}
          weight={saved ? "fill" : "regular"}
          aria-hidden="true"
        />
      </button>
    </article>
  );
}

type FilmDialogProps = {
  film: Film;
  saved: boolean;
  onToggle: (id: string) => void;
  onClose: () => void;
  returnFocus: RefObject<HTMLElement | null>;
};

function FilmDialog({
  film,
  saved,
  onToggle,
  onClose,
  returnFocus,
}: FilmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const { body, documentElement } = document;
    const previousOverflow = body.style.overflow;
    const previousPadding = body.style.paddingRight;
    const scrollbar = window.innerWidth - documentElement.clientWidth;

    body.style.overflow = "hidden";
    if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`;
    if (!dialog.open) dialog.showModal();
    closeRef.current?.focus();

    return () => {
      body.style.overflow = previousOverflow;
      body.style.paddingRight = previousPadding;
      const trigger = returnFocus.current;
      window.setTimeout(() => {
        if (document.querySelector("dialog[open]")) return;
        if (trigger?.isConnected) {
          trigger.focus();
        } else {
          document
            .querySelector<HTMLButtonElement>(
              ".view-switch button[aria-pressed='true']",
            )
            ?.focus();
        }
      }, 0);
    };
  }, [returnFocus]);

  const trapFocus = (event: ReactKeyboardEvent<HTMLDialogElement>) => {
    if (event.key !== "Tab") return;
    const dialog = dialogRef.current;
    if (!dialog) return;

    const focusable = Array.from(
      dialog.querySelectorAll<HTMLElement>(
        "button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])",
      ),
    ).filter((node) => node.getClientRects().length > 0);

    if (focusable.length === 0) {
      event.preventDefault();
      return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;
    const inside = active instanceof Node && dialog.contains(active);

    if (event.shiftKey && (active === first || !inside)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (active === last || !inside)) {
      event.preventDefault();
      first.focus();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="detail"
      aria-labelledby="detail-title"
      aria-describedby="detail-synopsis"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClose={onClose}
      onKeyDown={trapFocus}
      onMouseDown={(event) => {
        if (event.target !== dialogRef.current) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        const outside =
          event.clientX < bounds.left ||
          event.clientX > bounds.right ||
          event.clientY < bounds.top ||
          event.clientY > bounds.bottom;
        if (outside) onClose();
      }}
    >
      <button
        ref={closeRef}
        type="button"
        className="detail-close"
        onClick={onClose}
        aria-label="Close film details"
      >
        <X size={18} weight="bold" aria-hidden="true" />
      </button>

      <div className="detail-scroll">
        <div className="detail-grid">
          <div className="detail-poster" aria-hidden="true">
            <Poster film={film} />
          </div>

          <div className="detail-body">
            <p className="detail-kicker">
              No. {pad(film.no)} <span aria-hidden="true">—</span>{" "}
              {film.genres.join(" / ")}
            </p>
            <h2 id="detail-title" className="detail-title">
              {film.title}
            </h2>
            <p className="detail-credit">
              Directed by <span>{film.director}</span>
            </p>

            <dl className="facts">
              <div>
                <dt>Year</dt>
                <dd>{film.year}</dd>
              </div>
              <div>
                <dt>Runtime</dt>
                <dd>{film.runtime} min</dd>
              </div>
              <div>
                <dt>Rating</dt>
                <dd className="fact-score">
                  <Star size={12} weight="fill" aria-hidden="true" />
                  {film.rating.toFixed(1)}
                  <span>/ 10</span>
                </dd>
              </div>
              <div>
                <dt>Genres</dt>
                <dd>{film.genres.join(", ")}</dd>
              </div>
            </dl>

            <p id="detail-synopsis" className="detail-synopsis">
              {film.synopsis}
            </p>

            <div className="detail-actions">
              <button
                type="button"
                className={`watch-btn${saved ? " is-saved" : ""}`}
                aria-pressed={saved}
                onClick={() => onToggle(film.id)}
              >
                {saved ? (
                  <Check size={17} weight="bold" aria-hidden="true" />
                ) : (
                  <BookmarkSimple size={17} aria-hidden="true" />
                )}
                {saved ? "In your watchlist" : "Add to watchlist"}
              </button>
              <p className="detail-note">Stored in this browser only.</p>
            </div>
          </div>
        </div>
      </div>
    </dialog>
  );
}

type View = "catalog" | "watchlist";

export function App() {
  const [query, setQuery] = useState("");
  const [genre, setGenre] = useState("All");
  const [view, setView] = useState<View>("catalog");
  const [savedIds, setSavedIds] = useState<string[]>(readWatchlist);
  const [selected, setSelected] = useState<Film | null>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    storeWatchlist(savedIds);
  }, [savedIds]);

  const savedSet = useMemo(() => new Set(savedIds), [savedIds]);
  const watchlist = useMemo(
    () => FILMS.filter((film) => savedSet.has(film.id)),
    [savedSet],
  );
  const source = view === "watchlist" ? watchlist : FILMS;
  const normalizedQuery = query.trim().toLowerCase();

  const visible = useMemo(
    () =>
      source.filter((film) => {
        const matchesGenre = genre === "All" || film.genres.includes(genre);
        const matchesQuery =
          normalizedQuery.length === 0 ||
          film.title.toLowerCase().includes(normalizedQuery) ||
          film.director.toLowerCase().includes(normalizedQuery);
        return matchesGenre && matchesQuery;
      }),
    [source, genre, normalizedQuery],
  );

  const isFiltering = normalizedQuery.length > 0 || genre !== "All";
  const total = source.length;
  const countLabel =
    view === "watchlist"
      ? isFiltering
        ? `${visible.length} of ${total} saved`
        : `${total} saved`
      : isFiltering
        ? `${visible.length} of ${total} films`
        : `${total} films`;

  const toggleSaved = useCallback((id: string) => {
    setSavedIds((ids) =>
      ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id],
    );
  }, []);

  const openFilm = useCallback((film: Film, trigger: HTMLElement) => {
    returnFocus.current = trigger;
    setSelected(film);
  }, []);

  const closeFilm = useCallback(() => setSelected(null), []);

  const resetFilters = useCallback(() => {
    setQuery("");
    setGenre("All");
  }, []);

  const browseCatalog = useCallback(() => {
    setView("catalog");
    resetFilters();
    window.requestAnimationFrame(() => searchRef.current?.focus());
  }, [resetFilters]);

  const watchlistEmpty = view === "watchlist" && watchlist.length === 0;

  return (
    <div className="page">
      <a className="skip-link" href="#catalogue">
        Skip to the catalogue
      </a>

      <header className="masthead">
        <div className="mast-top">
          <p className="wordmark">
            Reel<span className="wordmark-dot" aria-hidden="true">.</span>{" "}
            <span className="wordmark-tag">Archive</span>
          </p>
          <p className="mast-tag">A repertory film catalogue</p>
          <p className="mast-edition">
            Vol. 01 <span aria-hidden="true">/</span> 1968—2023
          </p>
        </div>

        <div className="mast-body">
          <div className="mast-title">
            <p className="eyebrow">
              <span className="live-dot" aria-hidden="true" />
              Twelve features, one screen
            </p>
            <h1>
              Reel<span className="title-dot" aria-hidden="true">.</span>
            </h1>
          </div>
          <div className="mast-intro">
            <p className="lede">
              A small, opinionated catalogue of films worth clearing an evening
              for.
            </p>
            <p className="mast-note">
              Browse by genre, search by director, and keep a watchlist that
              stays in this browser.
            </p>
          </div>
        </div>

        <div className="filmstrip" aria-hidden="true" />
      </header>

      <main id="catalogue" tabIndex={-1}>
        <div className="control-bar">
          <div className="control-inner">
            <div className="control-top">
              <div
                className="view-switch"
                role="group"
                aria-label="Catalogue view"
              >
                <button
                  type="button"
                  aria-pressed={view === "catalog"}
                  aria-label={`Catalogue view, ${FILMS.length} films`}
                  onClick={() => setView("catalog")}
                >
                  Catalogue
                  <span className="tab-count" aria-hidden="true">
                    {pad(FILMS.length)}
                  </span>
                </button>
                <button
                  type="button"
                  aria-pressed={view === "watchlist"}
                  aria-label={`Watchlist view, ${savedIds.length} ${
                    savedIds.length === 1 ? "film" : "films"
                  } saved`}
                  onClick={() => setView("watchlist")}
                >
                  Watchlist
                  <span className="tab-count" aria-hidden="true">
                    {pad(savedIds.length)}
                  </span>
                </button>
              </div>

              <div className="search" role="search">
                <MagnifyingGlass
                  className="search-icon"
                  size={17}
                  aria-hidden="true"
                />
                <label className="sr-only" htmlFor="reel-search">
                  Search films by title or director
                </label>
                <input
                  ref={searchRef}
                  id="reel-search"
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search title or director"
                  autoComplete="off"
                />
                {query.length > 0 && (
                  <button
                    type="button"
                    className="search-clear"
                    aria-label="Clear search"
                    onClick={() => setQuery("")}
                  >
                    <X size={13} weight="bold" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            <div className="genre-row" role="group" aria-label="Filter by genre">
              {["All", ...GENRES].map((name) => (
                <button
                  key={name}
                  type="button"
                  className="chip"
                  aria-pressed={genre === name}
                  onClick={() => setGenre(name)}
                >
                  {name}
                </button>
              ))}
            </div>

            <div className="result-row">
              <p className="result-count" aria-live="polite" aria-atomic="true">
                <span className="result-dot" aria-hidden="true" />
                {countLabel}
              </p>
              {isFiltering && (
                <button
                  type="button"
                  className="reset-btn"
                  onClick={resetFilters}
                >
                  Clear filters
                </button>
              )}
            </div>
          </div>
        </div>

        <section className="shelf" aria-labelledby="shelf-heading">
          <h2 id="shelf-heading" className="sr-only">
            {view === "watchlist" ? "Your watchlist" : "Film catalogue"}
          </h2>

          {watchlistEmpty ? (
            <div className="empty">
              <span className="empty-symbol" aria-hidden="true">
                <FilmSlate size={28} />
              </span>
              <div className="empty-copy">
                <p className="eyebrow">Watchlist</p>
                <h2>Nothing saved yet.</h2>
                <p>
                  Tap the bookmark on any film to keep it here. The list lives
                  in this browser, so it will be waiting next time.
                </p>
                <button
                  type="button"
                  className="empty-btn"
                  onClick={browseCatalog}
                >
                  Browse the catalogue
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : visible.length === 0 ? (
            <div className="empty">
              <span className="empty-symbol" aria-hidden="true">
                <MagnifyingGlass size={28} />
              </span>
              <div className="empty-copy">
                <p className="eyebrow">No results</p>
                <h2>Nothing in this cut.</h2>
                <p>
                  {normalizedQuery.length > 0 ? (
                    <>
                      No title or director matches{" "}
                      <strong>“{query.trim()}”</strong>
                      {genre !== "All" ? ` in ${genre}` : ""}.{" "}
                    </>
                  ) : (
                    <>Nothing in {genre} yet. </>
                  )}
                  Try another spelling, a broader genre, or start over.
                </p>
                <button
                  type="button"
                  className="empty-btn"
                  onClick={() => {
                    resetFilters();
                    searchRef.current?.focus();
                  }}
                >
                  Clear search &amp; filters
                  <X size={14} weight="bold" aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : (
            <div className="grid">
              {visible.map((film, index) => (
                <FilmCard
                  key={film.id}
                  film={film}
                  order={index}
                  saved={savedSet.has(film.id)}
                  onOpen={openFilm}
                  onToggle={toggleSaved}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="site-footer">
        <p className="wordmark">
          Reel<span className="wordmark-dot" aria-hidden="true">.</span>
        </p>
        <p className="footer-note">
          A demonstration catalogue — no streaming, no accounts. The watchlist
          is kept in this browser.
        </p>
        <p className="footer-meta">
          {FILMS.length} films <span aria-hidden="true">·</span>{" "}
          {GENRES.length} genres
        </p>
      </footer>

      {selected && (
        <FilmDialog
          film={selected}
          saved={savedSet.has(selected.id)}
          onToggle={toggleSaved}
          onClose={closeFilm}
          returnFocus={returnFocus}
        />
      )}
    </div>
  );
}
