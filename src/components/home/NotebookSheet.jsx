import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { X } from "lucide-react";

export default function NotebookSheet({ isOpen, onClose }) {
  const [feeling, setFeeling] = useState("neutral");
  const [foodsText, setFoodsText] = useState("");
  const [text, setText] = useState("");
  const queryClient = useQueryClient();

  const createNoteMutation = useMutation({
    mutationFn: (noteData) => base44.entities.Note.create(noteData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notes'] });
      resetForm();
      onClose();
    },
  });

  const resetForm = () => {
    setFeeling("neutral");
    setFoodsText("");
    setText("");
  };

  const handleSave = async () => {
    if (!foodsText.trim()) {
      alert("Please enter at least one food");
      return;
    }

    const foods = foodsText.split(",").map(f => f.trim()).filter(f => f);
    
    await createNoteMutation.mutateAsync({
      datetime: Date.now(),
      foods,
      feeling,
      text: text.trim() || undefined
    });
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/40 z-40 transition-opacity duration-200"
        onClick={onClose}
        style={{ opacity: isOpen ? 1 : 0 }}
      />
      
      {/* Sheet */}
      <div 
        className="fixed bottom-0 left-0 right-0 z-50 rounded-t-3xl transition-transform duration-200"
        style={{
          backgroundColor: "#FFFFFF",
          transform: isOpen ? "translateY(0)" : "translateY(100%)",
          maxHeight: "80vh",
          boxShadow: "0 -8px 32px rgba(15, 23, 42, 0.12)"
        }}
      >
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-poppins" style={{ fontSize: "18px", fontWeight: 600, color: "#0F172A" }}>
              New Entry
            </h3>
            <button
              onClick={onClose}
              className="p-2 rounded-full transition-colors duration-200 hover:bg-gray-100"
              style={{ color: "#475569" }}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Form */}
          <div className="space-y-4">
            {/* Feeling Chips */}
            <div>
              <label className="font-inter block mb-2" style={{ fontSize: "14px", fontWeight: 500, color: "#0F172A" }}>
                How did you feel?
              </label>
              <div className="flex gap-2">
                {["good", "neutral", "bad"].map((f) => (
                  <button
                    key={f}
                    onClick={() => setFeeling(f)}
                    className="flex-1 py-2 rounded-xl font-inter transition-all duration-200"
                    style={{
                      fontSize: "13px",
                      fontWeight: 600,
                      backgroundColor: feeling === f ? "#06B6D4" : "#FFFFFF",
                      color: feeling === f ? "#FFFFFF" : "#475569",
                      border: `1.5px solid ${feeling === f ? "#06B6D4" : "#E5E7EB"}`,
                      cursor: "pointer"
                    }}
                  >
                    {f.charAt(0).toUpperCase() + f.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Foods Input */}
            <div>
              <label className="font-inter block mb-2" style={{ fontSize: "14px", fontWeight: 500, color: "#0F172A" }}>
                Food(s)
              </label>
              <input
                type="text"
                value={foodsText}
                onChange={(e) => setFoodsText(e.target.value)}
                placeholder="e.g., lentils, yogurt, chicken"
                className="w-full px-4 py-3 rounded-xl font-inter"
                style={{
                  fontSize: "14px",
                  backgroundColor: "#FAFAFA",
                  border: "1.5px solid #E5E7EB",
                  color: "#0F172A"
                }}
              />
              <p className="font-inter mt-1" style={{ fontSize: "12px", color: "#475569" }}>
                Separate multiple foods with commas
              </p>
            </div>

            {/* Notes Textarea */}
            <div>
              <label className="font-inter block mb-2" style={{ fontSize: "14px", fontWeight: 500, color: "#0F172A" }}>
                Notes (optional)
              </label>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Any additional observations..."
                rows={3}
                className="w-full px-4 py-3 rounded-xl font-inter resize-none"
                style={{
                  fontSize: "14px",
                  backgroundColor: "#FAFAFA",
                  border: "1.5px solid #E5E7EB",
                  color: "#0F172A"
                }}
              />
            </div>

            {/* Helper Text */}
            <p className="font-inter text-center" style={{ fontSize: "12px", color: "#475569", fontStyle: "italic" }}>
              Log how you felt to personalize your rhythm
            </p>
          </div>

          {/* Actions */}
          <div className="flex gap-3 mt-6">
            <button
              onClick={onClose}
              className="flex-1 py-3 rounded-xl font-inter transition-all duration-200"
              style={{
                fontSize: "14px",
                fontWeight: 600,
                backgroundColor: "#FFFFFF",
                color: "#475569",
                border: "1.5px solid #E5E7EB",
                cursor: "pointer"
              }}
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={createNoteMutation.isPending}
              className="flex-1 py-3 rounded-xl font-inter transition-all duration-200"
              style={{
                fontSize: "14px",
                fontWeight: 600,
                backgroundColor: "#06B6D4",
                color: "#FFFFFF",
                border: "none",
                cursor: createNoteMutation.isPending ? "wait" : "pointer",
                opacity: createNoteMutation.isPending ? 0.7 : 1
              }}
            >
              {createNoteMutation.isPending ? "Saving..." : "Save"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}