import { Award } from "lucide-react";

export default function ProfileHeader({ user }) {
  return (
    <div 
      className="flex items-center gap-6 p-6 rounded-2xl"
      style={{
        backgroundColor: "#FFFFFF",
        boxShadow: "0 8px 24px rgba(15, 23, 42, 0.06)",
        border: "1px solid #E5E7EB"
      }}
    >
      <div className="relative">
        <div
          className="w-24 h-24 rounded-full flex items-center justify-center text-3xl font-poppins font-semibold"
          style={{
            backgroundColor: "#06B6D4",
            color: "#FFFFFF"
          }}
        >
          {user?.full_name ? user.full_name.charAt(0).toUpperCase() : "U"}
        </div>
        {user?.streak_days > 0 && (
          <div
            className="absolute -bottom-2 -right-2 w-10 h-10 rounded-full flex items-center justify-center"
            style={{
              backgroundColor: "#F7B7A3",
              border: "3px solid #FAFAFA",
              boxShadow: "0 4px 12px rgba(247, 183, 163, 0.3)"
            }}
          >
            <Award className="w-5 h-5" style={{ color: "#FFFFFF" }} fill="#FFFFFF" />
          </div>
        )}
      </div>
      <div className="flex-1">
        <h2 className="font-poppins text-2xl font-semibold mb-1" style={{ color: "#0F172A" }}>
          {user?.full_name || "User"}
        </h2>
        <p className="font-inter text-sm mb-2" style={{ color: "#475569" }}>
          {user?.email || ""}
        </p>
        {user?.streak_days > 0 && (
          <div className="flex items-center gap-2">
            <span className="font-inter text-sm font-medium" style={{ color: "#06B6D4" }}>
              🔥 {user.streak_days} day streak
            </span>
          </div>
        )}
      </div>
    </div>
  );
}