
export default function CycleSelector({ selectedMode, onSelect, disabled = false }) {
  const modes = [
    { id: "eat", label: "Eating 30m" },
    { id: "fast", label: "Fasting 3h" },
    { id: "night", label: "Night Fast" },
  ];

  return (
    <div className="flex justify-center items-center" style={{ gap: "10px" }}>
      {modes.map((mode) => {
        const isSelected = selectedMode === mode.id;
        return (
          <button
            key={mode.id}
            onClick={() => !disabled && onSelect(mode.id)}
            disabled={disabled}
            className="font-inter transition-all duration-200"
            style={{
              height: "32px",
              paddingLeft: "12px",
              paddingRight: "12px",
              borderRadius: "20px",
              fontSize: "13px",
              fontWeight: 600,
              backgroundColor: isSelected ? "#FFF5F0" : "#FFFFFF",
              color: isSelected ? "#0F172A" : "#475569",
              border: `1.5px solid ${isSelected ? "#F7B7A3" : "#E5E7EB"}`,
              opacity: disabled ? 0.5 : 1,
              cursor: disabled ? "not-allowed" : "pointer"
            }}
          >
            {mode.label}
          </button>
        );
      })}
    </div>
  );
}