import { X } from "lucide-react";

export default function ExtendSheet({ isOpen, onClose, onExtend, currentDuration }) {
  if (!isOpen) return null;

  const maxExtension = 60;
  const currentMinutes = Math.floor(currentDuration / 60000);
  const remainingExtension = Math.max(0, 240 - currentMinutes);

  const options = [
    { label: "15 minutes", value: 15, disabled: remainingExtension < 15 },
    { label: "30 minutes", value: 30, disabled: remainingExtension < 30 },
    { label: "60 minutes", value: 60, disabled: remainingExtension < 60 },
  ];

  return (
    <>
      <div 
        className="fixed inset-0 bg-black/40 z-40 transition-opacity duration-200"
        onClick={onClose}
      />
      
      <div 
        className="fixed bottom-0 left-0 right-0 z-50 rounded-t-3xl transition-transform duration-200"
        style={{
          backgroundColor: "#FFFFFF",
          transform: isOpen ? "translateY(0)" : "translateY(100%)",
          maxHeight: "60vh",
          boxShadow: "0 -8px 32px rgba(15, 23, 42, 0.12)"
        }}
      >
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-poppins" style={{ fontSize: "16px", fontWeight: 600, color: "#0F172A" }}>
              Extend Fast
            </h3>
            <button
              onClick={onClose}
              className="p-2 rounded-full transition-colors duration-200"
              style={{ color: "#475569" }}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <p className="font-inter mb-6" style={{ fontSize: "13px", color: "#475569" }}>
            You can extend your fast up to 4 hours total. Current: {currentMinutes} minutes.
          </p>

          <div className="space-y-3">
            {options.map((option) => (
              <button
                key={option.value}
                onClick={() => {
                  if (!option.disabled) {
                    onExtend(option.value);
                    onClose();
                  }
                }}
                disabled={option.disabled}
                className="w-full p-4 rounded-2xl font-inter font-medium text-left transition-all duration-200"
                style={{
                  backgroundColor: option.disabled ? "#F8F9FA" : "#FFFFFF",
                  border: `2px solid ${option.disabled ? "#E5E7EB" : "#06B6D4"}`,
                  color: option.disabled ? "#CBD5E1" : "#0F172A",
                  cursor: option.disabled ? "not-allowed" : "pointer",
                  opacity: option.disabled ? 0.5 : 1
                }}
              >
                + {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}