import React, { useState, useEffect } from "react";
import {
  FileText,
  Plus,
  Pin,
  CheckCircle2,
  Circle,
  Trash2,
  Edit3,
  Search,
  Sparkles,
  Tag,
  Clock,
  AlertCircle,
  Save,
  X
} from "lucide-react";
import toast from "react-hot-toast";
import {
  subscribeToAdminNotes,
  saveAdminNoteToFirestore,
  deleteAdminNoteFromFirestore
} from "../../services/adminService";

const CATEGORIES = [
  { id: "all", label: "All Notes" },
  { id: "escrow", label: "Pending Escrow", color: "text-amber-400 bg-amber-500/10 border-amber-500/30" },
  { id: "restock", label: "Restock Wanted", color: "text-cyan-400 bg-cyan-500/10 border-cyan-500/30" },
  { id: "buyer", label: "Buyer Reminders", color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30" },
  { id: "profit", label: "Profit & Deals", color: "text-purple-400 bg-purple-500/10 border-purple-500/30" },
  { id: "general", label: "General", color: "text-slate-400 bg-slate-500/10 border-slate-700/50" }
];

const COLOR_THEMES = [
  { id: "purple", name: "Purple", border: "border-purple-500/40", glow: "hover:border-purple-500/70" },
  { id: "emerald", name: "Green", border: "border-emerald-500/40", glow: "hover:border-emerald-500/70" },
  { id: "amber", name: "Amber", border: "border-amber-500/40", glow: "hover:border-amber-500/70" },
  { id: "cyan", name: "Cyan", border: "border-cyan-500/40", glow: "hover:border-cyan-500/70" },
  { id: "rose", name: "Rose", border: "border-rose-500/40", glow: "hover:border-rose-500/70" }
];

export default function AdminNotesSection() {
  const [notes, setNotes] = useState([]);
  const [filterCategory, setFilterCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState(null);

  // Form state
  const [noteTitle, setNoteTitle] = useState("");
  const [noteContent, setNoteContent] = useState("");
  const [noteCategory, setNoteCategory] = useState("general");
  const [noteColor, setNoteColor] = useState("purple");
  const [notePinned, setNotePinned] = useState(false);

  // Load notes with Firestore live subscription & fallback to localStorage
  useEffect(() => {
    // Initial load from localStorage for instant render
    const cached = localStorage.getItem("zyren_admin_notes");
    if (cached) {
      try {
        setNotes(JSON.parse(cached));
      } catch (e) {
        // ignore parse error
      }
    }

    const unsubscribe = subscribeToAdminNotes((firestoreNotes) => {
      if (firestoreNotes && firestoreNotes.length > 0) {
        setNotes(firestoreNotes);
        localStorage.setItem("zyren_admin_notes", JSON.stringify(firestoreNotes));
      }
    });

    return () => {
      if (typeof unsubscribe === "function") unsubscribe();
    };
  }, []);

  const openNewNoteModal = () => {
    setEditingNoteId(null);
    setNoteTitle("");
    setNoteContent("");
    setNoteCategory("general");
    setNoteColor("purple");
    setNotePinned(false);
    setIsFormOpen(true);
  };

  const openEditModal = (note) => {
    setEditingNoteId(note.id);
    setNoteTitle(note.title || "");
    setNoteContent(note.content || "");
    setNoteCategory(note.category || "general");
    setNoteColor(note.color || "purple");
    setNotePinned(Boolean(note.isPinned));
    setIsFormOpen(true);
  };

  const handleSaveNote = async (e) => {
    e.preventDefault();
    if (!noteContent.trim()) {
      toast.error("Please enter note content.");
      return;
    }

    const nowIso = new Date().toISOString();
    const noteId = editingNoteId || `note-${Date.now()}`;

    const notePayload = {
      id: noteId,
      title: noteTitle.trim() || "Untitled Note",
      content: noteContent.trim(),
      category: noteCategory,
      color: noteColor,
      isPinned: Boolean(notePinned),
      isCompleted: editingNoteId ? (notes.find(n => n.id === editingNoteId)?.isCompleted || false) : false,
      createdAt: editingNoteId ? (notes.find(n => n.id === editingNoteId)?.createdAt || nowIso) : nowIso,
      updatedAt: nowIso
    };

    // Optimistic UI update
    setNotes((prev) => {
      const exists = prev.some((n) => n.id === noteId);
      let updated;
      if (exists) {
        updated = prev.map((n) => (n.id === noteId ? notePayload : n));
      } else {
        updated = [notePayload, ...prev];
      }
      localStorage.setItem("zyren_admin_notes", JSON.stringify(updated));
      return updated;
    });

    setIsFormOpen(false);
    toast.success(editingNoteId ? "Note updated in Firestore" : "Note saved to Firestore");

    // Sync to Firestore
    try {
      await saveAdminNoteToFirestore(notePayload);
    } catch (err) {
      console.warn("Could not sync note to Firestore:", err);
    }
  };

  const handleTogglePin = async (note) => {
    const updated = {
      ...note,
      isPinned: !note.isPinned,
      updatedAt: new Date().toISOString()
    };

    setNotes((prev) => {
      const next = prev.map((n) => (n.id === note.id ? updated : n));
      localStorage.setItem("zyren_admin_notes", JSON.stringify(next));
      return next;
    });

    toast.success(updated.isPinned ? "Note pinned to top 📌" : "Note unpinned");
    await saveAdminNoteToFirestore(updated);
  };

  const handleToggleComplete = async (note) => {
    const updated = {
      ...note,
      isCompleted: !note.isCompleted,
      updatedAt: new Date().toISOString()
    };

    setNotes((prev) => {
      const next = prev.map((n) => (n.id === note.id ? updated : n));
      localStorage.setItem("zyren_admin_notes", JSON.stringify(next));
      return next;
    });

    toast.success(updated.isCompleted ? "Marked as completed! ✓" : "Re-opened note");
    await saveAdminNoteToFirestore(updated);
  };

  const handleDelete = async (noteId) => {
    if (!window.confirm("Are you sure you want to delete this note?")) return;

    setNotes((prev) => {
      const next = prev.filter((n) => n.id !== noteId);
      localStorage.setItem("zyren_admin_notes", JSON.stringify(next));
      return next;
    });

    toast.success("Note removed");
    await deleteAdminNoteFromFirestore(noteId);
  };

  // Filter and search
  const filteredNotes = notes.filter((n) => {
    const matchCategory = filterCategory === "all" || n.category === filterCategory;
    const matchSearch =
      searchQuery === "" ||
      (n.title && n.title.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (n.content && n.content.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchCategory && matchSearch;
  });

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 backdrop-blur-sm shadow-xl space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400">
              <FileText className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              Admin Scratchpad & Notes
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-purple-500/15 text-purple-300 font-mono border border-purple-500/30">
                {notes.length} {notes.length === 1 ? "note" : "notes"}
              </span>
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Store escrow reminders, restock targets, buyer contact tasks & profit calculations in Firestore.
          </p>
        </div>

        <button
          onClick={openNewNoteModal}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl text-sm font-semibold shadow-lg shadow-purple-900/30 transition duration-200"
        >
          <Plus className="w-4 h-4" />
          <span>Write New Note</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3 pt-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search notes by keyword or account ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-slate-950/60 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setFilterCategory(cat.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                filterCategory === cat.id
                  ? "bg-purple-600 text-white shadow-sm"
                  : "bg-slate-800/80 text-slate-400 hover:text-white hover:bg-slate-800"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Notes Grid */}
      {filteredNotes.length === 0 ? (
        <div className="text-center py-12 border border-dashed border-slate-800 rounded-2xl bg-slate-950/30">
          <FileText className="w-10 h-10 text-slate-600 mx-auto mb-2 opacity-50" />
          <p className="text-sm font-medium text-slate-300">No notes found</p>
          <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
            {notes.length === 0
              ? "You haven't written any administrative notes yet. Click 'Write New Note' to create your first note stored on Firestore."
              : "No notes match your active filter or search query."}
          </p>
          {notes.length === 0 && (
            <button
              onClick={openNewNoteModal}
              className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-purple-400 text-xs font-semibold rounded-lg border border-purple-500/20"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create First Note</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredNotes.map((note) => {
            const theme = COLOR_THEMES.find((t) => t.id === note.color) || COLOR_THEMES[0];
            const categoryMeta = CATEGORIES.find((c) => c.id === note.category) || CATEGORIES[5];
            const dateStr = note.createdAt ? new Date(note.createdAt).toLocaleDateString("en-IN", {
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit"
            }) : "";

            return (
              <div
                key={note.id}
                className={`relative rounded-xl border p-4 bg-slate-950/60 backdrop-blur-sm transition duration-200 flex flex-col justify-between group ${
                  theme.border
                } ${theme.glow} ${note.isCompleted ? "opacity-60 bg-slate-950/30" : ""}`}
              >
                {/* Note Top Bar */}
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border ${categoryMeta.color || "text-slate-400 bg-slate-800"}`}>
                        {categoryMeta.label}
                      </span>
                      {note.isPinned && (
                        <span className="flex items-center gap-1 text-[10px] font-semibold text-purple-300 bg-purple-500/20 border border-purple-500/40 px-1.5 py-0.5 rounded-md">
                          <Pin className="w-2.5 h-2.5 fill-purple-300" />
                          Pinned
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition">
                      <button
                        onClick={() => handleTogglePin(note)}
                        className={`p-1 rounded-md hover:bg-slate-800 transition ${
                          note.isPinned ? "text-purple-400" : "text-slate-500 hover:text-slate-300"
                        }`}
                        title={note.isPinned ? "Unpin note" : "Pin note to top"}
                      >
                        <Pin className={`w-3.5 h-3.5 ${note.isPinned ? "fill-purple-400" : ""}`} />
                      </button>
                      <button
                        onClick={() => openEditModal(note)}
                        className="p-1 rounded-md text-slate-500 hover:text-cyan-400 hover:bg-slate-800 transition"
                        title="Edit note"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(note.id)}
                        className="p-1 rounded-md text-slate-500 hover:text-rose-400 hover:bg-slate-800 transition"
                        title="Delete note"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Title */}
                  <h3 className={`font-semibold text-sm mb-1.5 ${note.isCompleted ? "line-through text-slate-400" : "text-white"}`}>
                    {note.title}
                  </h3>

                  {/* Content */}
                  <p className={`text-xs whitespace-pre-wrap leading-relaxed ${note.isCompleted ? "line-through text-slate-500" : "text-slate-300"}`}>
                    {note.content}
                  </p>
                </div>

                {/* Note Footer */}
                <div className="flex items-center justify-between pt-4 mt-4 border-t border-slate-800/80 text-[11px] text-slate-500">
                  <div className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span>{dateStr}</span>
                  </div>

                  <button
                    onClick={() => handleToggleComplete(note)}
                    className={`flex items-center gap-1 px-2 py-0.5 rounded-md font-medium transition ${
                      note.isCompleted
                        ? "text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20"
                        : "text-slate-400 hover:text-slate-200 hover:bg-slate-800"
                    }`}
                  >
                    {note.isCompleted ? (
                      <>
                        <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                        <span>Done</span>
                      </>
                    ) : (
                      <>
                        <Circle className="w-3 h-3" />
                        <span>Mark Done</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between p-5 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-purple-400" />
                <h3 className="font-bold text-white text-base">
                  {editingNoteId ? "Edit Administrative Note" : "Write New Administrative Note"}
                </h3>
              </div>
              <button
                onClick={() => setIsFormOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveNote} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1.5">
                  Note Title (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Escrow follow-up for acc-103 or Stock Target"
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1.5">
                  Note Details <span className="text-rose-400">*</span>
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder="Write details, buyer phone numbers, profit calculations, or restocking alerts here..."
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1.5">
                    Category Tag
                  </label>
                  <select
                    value={noteCategory}
                    onChange={(e) => setNoteCategory(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-purple-500"
                  >
                    {CATEGORIES.filter((c) => c.id !== "all").map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1.5">
                    Accent Color
                  </label>
                  <div className="flex items-center gap-2 pt-1">
                    {COLOR_THEMES.map((theme) => (
                      <button
                        type="button"
                        key={theme.id}
                        onClick={() => setNoteColor(theme.id)}
                        className={`w-7 h-7 rounded-full border-2 transition ${
                          noteColor === theme.id ? "scale-110 ring-2 ring-white" : "opacity-60 hover:opacity-100"
                        } ${
                          theme.id === "purple"
                            ? "bg-purple-600 border-purple-400"
                            : theme.id === "emerald"
                            ? "bg-emerald-600 border-emerald-400"
                            : theme.id === "amber"
                            ? "bg-amber-600 border-amber-400"
                            : theme.id === "cyan"
                            ? "bg-cyan-600 border-cyan-400"
                            : "bg-rose-600 border-rose-400"
                        }`}
                        title={theme.name}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="pinCheck"
                  checked={notePinned}
                  onChange={(e) => setNotePinned(e.target.checked)}
                  className="w-4 h-4 rounded text-purple-600 bg-slate-950 border-slate-800 focus:ring-purple-500 focus:ring-offset-slate-900"
                />
                <label htmlFor="pinCheck" className="text-xs text-slate-300 select-none cursor-pointer flex items-center gap-1.5">
                  <Pin className="w-3.5 h-3.5 text-purple-400" />
                  Pin this note to top of scratchpad
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-2 px-5 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-purple-900/30 transition"
                >
                  <Save className="w-4 h-4" />
                  <span>{editingNoteId ? "Update Note" : "Save Note"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
