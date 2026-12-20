import { useEffect, useRef, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import {
  Layers,
  LayoutGrid,
  Bookmark,
  Palette,
  Sun,
  Box,
  Camera,
  PanelsTopLeft,
  AudioLines,
  SlidersHorizontal,
  Music2,
  Keyboard,
  Search,
  WandSparkles,
  Plus,
  Copy,
  Check,
  X,
  Menu,
  List,
  ArrowDownWideNarrow,
  ChevronDown,
  Play,
  Square,
  Grid2X2,
} from "lucide-react";
import "@fontsource-variable/inter/index.css";
import "./style.css";
import { categories, library, type Entry, type Category } from "./library";
import { play, stop } from "./audio";

const icons = [
  Palette,
  Sun,
  Box,
  Camera,
  PanelsTopLeft,
  AudioLines,
  SlidersHorizontal,
  Music2,
];
type Page = Category | "All References" | "Saved";
function read(key: string): string[] {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "[]").filter(
      (name: string) => library.some((item) => item.name === name),
    );
  } catch {
    return [];
  }
}
function toggle(values: string[], name: string) {
  return values.includes(name)
    ? values.filter((v) => v !== name)
    : [...values, name];
}
function Modal({
  close,
  children,
}: {
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby="modal-heading"
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="inside">
        <button className="close icon" aria-label="Close" onClick={close}>
          <X />
        </button>
        {children}
      </div>
    </dialog>
  );
}
function App() {
  const [page, setPage] = useState<Page>("Art Styles");
  const [tag, setTag] = useState("All");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("Featured");
  const [list, setList] = useState(false);
  const [saved, setSaved] = useState(() => read("saved"));
  const [prompt, setPrompt] = useState(() => read("prompt"));
  const [subject, setSubject] = useState(
    () => localStorage.getItem("subject") || "",
  );
  const [modal, setModal] = useState<Entry | "builder" | "keys" | null>(null);
  const [mobile, setMobile] = useState(false);
  const [playing, setPlaying] = useState("");
  const [notice, setNotice] = useState("");
  const timer = useRef<number>(0);
  const search = useRef<HTMLInputElement>(null);
  function notify(message: string) {
    setNotice(message);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setNotice(""), 2000);
  }
  useEffect(() => {
    try {
      localStorage.setItem("saved", JSON.stringify(saved));
      localStorage.setItem("prompt", JSON.stringify(prompt));
      localStorage.setItem("subject", subject);
    } catch {
      notify("Local storage unavailable");
    }
  }, [saved, prompt, subject]);
  function silence() {
    stop();
    setPlaying("");
  }
  function close() {
    setModal(null);
    silence();
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") setMobile(false);
      if (
        modal ||
        e.ctrlKey ||
        e.altKey ||
        e.metaKey ||
        e.target instanceof HTMLInputElement
      )
        return;
      if (e.key === "/") {
        e.preventDefault();
        setMobile(false);
        search.current?.focus();
      }
      if (e.key === "?") setModal("keys");
      if (e.key.toLowerCase() === "b") setModal("builder");
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [modal]);
  function reset() {
    setTag("All");
    silence();
    window.scrollTo(0, 0);
  }
  function navigate(next: Page) {
    reset();
    setPage(next);
    setQuery("");
    setMobile(false);
  }
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const searching = terms.length > 0;
  const pool = library.filter((e) =>
    searching
      ? terms.every((term) =>
          [e.name, e.tag, e.group, e.description, e.keywords, e.prompt]
            .join(" ")
            .toLowerCase()
            .includes(term),
        )
      : page === "Saved"
        ? saved.includes(e.name)
        : page === "All References" || page === e.group,
  );
  const filterByGroup =
    searching || page === "All References" || page === "Saved";
  const field = filterByGroup ? "group" : "tag";
  const tags = ["All", ...new Set(pool.map((e) => e[field]))];
  const results = pool.filter((e) => tag === "All" || e[field] === tag);
  if (sort !== "Featured")
    results.sort(
      (a, b) => a.name.localeCompare(b.name) * (sort === "A–Z" ? 1 : -1),
    );
  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      notify("Prompt copied");
    } catch {
      window.prompt("Copy the prompt", value);
    }
  }
  function include(name: string) {
    setPrompt(toggle(prompt, name));
    notify(prompt.includes(name) ? "Removed from prompt" : "Added to prompt");
  }
  function nav(name: Page, Icon: typeof Palette, count?: number) {
    return (
      <button
        key={name}
        onClick={() => navigate(name)}
        className={page === name && !searching ? "active" : ""}
      >
        <Icon />
        {name}
        {count !== undefined && <small>{count}</small>}
      </button>
    );
  }
  function preview(e: Entry) {
    if (e.group === "UI Styles")
      return (
        <div className={"media ui " + e.media}>
          <span>Start game</span>
        </div>
      );
    if (!isNaN(Number(e.media)))
      return (
        <img
          loading="lazy"
          className="media"
          alt={e.name + " example"}
          src={"/" + e.media + ".webp"}
        />
      );
    const active = playing === e.media;
    return (
      <button
        className={"media audio " + (active ? "playing" : "")}
        aria-label={(active ? "Stop " : "Play ") + e.name}
        onClick={() => {
          silence();
          if (!active) {
            try {
              play(e.media, () => setPlaying(""));
              setPlaying(e.media);
            } catch {
              notify("Audio unavailable");
            }
          }
        }}
      >
        <span>
          {active ? (
            <Square fill="currentColor" />
          ) : (
            <Play fill="currentColor" />
          )}
        </span>
        <div className="wave">
          {Array.from({ length: 48 }, (_, i) => (
            <i
              key={i}
              style={{
                height:
                  10 +
                  Math.abs(
                    Math.sin(i * 17 + e.name.length) * Math.cos(i * 0.13),
                  ) *
                    88 +
                  "%",
                animationDelay: -i * 0.12 + "s",
              }}
            />
          ))}
        </div>
      </button>
    );
  }
  function actions(e: Entry, expanded = false) {
    const added = prompt.includes(e.name);
    return (
      <footer>
        <button onClick={() => copy(e.prompt)}>
          <Copy />
          Copy prompt
        </button>
        <button
          className={"add " + (added ? "on" : "")}
          aria-pressed={added}
          title={(added ? "Remove from" : "Add to") + " prompt builder"}
          aria-label={
            (added ? "Remove " : "Add ") +
            e.name +
            (added ? " from" : " to") +
            " prompt builder"
          }
          onClick={() => include(e.name)}
        >
          {added ? <Check /> : <Plus />}
          {expanded && (added ? "Added" : "Add to prompt")}
        </button>
      </footer>
    );
  }
  const selected = prompt.map((name) => library.find((e) => e.name === name)!);
  const combined = [subject.trim(), ...selected.map((e) => e.prompt)]
    .filter(Boolean)
    .join("\n");
  return (
    <>
      {mobile && (
        <button
          className="shade"
          aria-label="Close navigation"
          onClick={() => setMobile(false)}
        />
      )}
      <aside className={mobile ? "open" : ""}>
        <div className="brand">
          <Layers />
          Cuebook
        </div>
        <nav>
          <h3>Library</h3>
          {nav("All References", LayoutGrid, library.length)}
          {nav("Saved", Bookmark, saved.length)}
          <h3>Visuals</h3>
          {categories.slice(0, 5).map((g, i) => nav(g, icons[i]))}
          <h3>Audio</h3>
          {categories.slice(5).map((g, i) => nav(g, icons[i + 5]))}
        </nav>
        <button className="keys" onClick={() => setModal("keys")}>
          <Keyboard />
          Keyboard shortcuts<kbd>?</kbd>
        </button>
      </aside>
      <main>
        <header>
          <button
            className="hamburger icon"
            onClick={() => setMobile(true)}
            aria-label="Open navigation"
          >
            <Menu />
          </button>
          <label className="search">
            <Search />
            <input
              ref={search}
              value={query}
              placeholder="Search all references..."
              aria-label="Search all references"
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  setQuery("");
                  reset();
                  e.currentTarget.blur();
                }
              }}
              onChange={(e) => {
                setQuery(e.target.value);
                reset();
              }}
            />
            {query ? (
              <button
                aria-label="Clear search"
                onClick={() => {
                  setQuery("");
                  reset();
                }}
              >
                <X />
              </button>
            ) : (
              <kbd>/</kbd>
            )}
          </label>
          <button
            className="primary"
            aria-label="Prompt builder"
            onClick={() => setModal("builder")}
          >
            <WandSparkles />
            <span>Prompt builder</span>
            {prompt.length > 0 && <b>{prompt.length}</b>}
          </button>
        </header>
        <section>
          <h1>
            {searching ? "Search results" : page}
            <small>{results.length}</small>
          </h1>
          <div className="toolbar">
            <div className="filters">
              {tags.length > 1 &&
                tags.map((t) => (
                  <button
                    className={t === tag ? "chosen" : ""}
                    aria-pressed={t === tag}
                    key={t}
                    onClick={() => {
                      silence();
                      setTag(t);
                    }}
                  >
                    {t}
                  </button>
                ))}
            </div>
            <div className="view">
              <label className="sort">
                <ArrowDownWideNarrow />
                {sort}
                <ChevronDown />
                <select
                  aria-label="Sort references"
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                >
                  {["Featured", "A–Z", "Z–A"].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
              <div className="switch">
                <button
                  aria-label="Grid view"
                  aria-pressed={!list}
                  onClick={() => setList(false)}
                >
                  <Grid2X2 />
                </button>
                <button
                  aria-label="List view"
                  aria-pressed={list}
                  onClick={() => setList(true)}
                >
                  <List />
                </button>
              </div>
            </div>
          </div>
          <div className={"grid " + (list ? "list" : "")}>
            {results.map((e) => {
              const marked = saved.includes(e.name);
              return (
                <article key={e.name}>
                  {preview(e)}
                  <button
                    className={"save " + (marked ? "marked" : "")}
                    aria-label={(marked ? "Unsave " : "Save ") + e.name}
                    aria-pressed={marked}
                    onClick={() => {
                      if (
                        page === "Saved" &&
                        !searching &&
                        results.length === 1
                      )
                        setTag("All");
                      setSaved(toggle(saved, e.name));
                    }}
                  >
                    <Bookmark fill={marked ? "currentColor" : "none"} />
                  </button>
                  <div className="body">
                    <h2>
                      <button
                        onClick={() => {
                          silence();
                          setModal(e);
                        }}
                      >
                        {e.name}
                      </button>
                    </h2>
                    <p>{e.description}</p>
                    {actions(e)}
                  </div>
                </article>
              );
            })}
          </div>
          {!results.length && (
            <div className="empty">
              {searching ? (
                <>
                  <Search />
                  <h2>No matches</h2>
                  <p>Try a shorter phrase like “glow” or “echo”.</p>
                </>
              ) : (
                <>
                  <Bookmark />
                  <h2>No saved references yet</h2>
                  <p>Use the bookmark on any card to save it here.</p>
                </>
              )}
              <button
                className="primary"
                onClick={() => navigate("All References")}
              >
                Browse all references
              </button>
            </div>
          )}
        </section>
      </main>
      {modal && (
        <Modal close={close}>
          {modal === "keys" ? (
            <>
              <h2 id="modal-heading">Keyboard shortcuts</h2>
              {[
                ["Search", "/"],
                ["Prompt builder", "B"],
                ["Show shortcuts", "?"],
                ["Close or clear search", "Esc"],
              ].map(([label, key]) => (
                <p className="line" key={key}>
                  {label}
                  <kbd>{key}</kbd>
                </p>
              ))}
            </>
          ) : modal === "builder" ? (
            <>
              <h2 id="modal-heading">Prompt builder</h2>
              <input
                className="subject"
                aria-label="What are you building?"
                placeholder="What are you building? (optional)"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
              {selected.map((e) => (
                <div className="line" key={e.name}>
                  {e.name}
                  <button
                    aria-label={"Remove " + e.name}
                    onClick={() => include(e.name)}
                  >
                    <X />
                  </button>
                </div>
              ))}
              {!selected.length && (
                <p>
                  Use the + on any reference to combine its prompt with others
                  here.
                </p>
              )}
              {combined && <div className="sample">{combined}</div>}
              <button
                className="primary"
                disabled={!combined}
                onClick={() => copy(combined)}
              >
                <Copy />
                Copy prompt
              </button>
            </>
          ) : (
            <>
              {preview(modal)}
              <h3>
                {modal.group} / {modal.tag}
              </h3>
              <h2 id="modal-heading">{modal.name}</h2>
              <p>{modal.description}</p>
              <h3>Example prompt</h3>
              <div className="sample">{modal.prompt}</div>
              {actions(modal, true)}
            </>
          )}
        </Modal>
      )}
      {notice && (
        <div
          role="status"
          className="toast"
          popover="manual"
          ref={(el) => {
            el?.showPopover();
          }}
        >
          {notice}
        </div>
      )}
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
