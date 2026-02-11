import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";

export default function AccountSetupPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    age: "",
    phone: ""
  });
  const [loading, setLoading] = useState(false);
  const [initialDataLoaded, setInitialDataLoaded] = useState(false);

  // Load user data on mount to pre-fill or skip fields
  React.useEffect(() => {
    const loadUserData = async () => {
      try {
        const user = await base44.auth.me();
        const updatedData = { ...formData };
        
        // Pre-fill available fields
        if (user.full_name) updatedData.full_name = user.full_name;
        if (user.email) updatedData.email = user.email;
        if (user.age) updatedData.age = user.age.toString();
        if (user.phone) updatedData.phone = user.phone;
        
        setFormData(updatedData);
        setInitialDataLoaded(true);
      } catch (error) {
        console.error("Failed to load user data:", error);
        setInitialDataLoaded(true);
      }
    };
    
    loadUserData();
  }, []);

  const questions = [
    { field: "full_name", label: "What's your name?", placeholder: "Enter your name", type: "text", required: true },
    { field: "email", label: "What's your email?", placeholder: "your@email.com", type: "email", required: true },
    { field: "age", label: "Your age", placeholder: "Enter your age", type: "number", required: true },
    { field: "phone", label: "Phone number (optional)", placeholder: "Optional", type: "tel", required: false }
  ];

  const currentQuestion = questions[step];

  const handleChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
  };

  const canContinue = () => {
    if (!currentQuestion.required) return true;
    return formData[currentQuestion.field]?.trim().length > 0;
  };

  const handleContinue = async () => {
    if (!canContinue() && currentQuestion.required) {
      return;
    }

    // If not last step, go to next question with smooth transition
    if (step < questions.length - 1) {
      setTimeout(() => {
        setStep(step + 1);
      }, 150);
      return;
    }

    // Last step - save data
    setLoading(true);
    try {
      const updateData = {
        full_name: formData.full_name,
        age: parseInt(formData.age),
        phone: formData.phone || null
      };
      
      await base44.auth.updateMe(updateData);
      localStorage.setItem("accountSetupCompleted", "true");
      
      // Always route to Membership after setup
      navigate(createPageUrl("StartMembership"), { replace: true });
    } catch (error) {
      console.error("Error updating profile:", error);
      alert("Failed to save your information. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSkip = () => {
    localStorage.setItem("accountSetupCompleted", "true");
    localStorage.setItem("setupSkipped", "true");
    // Always route to Membership - do NOT check hasAccess here
    navigate(createPageUrl("StartMembership"), { replace: true });
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && canContinue()) {
      handleContinue();
    }
  };

  return (
    <div 
      style={{ 
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        background: "linear-gradient(180deg, #F4F7FB 0%, #EEF3F8 100%)",
        overflow: "hidden",
        position: "fixed",
        width: "100%",
        top: 0,
        left: 0,
        animation: "fadeIn 500ms ease-out"
      }}
    >
      {/* Header */}
      <div style={{ padding: "60px 28px 0", textAlign: "center" }}>
        <h1 
          className="font-outfit"
          style={{ 
            fontSize: "28px",
            fontWeight: 700,
            color: "#1A1D21",
            letterSpacing: "-0.02em",
            marginBottom: "12px",
            lineHeight: "1.2"
          }}
        >
          Set up your experience
        </h1>
        <p 
          className="font-inter"
          style={{ 
            fontSize: "15px",
            color: "#6B7280",
            lineHeight: "1.5"
          }}
        >
          This helps personalize CYCLE for you.
        </p>
      </div>

      {/* Main Content - Centered Question */}
      <div 
        style={{ 
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "0 28px",
          marginTop: "-40px"
        }}
      >
        <div
          key={step}
          style={{
            animation: "horizontalDissolve 400ms cubic-bezier(0.25, 0.46, 0.45, 0.94)",
            textAlign: "center"
          }}
        >
          {/* Question Label */}
          <label 
            className="font-outfit block mb-6"
            style={{ 
              fontSize: "22px",
              fontWeight: 600,
              color: "#1A1D21",
              letterSpacing: "-0.01em"
            }}
          >
            {currentQuestion.label}
          </label>

          {/* Input */}
          <input
            type={currentQuestion.type}
            value={formData[currentQuestion.field]}
            onChange={(e) => handleChange(currentQuestion.field, e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder={currentQuestion.placeholder}
            autoFocus
            className="w-full font-inter"
            style={{
              height: "56px",
              borderRadius: "28px",
              border: "1px solid rgba(46,74,112,0.12)",
              backgroundColor: "#FFFFFF",
              padding: "0 24px",
              fontSize: "16px",
              color: "#1A1D21",
              outline: "none",
              boxShadow: "0 4px 12px rgba(0,0,0,0.04)",
              transition: "all 250ms cubic-bezier(0.34, 1.56, 0.64, 1)",
              textAlign: "center"
            }}
            onFocus={(e) => {
              e.target.style.borderColor = "#2E4A70";
              e.target.style.boxShadow = "0 0 0 4px rgba(46,74,112,0.08), 0 6px 16px rgba(46,74,112,0.15)";
              e.target.style.transform = "translateY(-2px)";
            }}
            onBlur={(e) => {
              e.target.style.borderColor = "rgba(46,74,112,0.12)";
              e.target.style.boxShadow = "0 4px 12px rgba(0,0,0,0.04)";
              e.target.style.transform = "translateY(0)";
            }}
          />

          {/* Progress Indicator */}
          <div 
            className="flex justify-center gap-2 mt-8"
            style={{ opacity: 0.4 }}
          >
            {questions.map((_, index) => (
              <div
                key={index}
                style={{
                  width: index === step ? "24px" : "8px",
                  height: "8px",
                  borderRadius: "4px",
                  backgroundColor: index <= step ? "#2E4A70" : "#D1D5DB",
                  transition: "all 300ms cubic-bezier(0.34, 1.56, 0.64, 1)"
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Privacy text */}
      <p 
        className="font-inter text-center px-8"
        style={{ 
          fontSize: "12px",
          color: "#B0B7C3",
          lineHeight: "1.4",
          marginBottom: "16px"
        }}
      >
        We'll keep your information private.
      </p>

      {/* Fixed Actions at Bottom */}
      <div style={{ padding: "0 28px 48px" }}>
        <button
          onClick={handleContinue}
          disabled={loading || (!canContinue() && currentQuestion.required)}
          className="w-full font-outfit transition-all duration-200 active:scale-98"
          style={{
            height: "56px",
            borderRadius: "28px",
            backgroundColor: loading || (!canContinue() && currentQuestion.required) ? "#D1D5DB" : "#2E4A70",
            color: "#FFFFFF",
            fontSize: "16px",
            fontWeight: 600,
            border: "none",
            cursor: loading || (!canContinue() && currentQuestion.required) ? "not-allowed" : "pointer",
            boxShadow: loading || (!canContinue() && currentQuestion.required) ? "none" : "0 4px 16px rgba(46,74,112,0.25)",
            animation: canContinue() && !loading ? "gentlePulse 2s ease-in-out infinite" : "none",
            marginBottom: "12px"
          }}
        >
          {loading ? "Saving..." : step === questions.length - 1 ? "Complete Setup" : "Continue"}
        </button>

        <button
          onClick={handleSkip}
          disabled={loading}
          className="w-full font-inter transition-all duration-120 active:scale-98"
          style={{
            padding: "12px",
            fontSize: "14px",
            fontWeight: 500,
            color: "#9CA3AF",
            background: "none",
            border: "none",
            cursor: loading ? "not-allowed" : "pointer"
          }}
        >
          I'll do this later
        </button>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { 
            opacity: 0;
          }
          to { 
            opacity: 1;
          }
        }
        @keyframes horizontalDissolve {
          from { 
            opacity: 0;
            transform: translateX(-8px) scale(0.98);
          }
          to { 
            opacity: 1;
            transform: translateX(0) scale(1);
          }
        }
        @keyframes gentlePulse {
          0%, 100% { 
            transform: scale(1);
            boxShadow: 0 4px 16px rgba(46,74,112,0.25);
          }
          50% { 
            transform: scale(1.01);
            boxShadow: 0 6px 20px rgba(46,74,112,0.35);
          }
        }
        .active\\:scale-98:active {
          transform: scale(0.98) !important;
          animation: none !important;
        }
        input[type="number"]::-webkit-inner-spin-button,
        input[type="number"]::-webkit-outer-spin-button {
          -webkit-appearance: none;
          margin: 0;
        }
        input[type="number"] {
          -moz-appearance: textfield;
        }
      `}</style>
    </div>
  );
}