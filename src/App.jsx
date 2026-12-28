import { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Check,
  FileText,
  LayoutDashboard,
  LoaderCircle,
  Menu,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:5000/api"}/notes`;

function App() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);

  const loadNotes = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error("Could not load notes");
      const data = await response.json();
      setNotes(data);
    } catch (err) {
      setError(
        "Couldn't connect to the Notes API. Check your backend URL and server.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotes();
  }, []);

  const filteredNotes = useMemo(() => {
    return notes.filter((note) =>
      `${note.title} ${note.content}`
        .toLowerCase()
        .includes(search.toLowerCase()),
    );
  }, [notes, search]);

  const openCreateForm = () => {
    setEditingNote(null);
    setTitle("");
    setContent("");
    setShowForm(true);
  };

  const openEditForm = (note) => {
    setEditingNote(note);
    setTitle(note.title);
    setContent(note.content || "");
    setShowForm(true);
  };

  const saveNote = async (event) => {
    event.preventDefault();

    if (!title.trim()) {
      setError("Please enter a title for your note.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const response = await fetch(
        editingNote ? `${API_URL}/${editingNote._id}` : API_URL,
        {
          method: editingNote ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: title.trim(),
            content: content.trim(),
          }),
        },
      );

      if (!response.ok) throw new Error("Unable to save note");

      const savedNote = await response.json();

      if (editingNote) {
        setNotes((current) =>
          current.map((note) =>
            note._id === savedNote._id ? savedNote : note,
          ),
        );
      } else {
        setNotes((current) => [savedNote, ...current]);
      }

      setShowForm(false);
      setTitle("");
      setContent("");
      setEditingNote(null);
    } catch (err) {
      setError("Unable to save the note. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const deleteNote = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this note?",
    );
    if (!confirmed) return;

    try {
      const response = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Unable to delete note");
      setNotes((current) => current.filter((note) => note._id !== id));
    } catch (err) {
      setError("Unable to delete the note. Please try again.");
    }
  };

  const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="flex min-h-screen">
        <aside
          className={`${mobileMenu ? "flex" : "hidden"} fixed inset-y-0 left-0 z-30 w-64 flex-col border-r border-slate-200 bg-white p-6 md:static md:flex`}
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <BookOpen size={21} />
            </div>
            <div>
              <p className="text-lg font-bold tracking-tight text-slate-900">
                notely
              </p>
              <p className="text-xs text-slate-400">Your thinking space</p>
            </div>
          </div>

          <div className="mt-12">
            <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Workspace
            </p>
            <button className="flex w-full items-center gap-3 rounded-xl bg-indigo-50 px-3 py-3 text-sm font-semibold text-indigo-700">
              <LayoutDashboard size={18} /> All notes
              <span className="ml-auto rounded-lg bg-white px-2 py-0.5 text-xs">
                {notes.length}
              </span>
            </button>
          </div>

          <div className="mt-auto rounded-2xl bg-slate-50 p-4">
            <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
              <Sparkles size={18} />
            </div>
            <p className="text-sm font-semibold text-slate-800">
              A little space for big ideas.
            </p>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              Capture thoughts, keep track of ideas, and stay organised.
            </p>
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setMobileMenu(!mobileMenu)}
                  className="rounded-lg p-2 text-slate-500 md:hidden"
                  aria-label="Toggle menu"
                >
                  <Menu size={20} />
                </button>
                <div>
                  <p className="text-sm text-slate-500">Workspace / Notes</p>
                  <h1 className="text-xl font-bold tracking-tight text-slate-900">
                    My notes
                  </h1>
                </div>
              </div>
              <button
                onClick={openCreateForm}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
              >
                <Plus size={17} />{" "}
                <span className="hidden sm:inline">New note</span>
                <span className="sm:hidden">New</span>
              </button>
            </div>
          </header>

          <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
            <section className="mb-8 rounded-3xl bg-gradient-to-r from-indigo-600 to-violet-600 p-6 text-white shadow-sm sm:p-8">
              <div className="max-w-2xl">
                <p className="mb-2 text-sm font-medium text-indigo-100">
                  YOUR PERSONAL WORKSPACE
                </p>
                <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                  Make room for your next great idea.
                </h2>
                <p className="mt-2 max-w-xl text-sm leading-6 text-indigo-100">
                  A simple place to write things down, organise your thoughts,
                  and pick up where you left off.
                </p>
                <button
                  onClick={openCreateForm}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-indigo-700 hover:bg-indigo-50"
                >
                  <Plus size={17} /> Create a note
                </button>
              </div>
            </section>

            <section className="mb-6 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-500">
                    Total notes
                  </p>
                  <FileText className="text-indigo-500" size={19} />
                </div>
                <p className="mt-3 text-3xl font-bold text-slate-900">
                  {notes.length}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Notes in your workspace
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-500">
                    Recently updated
                  </p>
                  <Pencil className="text-emerald-500" size={19} />
                </div>
                <p className="mt-3 text-3xl font-bold text-slate-900">
                  {
                    notes.filter(
                      (note) =>
                        Date.now() - new Date(note.updatedAt).getTime() <
                        7 * 86400000,
                    ).length
                  }
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Updated in the last 7 days
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-500">
                    Workspace status
                  </p>
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                </div>
                <p className="mt-3 text-xl font-bold text-slate-900">All set</p>
                <p className="mt-1 text-xs text-slate-400">
                  Ready for your ideas
                </p>
              </div>
            </section>

            <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-lg font-bold text-slate-900">All notes</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Your thoughts, gathered in one place.
                </p>
              </div>
              <div className="relative w-full sm:max-w-xs">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  size={17}
                />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search your notes..."
                  className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
                />
              </div>
            </div>

            {error && (
              <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {error}
                <button
                  onClick={() => setError("")}
                  className="float-right font-semibold"
                >
                  Dismiss
                </button>
              </div>
            )}

            {loading ? (
              <div className="flex min-h-48 items-center justify-center gap-2 text-sm text-slate-500">
                <LoaderCircle className="animate-spin" size={19} /> Loading your
                notes...
              </div>
            ) : filteredNotes.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                  <FileText size={22} />
                </div>
                <h4 className="mt-4 font-semibold text-slate-900">
                  {search ? "No matching notes" : "Your notes start here"}
                </h4>
                <p className="mt-1 text-sm text-slate-500">
                  {search
                    ? "Try another search term."
                    : "Create your first note and keep your ideas close."}
                </p>
                {!search && (
                  <button
                    onClick={openCreateForm}
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                  >
                    <Plus size={16} /> Create note
                  </button>
                )}
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {filteredNotes.map((note, index) => (
                  <article
                    key={note._id}
                    className="group flex min-h-52 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
                  >
                    <div className="mb-4 flex items-start justify-between gap-3">
                      <div
                        className={`flex h-9 w-9 items-center justify-center rounded-xl ${["bg-amber-50 text-amber-600", "bg-indigo-50 text-indigo-600", "bg-emerald-50 text-emerald-600"][index % 3]}`}
                      >
                        <FileText size={18} />
                      </div>
                      <div className="flex gap-1 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
                        <button
                          onClick={() => openEditForm(note)}
                          className="rounded-lg p-2 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600"
                          aria-label="Edit note"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          onClick={() => deleteNote(note._id)}
                          className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          aria-label="Delete note"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                    <h4 className="line-clamp-1 font-semibold text-slate-900">
                      {note.title}
                    </h4>
                    <p className="mt-2 line-clamp-4 flex-1 whitespace-pre-wrap text-sm leading-6 text-slate-500">
                      {note.content || "No additional details."}
                    </p>
                    <div className="mt-5 border-t border-slate-100 pt-3 text-xs text-slate-400">
                      Updated {formatDate(note.updatedAt)}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="mb-6 flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-indigo-600">
                  {editingNote ? "EDIT NOTE" : "NEW NOTE"}
                </p>
                <h3 className="mt-1 text-xl font-bold text-slate-900">
                  {editingNote ? "Update your note" : "Create a note"}
                </h3>
              </div>
              <button
                onClick={() => setShowForm(false)}
                className="rounded-xl p-2 text-slate-400 hover:bg-slate-100"
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={saveNote}>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Title
              </label>
              <input
                autoFocus
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={100}
                placeholder="Give your note a title"
                className="mb-5 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
              />
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Description
              </label>
              <textarea
                value={content}
                onChange={(event) => setContent(event.target.value)}
                rows={6}
                placeholder="Write your thoughts here..."
                className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm leading-6 outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
              />
              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  disabled={saving}
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  {saving ? (
                    <LoaderCircle className="animate-spin" size={16} />
                  ) : (
                    <Check size={16} />
                  )}
                  {saving
                    ? "Saving..."
                    : editingNote
                      ? "Save changes"
                      : "Create note"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
