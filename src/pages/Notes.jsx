import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, X } from "lucide-react";
import { createPageUrl } from "@/utils";
import { useScrollBehavior } from "../components/scroll/useScrollBehavior";
import { getSubscriptionStatus } from "../components/paywall/paywallUtils";
import { useNavigate } from "react-router-dom";

export default function NotesPage() {
  const navigate = useNavigate();
  const [showForm, setShowForm] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [selectedNote, setSelectedNote] = useState(null);
  const [formData, setFormData] = useState({
    category: "food",
    content: "",
    tags: ""
  });
  const [isPremium, setIsPremium] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const startYRef = useRef(0);

  const queryClient = useQueryClient();
  
  // Preserve scroll on Notes
  useScrollBehavior("preserve");

  // CRITICAL: Guard - check authentication and subscription
  useEffect(() => {
    const checkAccess = async () => {
      try {
        await base44.auth.me();
      } catch {
        console.log("[NOTES] Not authenticated -> Routing to RootGate");
        navigate(createPageUrl("RootGate"), { replace: true });
        return;
      }

      const subscriptionResult = getSubscriptionStatus();
      const hasAccess = 
        subscriptionResult.status === "active" || 
        subscriptionResult.status === "trial_active";
      
      if (!hasAccess) {
        console.log("[NOTES] No subscription -> Routing to StartMembership");
        navigate(createPageUrl("StartMembership"), { replace: true });
        return;
      }

      setIsPremium(hasAccess);
    };

    checkAccess();
  }, [navigate]);

  // Pull-to-refresh
  const handleTouchStart = (e) => {
    if (window.scrollY === 0) {
      startYRef.current = e.touches[0].clientY;
    }
  };

  const handleTouchMove = (e) => {
    if (window.scrollY === 0 && !isRefreshing) {
      const currentY = e.touches[0].clientY;
      const diff = currentY - startYRef.current;
      
      if (diff > 80) {
        setIsRefreshing(true);
        queryClient.invalidateQueries({ queryKey: ['notes'] });
        setTimeout(() => setIsRefreshing(false), 1000);
      }
    }
  };

  useEffect(() => {
    document.addEventListener("touchstart", handleTouchStart);
    document.addEventListener("touchmove", handleTouchMove);
    return () => {
      document.removeEventListener("touchstart", handleTouchStart);
      document.removeEventListener("touchmove", handleTouchMove);
    };
  }, [isRefreshing, queryClient]);



  const { data: notes = [] } = useQuery({
    queryKey: ['notes'],
    queryFn: () => base44.entities.Note.list("-created_at", 100),
    initialData: [],
  });

  const createNoteMutation = useMutation({
    mutationFn: (noteData) => base44.entities.Note.create({
      ...noteData,
      created_at: new Date().toISOString()
    }),
    onMutate: async (newNote) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['notes'] });
      
      // Snapshot previous value
      const previousNotes = queryClient.getQueryData(['notes']);
      
      // Optimistically update
      queryClient.setQueryData(['notes'], (old = []) => [
        { ...newNote, id: `temp-${Date.now()}`, created_at: new Date().toISOString() },
        ...old
      ]);
      
      return { previousNotes };
    },
    onError: (err, newNote, context) => {
      // Rollback on error
      queryClient.setQueryData(['notes'], context.previousNotes);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notes'] });
      resetForm();
    },
  });

  const updateNoteMutation = useMutation({
    mutationFn: ({ id, noteData }) => base44.entities.Note.update(id, noteData),
    onMutate: async ({ id, noteData }) => {
      await queryClient.cancelQueries({ queryKey: ['notes'] });
      const previousNotes = queryClient.getQueryData(['notes']);
      
      queryClient.setQueryData(['notes'], (old = []) =>
        old.map(note => note.id === id ? { ...note, ...noteData } : note)
      );
      
      return { previousNotes };
    },
    onError: (err, variables, context) => {
      queryClient.setQueryData(['notes'], context.previousNotes);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notes'] });
      resetForm();
      setSelectedNote(null);
    },
  });

  const deleteNoteMutation = useMutation({
    mutationFn: (id) => base44.entities.Note.delete(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['notes'] });
      const previousNotes = queryClient.getQueryData(['notes']);
      
      queryClient.setQueryData(['notes'], (old = []) =>
        old.filter(note => note.id !== id)
      );
      
      return { previousNotes };
    },
    onError: (err, id, context) => {
      queryClient.setQueryData(['notes'], context.previousNotes);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notes'] });
      setSelectedNote(null);
    },
  });

  const resetForm = () => {
    setFormData({ category: "food", content: "", tags: "" });
    setShowForm(false);
    setEditingNote(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Check note limit for free users (10 notes max)
    if (!isPremium && !editingNote && notes.length >= 10) {
      setShowForm(false);
      setShowUpgradeModal(true);
      return;
    }
    
    if (editingNote) {
      updateNoteMutation.mutate({ id: editingNote.id, noteData: formData });
    } else {
      createNoteMutation.mutate(formData);
    }
  };

  const handleEdit = (note) => {
    setEditingNote(note);
    setFormData({
      category: note.category,
      content: note.content,
      tags: note.tags || ""
    });
    setShowForm(true);
    setSelectedNote(null);
  };

  const handleDelete = (id) => {
    if (confirm("Delete this note?")) {
      deleteNoteMutation.mutate(id);
    }
  };

  const getCategoryColor = (category) => {
    const colors = {
      food: "#2E4A70",
      energy: "#F59E0B",
      sleep: "#8B5CF6"
    };
    return colors[category] || "#64748B";
  };

  const formatDate = (dateString) => {
    if (!dateString) return "Just now";
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return "Just now";
      return date.toLocaleDateString("en-US", { 
        month: "short", 
        day: "numeric",
        hour: "numeric",
        minute: "2-digit"
      });
    } catch (e) {
      return "Just now";
    }
  };

  return (
    <div 
      className="min-h-screen"
      style={{ 
        background: "linear-gradient(180deg, #F4F7FB 0%, #EEF3F8 100%)",
        paddingTop: "32px",
        paddingBottom: "140px",
        overflowY: "auto",
        overscrollBehavior: "contain"
      }}
    >
      {/* Pull-to-refresh indicator */}
      {isRefreshing && (
        <div
          style={{
            position: "fixed",
            top: "40px",
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 100,
            backgroundColor: "rgba(46, 74, 112, 0.95)",
            padding: "8px 16px",
            borderRadius: "20px",
            color: "#FFFFFF",
            fontSize: "13px",
            fontWeight: 500,
            animation: "fadeIn 200ms ease-out"
          }}
          className="font-inter"
        >
          Refreshing...
        </div>
      )}
      {/* Header */}
      <div className="px-6 mb-6">
        <h1 
          className="font-outfit text-center mb-6"
          style={{ 
            fontSize: "20px",
            fontWeight: 700,
            letterSpacing: "-0.01em",
            color: "#1A1A1A"
          }}
        >
          CYCLE
        </h1>
        <h2 
          className="font-outfit mb-2"
          style={{ 
            fontSize: "24px",
            fontWeight: 700,
            color: "#1A1D21"
          }}
        >
          Notebook
        </h2>
        <p 
          className="font-inter mb-2"
          style={{ 
            fontSize: "14px",
            color: "#6B7280"
          }}
        >
          Track foods, energy, and sleep so CYCLE can guide you better
        </p>
        
        {!isPremium && (
          <p 
            className="font-inter mb-4"
            style={{ 
              fontSize: "12px",
              color: notes.length >= 10 ? "#EF4444" : "#F59E0B",
              fontWeight: notes.length >= 10 ? 600 : 400
            }}
          >
            {notes.length}/10 notes {notes.length >= 10 ? "· Upgrade to add more" : "· Upgrade for unlimited"}
          </p>
        )}

        {/* Add Note Button */}
        <button
          onClick={() => setShowForm(true)}
          className="w-full flex items-center justify-center gap-2 py-4 rounded-3xl font-outfit transition-all duration-120 active:scale-105"
          style={{
            backgroundColor: "#2E4A70",
            color: "#FFFFFF",
            fontSize: "15px",
            fontWeight: 600,
            border: "none",
            boxShadow: "0 4px 12px rgba(46,74,112,0.25)"
          }}
        >
          <Plus className="w-5 h-5" strokeWidth={2.5} />
          Add Note
        </button>
      </div>

      {/* Notes List */}
      <div className="px-6" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        {notes.length === 0 ? (
          <div 
            className="rounded-3xl p-6 text-center"
            style={{
              backgroundColor: "#FFFFFF",
              boxShadow: "0 4px 16px rgba(0, 0, 0, 0.06)",
              border: "1px solid #E1E6ED"
            }}
          >
            <p className="font-inter" style={{ fontSize: "14px", color: "#6B7280" }}>
              No notes yet. Tap "Add Note" to get started.
            </p>
          </div>
        ) : (
          notes.map((note) => (
            <div
              key={note.id}
              onClick={() => setSelectedNote(note)}
              className="rounded-3xl p-4 transition-all duration-200 active:scale-98"
              style={{
                backgroundColor: "#FFFFFF",
                boxShadow: "0 4px 16px rgba(0, 0, 0, 0.06)",
                border: "1px solid #E1E6ED",
                cursor: "pointer"
              }}
            >
              <div className="flex items-start justify-between mb-2">
                <span 
                  className="font-inter px-3 py-1 rounded-full"
                  style={{
                    fontSize: "11px",
                    fontWeight: 600,
                    textTransform: "capitalize",
                    backgroundColor: getCategoryColor(note.category) + "20",
                    color: getCategoryColor(note.category)
                  }}
                >
                  {note.category}
                </span>
                <span className="font-inter" style={{ fontSize: "12px", color: "#9CA3AF" }}>
                  {formatDate(note.created_at)}
                </span>
              </div>
              <p 
                className="font-inter"
                style={{ 
                  fontSize: "14px",
                  color: "#1A1D21",
                  lineHeight: "1.5",
                  display: "-webkit-box",
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: "vertical",
                  overflow: "hidden"
                }}
              >
                {note.content}
              </p>
            </div>
          ))
        )}
      </div>

      {/* Add/Edit Form Modal */}
      {showForm && (
        <>
          <div 
            className="fixed inset-0 z-50"
            style={{
              backgroundColor: "rgba(0, 0, 0, 0.4)",
              animation: "overlayFadeIn 180ms ease-out"
            }}
            onClick={resetForm}
          />
          <div 
            className="fixed inset-0 z-50 flex items-center justify-center"
            style={{
              paddingTop: "max(env(safe-area-inset-top, 0px), 16px)",
              paddingBottom: "max(env(safe-area-inset-bottom, 0px), 16px)",
              paddingLeft: "24px",
              paddingRight: "24px"
            }}
          >
            <div 
              className="rounded-3xl p-6"
              style={{
                backgroundColor: "#FFFFFF",
                boxShadow: "0 8px 32px rgba(0,0,0,0.15)",
                animation: "modalSlideIn 240ms cubic-bezier(0.34, 1.56, 0.64, 1)",
                maxHeight: "85vh",
                overflowY: "auto",
                width: "100%",
                maxWidth: "400px"
              }}
            >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-outfit" style={{ fontSize: "18px", fontWeight: 700, color: "#1A1D21" }}>
                {editingNote ? "Edit Note" : "Add Note"}
              </h3>
              <button onClick={resetForm} style={{ background: "none", border: "none", cursor: "pointer" }}>
                <X className="w-6 h-6" style={{ color: "#6B7280" }} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              {/* Category chips */}
              <div className="mb-4">
                <label className="font-inter mb-2 block" style={{ fontSize: "13px", fontWeight: 600, color: "#64748B" }}>
                  Category
                </label>
                <div style={{ display: "flex", gap: "8px" }}>
                  {["food", "energy", "sleep"].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setFormData({ ...formData, category: cat })}
                      className="font-inter px-4 py-2 rounded-full transition-all duration-120"
                      style={{
                        fontSize: "13px",
                        fontWeight: 600,
                        textTransform: "capitalize",
                        backgroundColor: formData.category === cat ? getCategoryColor(cat) : "#F3F4F6",
                        color: formData.category === cat ? "#FFFFFF" : "#64748B",
                        border: "none",
                        cursor: "pointer"
                      }}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Content */}
              <div className="mb-4">
                <label className="font-inter mb-2 block" style={{ fontSize: "13px", fontWeight: 600, color: "#64748B" }}>
                  What happened?
                </label>
                <textarea
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  placeholder="Describe what you ate, how you felt, or your sleep quality..."
                  required
                  className="font-inter w-full p-3 rounded-2xl"
                  style={{
                    fontSize: "14px",
                    border: "1px solid #E5E7EB",
                    minHeight: "120px",
                    resize: "vertical"
                  }}
                />
              </div>

              {/* Tags */}
              <div className="mb-6">
                <label className="font-inter mb-2 block" style={{ fontSize: "13px", fontWeight: 600, color: "#64748B" }}>
                  Tags (optional)
                </label>
                <input
                  type="text"
                  value={formData.tags}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                  placeholder="breakfast, energized, 8h sleep"
                  className="font-inter w-full p-3 rounded-2xl"
                  style={{
                    fontSize: "14px",
                    border: "1px solid #E5E7EB"
                  }}
                />
              </div>

              {/* Buttons */}
              <div style={{ display: "flex", gap: "12px" }}>
                <button
                  type="button"
                  onClick={resetForm}
                  className="flex-1 font-outfit py-3 rounded-2xl transition-all duration-120 active:scale-98"
                  style={{
                    backgroundColor: "#F3F4F6",
                    color: "#1A1D21",
                    fontSize: "14px",
                    fontWeight: 600,
                    border: "none"
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 font-outfit py-3 rounded-2xl transition-all duration-120 active:scale-98"
                  style={{
                    backgroundColor: "#2E4A70",
                    color: "#FFFFFF",
                    fontSize: "14px",
                    fontWeight: 600,
                    border: "none",
                    boxShadow: "0 4px 12px rgba(46,74,112,0.2)"
                  }}
                >
                  Save
                </button>
              </div>
            </form>
            </div>
          </div>
        </>
      )}

      {/* View Note Modal */}
      {selectedNote && (
        <>
          <div 
            className="fixed inset-0 z-50"
            style={{
              backgroundColor: "rgba(0, 0, 0, 0.4)",
              animation: "overlayFadeIn 180ms ease-out"
            }}
            onClick={() => setSelectedNote(null)}
          />
          <div 
            className="fixed inset-0 z-50 flex items-center justify-center"
            style={{
              paddingTop: "max(env(safe-area-inset-top, 0px), 16px)",
              paddingBottom: "max(env(safe-area-inset-bottom, 0px), 16px)",
              paddingLeft: "24px",
              paddingRight: "24px"
            }}
          >
            <div 
              className="rounded-3xl p-6"
              style={{
                backgroundColor: "#FFFFFF",
                boxShadow: "0 8px 32px rgba(0,0,0,0.15)",
                animation: "modalSlideIn 240ms cubic-bezier(0.34, 1.56, 0.64, 1)",
                maxHeight: "85vh",
                overflowY: "auto",
                width: "100%",
                maxWidth: "400px"
              }}
            >
            <div className="flex items-center justify-between mb-4">
              <span 
                className="font-inter px-3 py-1 rounded-full"
                style={{
                  fontSize: "11px",
                  fontWeight: 600,
                  textTransform: "capitalize",
                  backgroundColor: getCategoryColor(selectedNote.category) + "20",
                  color: getCategoryColor(selectedNote.category)
                }}
              >
                {selectedNote.category}
              </span>
              <button onClick={() => setSelectedNote(null)} style={{ background: "none", border: "none", cursor: "pointer" }}>
                <X className="w-6 h-6" style={{ color: "#6B7280" }} />
              </button>
            </div>

            <p className="font-inter mb-2" style={{ fontSize: "12px", color: "#9CA3AF" }}>
              {formatDate(selectedNote.created_at)}
            </p>

            <p className="font-inter mb-4" style={{ fontSize: "14px", color: "#1A1D21", lineHeight: "1.6" }}>
              {selectedNote.content}
            </p>

            {selectedNote.tags && (
              <p className="font-inter mb-6" style={{ fontSize: "13px", color: "#6B7280" }}>
                Tags: {selectedNote.tags}
              </p>
            )}

            <div style={{ display: "flex", gap: "12px" }}>
              <button
                onClick={() => handleEdit(selectedNote)}
                className="flex-1 font-outfit py-3 rounded-2xl transition-all duration-120 active:scale-98"
                style={{
                  backgroundColor: "#2E4A70",
                  color: "#FFFFFF",
                  fontSize: "14px",
                  fontWeight: 600,
                  border: "none"
                }}
              >
                Edit
              </button>
              <button
                onClick={() => handleDelete(selectedNote.id)}
                className="flex-1 font-outfit py-3 rounded-2xl transition-all duration-120 active:scale-98"
                style={{
                  backgroundColor: "#EF4444",
                  color: "#FFFFFF",
                  fontSize: "14px",
                  fontWeight: 600,
                  border: "none"
                }}
              >
                Delete
              </button>
            </div>
            </div>
          </div>
        </>
      )}

      {/* Upgrade Modal */}
      {showUpgradeModal && (
        <>
          <div 
            className="fixed inset-0 z-50"
            style={{
              backgroundColor: "rgba(0, 0, 0, 0.4)",
              animation: "overlayFadeIn 180ms ease-out"
            }}
            onClick={() => setShowUpgradeModal(false)}
          />
          <div 
            className="fixed inset-0 z-50 flex items-center justify-center"
            style={{
              paddingTop: "max(env(safe-area-inset-top, 0px), 16px)",
              paddingBottom: "max(env(safe-area-inset-bottom, 0px), 16px)",
              paddingLeft: "24px",
              paddingRight: "24px"
            }}
          >
            <div 
              className="rounded-3xl p-6"
              style={{
                backgroundColor: "#FFFFFF",
                boxShadow: "0 8px 32px rgba(0,0,0,0.2)",
                animation: "modalSlideIn 240ms cubic-bezier(0.34, 1.56, 0.64, 1)",
                maxWidth: "400px",
                width: "100%",
                maxHeight: "85vh",
                overflowY: "auto"
              }}
            >
            <h3 className="font-outfit mb-3 text-center" style={{ fontSize: "22px", fontWeight: 700, color: "#1A1D21" }}>
              Unlock Unlimited Notes
            </h3>
            <p className="font-inter mb-6 text-center" style={{ fontSize: "14px", color: "#6B7280", lineHeight: "1.5" }}>
              You've reached the 10-note limit on the free plan. Upgrade to CYCLE+ for unlimited notes and full analytics.
            </p>
            
            <div className="mb-6" style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <div className="flex items-center gap-3">
                <div style={{ width: "4px", height: "4px", borderRadius: "2px", backgroundColor: "#2E4A70" }} />
                <span className="font-inter" style={{ fontSize: "13px", color: "#1A1D21" }}>Unlimited notes</span>
              </div>
              <div className="flex items-center gap-3">
                <div style={{ width: "4px", height: "4px", borderRadius: "2px", backgroundColor: "#2E4A70" }} />
                <span className="font-inter" style={{ fontSize: "13px", color: "#1A1D21" }}>Full analytics dashboard</span>
              </div>
              <div className="flex items-center gap-3">
                <div style={{ width: "4px", height: "4px", borderRadius: "2px", backgroundColor: "#2E4A70" }} />
                <span className="font-inter" style={{ fontSize: "13px", color: "#1A1D21" }}>1-hour fast extension</span>
              </div>
            </div>

            <button
              onClick={() => {
                setShowUpgradeModal(false);
                setTimeout(() => {
                  window.location.href = createPageUrl("Subscription");
                }, 200);
              }}
              className="w-full font-outfit py-4 rounded-3xl transition-all duration-120 active:scale-105 mb-3"
              style={{
                backgroundColor: "#2E4A70",
                color: "#FFFFFF",
                fontSize: "15px",
                fontWeight: 600,
                border: "none",
                cursor: "pointer",
                boxShadow: "0 4px 16px rgba(46,74,112,0.3)"
              }}
            >
              Upgrade to CYCLE+
            </button>
            
            <button
              onClick={() => setShowUpgradeModal(false)}
              className="w-full font-inter py-3 rounded-2xl transition-all duration-120 active:scale-98"
              style={{
                backgroundColor: "transparent",
                color: "#64748B",
                fontSize: "14px",
                fontWeight: 500,
                border: "none",
                cursor: "pointer"
              }}
            >
              Maybe Later
            </button>
            </div>
          </div>
        </>
      )}

      <style>{`
        @keyframes overlayFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes modalSlideIn {
          from { 
            opacity: 0; 
            transform: translateY(12px);
          }
          to { 
            opacity: 1; 
            transform: translateY(0);
          }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .active\\:scale-105:active {
          transform: scale(1.05);
        }
        .active\\:scale-98:active {
          transform: scale(0.98);
        }
      `}</style>
    </div>
  );
}