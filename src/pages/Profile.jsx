import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { UserCircle, Bell, HelpCircle, Info, Vibrate, Volume2, Moon, Crown } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { calculateEnergyProfile } from "../components/profile/calculateEnergyProfile";
import { useScrollBehavior } from "../components/scroll/useScrollBehavior";
import { getSubscriptionStatus } from "../components/paywall/paywallUtils";

export default function ProfilePage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [settings, setSettings] = useState({
    notifications: true,
    haptics: true,
    sound: false,
    autoNightFast: false
  });
  
  // Preserve scroll on Profile
  useScrollBehavior("preserve");

  // CRITICAL: Guard - check authentication
  useEffect(() => {
    const checkAuth = async () => {
      try {
        await base44.auth.me();
      } catch {
        console.log("[PROFILE] Not authenticated -> Routing to RootGate");
        navigate(createPageUrl("RootGate"), { replace: true });
      }
    };

    checkAuth();
  }, [navigate]);

  const { data: logs = [] } = useQuery({
    queryKey: ['cycle-logs'],
    queryFn: () => base44.entities.CycleLog.list("-completed_at", 100),
    initialData: [],
  });

  const [isPremiumUser, setIsPremiumUser] = useState(false);

  useEffect(() => {
    loadUser();
    loadSettings();
    checkPremiumStatus();
  }, []);

  const checkPremiumStatus = () => {
    const subscriptionResult = getSubscriptionStatus();
    const hasAccess = 
      subscriptionResult.status === "active" || 
      subscriptionResult.status === "trial_active";
    setIsPremiumUser(hasAccess);
  };

  const loadUser = async () => {
    try {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    } catch (error) {
      console.log("User not authenticated");
      setUser(null);
    }
  };

  const loadSettings = () => {
    const saved = localStorage.getItem("cycle-settings");
    if (saved) {
      setSettings(JSON.parse(saved));
    }
  };

  const updateSetting = (key, value) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    localStorage.setItem("cycle-settings", JSON.stringify(newSettings));
  };

  const handleLogout = async () => {
    if (confirm("Are you sure you want to log out?")) {
      console.log("[PROFILE] User logging out - clearing routing state");
      // Clear all routing state
      sessionStorage.removeItem("app-gate-status");
      sessionStorage.removeItem("app-has-routed");
      localStorage.clear();
      await base44.auth.logout();
    }
  };

  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  const weekLogs = logs.filter(log => new Date(log.completed_at) >= weekAgo);
  const fastingLogs = weekLogs.filter(l => l.cycle_type === "fasting" || l.cycle_type === "extension");
  
  const avgFasting = fastingLogs.length > 0
    ? (fastingLogs.reduce((sum, l) => sum + l.duration_minutes, 0) / fastingLogs.length / 60).toFixed(1)
    : 0;

  const weekStats = {
    cycles: weekLogs.length,
    avgFasting
  };

  // Calculate energy profile
  const energyProfile = calculateEnergyProfile(logs);

  const accountItems = [
    { label: "Edit Profile", icon: UserCircle, color: "#2E4A70", action: "edit_profile" }
  ];

  const preferenceItems = [
    { 
      label: "Notifications", 
      icon: Bell, 
      color: "#8B5CF6", 
      type: "toggle",
      value: settings.notifications,
      onChange: (val) => updateSetting("notifications", val)
    },
    { 
      label: "Haptic feedback", 
      icon: Vibrate, 
      color: "#F59E0B", 
      type: "toggle",
      value: settings.haptics,
      onChange: (val) => updateSetting("haptics", val)
    },
    { 
      label: "Sound", 
      icon: Volume2, 
      color: "#2E4A70", 
      type: "toggle",
      value: settings.sound,
      onChange: (val) => updateSetting("sound", val)
    },
    { 
      label: "Auto Night Fast", 
      icon: Moon, 
      color: "#64748B", 
      type: "toggle",
      value: settings.autoNightFast || false,
      onChange: (val) => updateSetting("autoNightFast", val),
      isPremium: true
    }
  ];

  const supportItems = [
    { label: "Help & FAQ", icon: HelpCircle, color: "#2E4A70", action: "help" },
    { label: "About CYCLE", icon: Info, color: "#475569", action: "about" }
  ];

  const handleItemClick = (item) => {
    if (item.action === "upgrade") {
      navigate(createPageUrl("Subscription"));
    } else if (item.action) {
      alert(`${item.label} feature coming soon!`);
    }
  };

  const ToggleSwitch = ({ value, onChange, disabled = false }) => (
    <button
      onClick={() => !disabled && onChange(!value)}
      className="relative active:scale-95"
      disabled={disabled}
      style={{
        width: "51px",
        height: "31px",
        borderRadius: "16px",
        backgroundColor: value ? "#2E4A70" : "#d9d9d9",
        cursor: disabled ? "not-allowed" : "pointer",
        border: "none",
        padding: 0,
        opacity: disabled ? 0.5 : 1,
        transition: "background-color 250ms ease-out, transform 120ms ease-out",
        boxShadow: value ? "inset 0 1px 3px rgba(0,0,0,0.1)" : "inset 0 1px 2px rgba(0,0,0,0.05)"
      }}
    >
      <div
        className="absolute rounded-full bg-white"
        style={{
          width: "27px",
          height: "27px",
          top: "2px",
          left: value ? "22px" : "2px",
          boxShadow: "0 2px 5px rgba(0,0,0,0.18), 0 1px 2px rgba(0,0,0,0.12)",
          transition: "left 250ms cubic-bezier(0.34, 1.56, 0.64, 1)"
        }}
      />
    </button>
  );

  const SettingsSection = ({ title, items }) => (
    <div style={{ marginBottom: "24px" }}>
      <h3 
        className="font-inter"
        style={{ 
          fontSize: "12px",
          fontWeight: 600,
          textTransform: "uppercase",
          letterSpacing: "0.5px", 
          color: "#64748B",
          marginBottom: "12px",
          paddingLeft: "4px"
        }}
      >
        {title}
      </h3>
      <div 
        className="rounded-3xl overflow-hidden"
        style={{
          backgroundColor: "#FFFFFF",
          border: "1px solid rgba(15,175,134,0.05)",
          boxShadow: "0 4px 16px rgba(0,0,0,0.06)"
        }}
      >
        {items.map((item, index) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="flex items-center gap-4 p-4"
              style={{
                borderBottom: index < items.length - 1 ? "1px solid #EEF2F6" : "none"
              }}
            >
              <div
                className="flex items-center justify-center flex-shrink-0"
                style={{
                  width: "40px",
                  height: "40px",
                  borderRadius: "12px",
                  backgroundColor: item.color + "20"
                }}
              >
                <Icon className="w-5 h-5" style={{ color: item.color, strokeWidth: 2 }} />
              </div>
              <div className="flex-1 flex items-center gap-2">
                <span className="text-left font-inter" style={{ fontSize: "14px", fontWeight: 600, color: "#1A1D21" }}>
                  {item.label}
                </span>
                {item.isPremium && !isPremiumUser && (
                  <Crown className="w-4 h-4" style={{ color: "#F59E0B" }} />
                )}
              </div>
              {item.type === "toggle" ? (
                <ToggleSwitch 
                  value={item.value} 
                  onChange={item.onChange}
                  disabled={item.isPremium && !isPremiumUser}
                />
              ) : (
                <button
                  onClick={() => handleItemClick(item)}
                  className="font-inter active:scale-96 transition-all duration-120"
                  style={{ 
                    color: "#64748B",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    fontWeight: 500,
                    fontSize: "18px"
                  }}
                >
                  →
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div 
      className="min-h-screen" 
      style={{ 
        background: "linear-gradient(180deg, #F4F7FB 0%, #EEF3F8 100%)",
        paddingTop: "32px",
        paddingBottom: "140px",
        overflowY: "auto"
      }}
    >
      {/* Header */}
      <div 
        className="text-center"
        style={{ marginBottom: "24px" }}
      >
        <h1 
          className="font-outfit"
          style={{ 
            fontSize: "20px",
            fontWeight: 700,
            letterSpacing: "-0.01em",
            color: "#1A1A1A"
          }}
        >
          CYCLE
        </h1>
      </div>

      {/* Content */}
      <div style={{ paddingLeft: "24px", paddingRight: "24px" }}>
        {/* Profile Card */}
        <div 
          className="flex flex-col items-center rounded-3xl p-6"
          style={{
            backgroundColor: "#FFFFFF",
            marginBottom: "24px",
            boxShadow: "0 4px 16px rgba(0, 0, 0, 0.06)",
            border: "1px solid #E1E6ED"
          }}
        >
          <div className="relative" style={{ marginBottom: "16px" }}>
            <div
              className="absolute inset-0 rounded-full"
              style={{
                background: "radial-gradient(circle, rgba(46,74,112,0.15) 0%, transparent 70%)",
                filter: "blur(16px)",
                transform: "scale(1.2)"
              }}
            />
            <div
              className="relative rounded-full flex items-center justify-center font-outfit"
              style={{
                width: "80px",
                height: "80px",
                fontSize: "32px",
                fontWeight: 700,
                backgroundColor: "#2E4A70",
                color: "#FFFFFF"
              }}
            >
              {user?.full_name ? user.full_name.charAt(0).toUpperCase() : "U"}
            </div>
          </div>
          
          <h2 
            className="font-outfit"
            style={{ 
              fontSize: "20px",
              fontWeight: 700,
              color: "#1A1D21",
              marginBottom: "4px"
            }}
          >
            {user?.full_name || "Guest User"}
          </h2>

          {user && (
            <p 
              className="font-inter"
              style={{ 
                fontSize: "13px",
                color: "#6B7280",
                marginBottom: "16px"
              }}
            >
              {user.email}
            </p>
          )}

          {!user && (
            <p 
              className="font-inter"
              style={{ 
                fontSize: "13px",
                color: "#6B7280",
                marginBottom: "16px"
              }}
            >
              Sign in to sync your data
            </p>
          )}

          <div 
            className="w-full flex items-center justify-center rounded-2xl"
            style={{
              padding: "12px 16px",
              backgroundColor: "#FAF7F2",
              boxShadow: "0 2px 8px rgba(0, 0, 0, 0.04)"
            }}
          >
            <p 
              className="font-inter"
              style={{ 
                fontSize: "13px",
                fontWeight: 500,
                color: "#1A1D21",
                lineHeight: "1.3"
              }}
            >
              <span style={{ fontWeight: 600 }}>{weekStats.cycles}</span> cycles · 
              Avg <span style={{ fontWeight: 600 }}>{weekStats.avgFasting}h</span> fast
            </p>
          </div>
        </div>

        {/* Plan Status */}
        {!isPremiumUser && (
          <button
            onClick={() => navigate(createPageUrl("StartMembership"))}
            className="w-full rounded-3xl p-5 mb-6 transition-all duration-120 active:scale-98"
            style={{
              background: "linear-gradient(135deg, #2E4A70 0%, #243B59 100%)",
              border: "none",
              cursor: "pointer",
              boxShadow: "0 4px 16px rgba(46,74,112,0.25)"
            }}
          >
            <div className="flex items-center justify-between">
              <div className="text-left">
                <div className="flex items-center gap-2 mb-1">
                  <Crown className="w-5 h-5" style={{ color: "#FFFFFF" }} />
                  <span className="font-outfit" style={{ fontSize: "16px", fontWeight: 700, color: "#FFFFFF" }}>
                    Upgrade to CYCLE+
                  </span>
                </div>
                <p className="font-inter" style={{ fontSize: "13px", color: "rgba(255,255,255,0.9)" }}>
                  Unlock full analytics & automation
                </p>
              </div>
              <span className="font-outfit" style={{ fontSize: "24px", color: "#FFFFFF" }}>→</span>
            </div>
          </button>
        )}

        {/* Not signed in - show sign-in prompt */}
        {!user && (
          <button
            onClick={() => base44.auth.redirectToLogin(window.location.href)}
            className="w-full rounded-3xl p-5 mb-6 transition-all duration-120 active:scale-98 text-left"
            style={{
              backgroundColor: "#FFFFFF",
              border: "1px solid #E1E6ED",
              boxShadow: "0 4px 16px rgba(0,0,0,0.06)",
              cursor: "pointer"
            }}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-outfit mb-1" style={{ fontSize: "16px", fontWeight: 700, color: "#1A1D21" }}>
                  Sign in to sync your data
                </h3>
                <p className="font-inter" style={{ fontSize: "13px", color: "#6B7280" }}>
                  Keep your timers, notes, and progress safe
                </p>
              </div>
              <span className="font-outfit" style={{ fontSize: "24px", color: "#2E4A70" }}>→</span>
            </div>
          </button>
        )}

        {isPremiumUser && (
          <div 
            className="rounded-3xl p-4 mb-6 text-center"
            style={{
              backgroundColor: "#FFFFFF",
              border: "1px solid #E1E6ED",
              boxShadow: "0 4px 16px rgba(0,0,0,0.06)"
            }}
          >
            <div className="flex items-center justify-center gap-2 mb-1">
              <Crown className="w-5 h-5" style={{ color: "#F59E0B" }} />
              <span className="font-outfit" style={{ fontSize: "14px", fontWeight: 700, color: "#1A1D21" }}>
                CYCLE+ Active
              </span>
            </div>
            <p className="font-inter" style={{ fontSize: "12px", color: "#6B7280" }}>
              You have full access to all premium features
            </p>
          </div>
        )}

        {/* Energy Profile Section */}
        {energyProfile && (
          <div 
            className="rounded-3xl mb-6"
            style={{
              backgroundColor: "#FFFFFF",
              boxShadow: "0 4px 16px rgba(0, 0, 0, 0.06)",
              border: "1px solid #E1E6ED",
              padding: "20px"
            }}
          >
            <h3 
              className="font-outfit mb-4"
              style={{
                fontSize: "16px",
                fontWeight: 700,
                color: "#1A1D21"
              }}
            >
              Your Energy Profile
            </h3>

            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              <div className="flex items-center justify-between">
                <span 
                  className="font-inter"
                  style={{ fontSize: "14px", color: "#64748B", fontWeight: 500 }}
                >
                  Consistency
                </span>
                <span 
                  className="font-outfit"
                  style={{ fontSize: "14px", fontWeight: 600, color: "#1A1D21" }}
                >
                  {energyProfile.consistencyType}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span 
                  className="font-inter"
                  style={{ fontSize: "14px", color: "#64748B", fontWeight: 500 }}
                >
                  Energy Balance
                </span>
                <span 
                  className="font-outfit"
                  style={{ fontSize: "14px", fontWeight: 600, color: "#1A1D21" }}
                >
                  {energyProfile.energyBalancePattern}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span 
                  className="font-inter"
                  style={{ fontSize: "14px", color: "#64748B", fontWeight: 500 }}
                >
                  Cheat Sensitivity
                </span>
                <span 
                  className="font-outfit"
                  style={{ fontSize: "14px", fontWeight: 600, color: "#1A1D21" }}
                >
                  {energyProfile.cheatSensitivity}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span 
                  className="font-inter"
                  style={{ fontSize: "14px", color: "#64748B", fontWeight: 500 }}
                >
                  Night Fast Impact
                </span>
                <span 
                  className="font-outfit"
                  style={{ fontSize: "14px", fontWeight: 600, color: "#1A1D21" }}
                >
                  {energyProfile.nightFastImpact}
                </span>
              </div>
            </div>

            <p 
              className="font-inter mt-4"
              style={{
                fontSize: "12px",
                color: "#9CA3AF",
                fontStyle: "italic"
              }}
            >
              This profile evolves as your rhythm evolves.
            </p>
          </div>
        )}

        <SettingsSection title="ACCOUNT" items={accountItems} />
        <SettingsSection title="PREFERENCES" items={preferenceItems} />
        <SettingsSection title="SUPPORT" items={supportItems} />

        {/* Log Out Button - only show if signed in */}
        {user && (
          <>
            <button
              onClick={handleLogout}
              className="w-full font-inter transition-all duration-120 active:scale-98"
              style={{
                padding: "16px",
                fontSize: "14px",
                fontWeight: 500,
                color: "#EF4444",
                background: "none",
                border: "none",
                cursor: "pointer",
                marginTop: "12px"
              }}
            >
              Log Out
            </button>

            {/* Delete Account Section */}
            <div
              className="rounded-3xl p-5 mt-6"
              style={{
                backgroundColor: "#FEF2F2",
                border: "1px solid #FEE2E2"
              }}
            >
              <h3
                className="font-outfit mb-2"
                style={{
                  fontSize: "14px",
                  fontWeight: 700,
                  color: "#991B1B"
                }}
              >
                Danger Zone
              </h3>
              <p
                className="font-inter mb-4"
                style={{
                  fontSize: "13px",
                  color: "#7F1D1D",
                  lineHeight: "1.4"
                }}
              >
                Permanently delete your account and all associated data. This action cannot be undone.
              </p>
              <button
                onClick={async () => {
                  const confirmed = window.confirm(
                    "Are you absolutely sure you want to delete your account? This will permanently delete all your data including cycles, notes, and analytics. This action cannot be undone."
                  );
                  if (confirmed) {
                    const doubleConfirm = window.confirm(
                      "Final confirmation: Type DELETE to confirm account deletion."
                    );
                    if (doubleConfirm) {
                      try {
                        await base44.auth.deleteAccount();
                        localStorage.clear();
                        sessionStorage.clear();
                        window.location.href = "/";
                      } catch (error) {
                        console.error("Failed to delete account:", error);
                        alert("Failed to delete account. Please try again or contact support.");
                      }
                    }
                  }
                }}
                className="w-full font-outfit py-3 rounded-2xl transition-all duration-120 active:scale-98"
                style={{
                  backgroundColor: "#DC2626",
                  color: "#FFFFFF",
                  fontSize: "14px",
                  fontWeight: 600,
                  border: "none",
                  cursor: "pointer"
                }}
              >
                Delete Account
              </button>
            </div>
          </>
        )}
      </div>

      <style>{`
        .active\\:scale-95:active {
          transform: scale(0.95);
        }
        .active\\:scale-96:active {
          transform: scale(0.96);
        }
        .active\\:scale-98:active {
          transform: scale(0.98);
        }
      `}</style>
    </div>
  );
}