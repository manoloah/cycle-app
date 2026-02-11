import React, { useState, useEffect } from "react";
import { Clock, Utensils, Leaf, Check, X, Search, BookOpen } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { useScrollBehavior } from "../components/scroll/useScrollBehavior";
import { getSubscriptionStatus } from "../components/paywall/paywallUtils";
import EnergySystemGuide from "../components/guidance/EnergySystemGuide";
import { getActiveSession } from "../components/session/sessionManager";
import { base44 } from "@/api/base44Client";

export default function LearnPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("basics");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedCards, setExpandedCards] = useState({});
  const [selectedFoods, setSelectedFoods] = useState([]);
  const [fromOverlay, setFromOverlay] = useState(false);
  const [pageVisible, setPageVisible] = useState(false);
  const [showGuideModal, setShowGuideModal] = useState(false);

  // Preserve scroll, first visit starts at top
  useScrollBehavior("preserveFirstTop");

  // CRITICAL: Guard - check authentication and subscription
  useEffect(() => {
    const checkAccess = async () => {
      try {
        await base44.auth.me();
      } catch {
        console.log("[LEARN] Not authenticated -> Routing to RootGate");
        navigate(createPageUrl("RootGate"), { replace: true });
        return;
      }

      const subscriptionResult = getSubscriptionStatus();
      const hasAccess = 
        subscriptionResult.status === "active" || 
        subscriptionResult.status === "trial_active";
      
      if (!hasAccess) {
        console.log("[LEARN] No subscription -> Routing to StartMembership");
        navigate(createPageUrl("StartMembership"), { replace: true });
      }
    };

    checkAccess();
  }, [navigate]);

  // Handle scrollTo parameter and overlay navigation
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const scrollTo = params.get("scrollTo");
    const from = params.get("from");
    
    if (scrollTo === "energy-system") {
      setActiveTab("basics");
    }
    
    if (from === "overlay") {
      setFromOverlay(true);
      // Trigger page fade-in animation
      requestAnimationFrame(() => {
        setPageVisible(true);
      });
      // Clean up URL after animation starts
      setTimeout(() => {
        const newUrl = window.location.pathname + window.location.search.replace(/[?&]from=overlay/, '').replace(/^&/, '?');
        window.history.replaceState({}, '', newUrl);
        setFromOverlay(false);
      }, 300);
    } else {
      setPageVisible(true);
    }
  }, [location]);

  const tabs = [
    { key: "basics", label: "Basics" },
    { key: "realFoods", label: "Real Foods" },
    { key: "timing", label: "Timing" },
  ];

  const basicsCards = [
    {
      icon: Utensils,
      title: "Eat Real & Simple food",
      text: "Choose foods of natural origin with simple preparation."
    },
    {
      icon: Clock,
      title: "Respect your 3–4 hour rhythm",
      text: "Keep 3–4 hours between meals, 30 minutes to eat."
    },
    {
      icon: Leaf,
      title: "One cheat meal per week",
      text: "Enjoy flexibility while maintaining your rhythm."
    },
    {
      icon: Check,
      title: "Repeat cycles consistently",
      text: "Consistency creates lasting results."
    }
  ];

  const allowedFoods = [
    "Vegetables, fruits, meats, fish, eggs, nuts",
    "Prepared simply: baked, grilled, boiled",
    "Eat until satisfied within your 30-minute window"
  ];

  const prohibitedFoods = [
    "Seed oils or hydrogenated oils",
    "Margarine or butter substitutes",
    "Cane sugars or any syrup (molasses, corn, maple)",
    "Ultra-processed foods or snacks"
  ];

  const timingSteps = [
    { label: "Eat (30 min)", color: "#2E4A70" },
    { label: "Fast (3 h)", color: "#06B6D4" },
    { label: "Extend (optional +1 h)", color: "#FFD580" },
    { label: "Night Fast", color: "#64748B" }
  ];

  const energyCards = [
    {
      id: "E1",
      title: "Energy 1 · Fuel",
      color: "#F3EDE4",
      foods: [
        "Wheat", "Rice", "Corn", "Barley", "Oats", "Rye", "Millet", "Sorghum", "Quinoa", "Amaranth",
        "Corn tortillas", "Puffed rice", "Corn cakes", "Popcorn (regular, not microwave)",
        "Beans (any kind)", "Legumes", "Lentils", "Fava beans",
        "Potatoes (any kind)", "Sweet potatoes",
        "Sourdough bread",
        "Strawberries", "Raspberries", "Cherries", "Plums", "Apples", "Blackberries", "Blueberries",
        "Prickly pear", "Pineapple", "Watermelon", "Papaya", "Pears", "Mango", "Grapes", "Mamey",
        "Peaches", "Guavas", "Oranges", "Mandarin oranges", "Lemons", "Lychees", "Pitaya (dragon fruit)",
        "Rambutans", "Star fruit", "Mangosteens", "Cherimoya", "Passion fruit", "Soursop",
        "Naranjilla", "Goldenberries", "Fig", "Dates"
      ]
    },
    {
      id: "E0",
      title: "Energy 0 · Reset",
      color: "#FAF7F2",
      foods: [
        "Spinach", "Bell peppers", "Mushrooms", "Portobello mushrooms", 
        "Sprouts (soy, beet, alfalfa, etc.)", "Onions", "Chayote squash", "Zucchini", 
        "Broccoli", "Arugula", "Tomatoes", "Green tomatoes", "Nopal", "Chili peppers (all types)", 
        "Cauliflower", "Beets", "Cucumbers", "Eggplant", "Radishes", "Celery", "Swiss chard", 
        "Lettuce (all types)", "Fennel", "Cilantro", "Parsley",
        "Limes and lemons",
        "Egg whites", "Beef fillet", "Pork tenderloin", "Chicken breast (skinless)", 
        "Turkey breast", "Canned tuna in water", "Fresh tuna", "White fish",
        "Sugar-free gelatin", "Sugar-free meringues", "Fat-free Greek yogurt",
        "Mustard",
        "Vinegars (white, apple cider, rice, balsamic, etc.)",
        "Salt", "Pepper", "Thyme", "Garlic", "Basil", "Oregano", "Cumin", 
        "Cayenne pepper", "Ginger", "Turmeric (fresh or dried)",
        "Mustard seed", "Cumin seed", "Fennel seed", "Anise seed", "Coriander seed", "Dill seed",
        "Celery seed", "Cardamom seed", "Star anise", "Poppy seed", "Basil seed", "Moringa seed",
        "Coconut aminos", "Tamari sauce",
        "Stevia", "Monk fruit"
      ]
    },
    {
      id: "E2",
      title: "Energy 2 · Sustain",
      color: "#E9F8F3",
      foods: [
        "Shrimp", "Salmon", "Lobster", "Octopus", 
        "Chicken pieces (leg, thigh, wings)", "Whole eggs (with yolk)", "Egg yolks",
        "Goat cheese", "Fresh mozzarella cheese", "Panela cheese", "Feta cheese", 
        "Parmesan cheese", "Full-fat Greek yogurt",
        "Walnuts", "Almonds", "Peanuts", "Pistachios", "Pine nuts", "Cashews", 
        "Macadamia nuts", "Chestnuts", "Hazelnuts (filberts)",
        "Olives", "Avocado",
        "Olive oil", "Grape-seed oil", "Sesame oil", "Avocado oil",
        "Clarified butter (ghee)", "Beef tallow", "Lard",
        "Coconut milk", "Almond milk (plain, unsweetened)",
        "Fresh coconut", "Shredded dried coconut",
        "Sesame seeds", "Artichoke hearts", "Hearts of palm", "Hummus", "Chickpeas",
        "Flaxseed", "Chia seeds",
        "Cocoa powder", "Cocoa beans", "Cocoa nibs", "Dark chocolate (70% cacao, unsweetened)",
        "Mayonnaise"
      ]
    }
  ];

  return (
    <div 
      className="min-h-screen"
      style={{ 
        background: "linear-gradient(180deg, #F4F7FB 0%, #EEF3F8 100%)",
        paddingTop: "24px",
        paddingBottom: "120px",
        overflowY: "auto",
        overscrollBehavior: "contain",
        opacity: fromOverlay ? (pageVisible ? 1 : 0) : 1,
        transition: fromOverlay ? "opacity 200ms ease-out" : "none"
      }}
    >
      {/* Header */}
      <div 
        className="text-center"
        style={{ marginBottom: "16px" }}
      >
        <h1 
          className="font-outfit"
          style={{ 
            fontSize: "18px",
            fontWeight: 700,
            letterSpacing: "-0.01em",
            color: "#1A1A1A"
          }}
        >
          CYCLE
        </h1>
      </div>

      {/* Content Container */}
      <div style={{ paddingLeft: "24px", paddingRight: "24px" }}>
        {/* Title & Subtitle */}
        <div className="text-center" style={{ marginBottom: "24px" }}>
          <h2 
            className="font-outfit"
            style={{ 
              fontSize: "24px",
              fontWeight: 700,
              color: "#1A1D21",
              marginBottom: "8px",
              lineHeight: "1.2"
            }}
          >
            The Real & Simple Method
          </h2>
          <p 
            className="font-inter"
            style={{ 
              fontSize: "14px",
              fontWeight: 500,
              color: "#6B7280",
              lineHeight: "1.3"
            }}
          >
            A practical rhythm for body and mind
          </p>
        </div>

        {/* Tabs */}
        <div className="flex justify-center items-center" style={{ gap: "8px", marginBottom: "24px", flexWrap: "wrap" }}>
          {tabs.map((tab) => {
            const isSelected = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className="font-outfit transition-all duration-120 ease-out active:scale-105"
                style={{
                  height: "40px",
                  paddingLeft: "20px",
                  paddingRight: "20px",
                  borderRadius: "20px",
                  fontSize: "13px",
                  fontWeight: 600,
                  backgroundColor: isSelected ? "#2E4A70" : "#FFFFFF",
                  color: isSelected ? "#FFFFFF" : "#6B7280",
                  border: `1.5px solid ${isSelected ? "#2E4A70" : "#E5E7EB"}`,
                  cursor: "pointer",
                  boxShadow: isSelected ? "0 4px 12px rgba(0, 0, 0, 0.08)" : "0 4px 12px rgba(0,0,0,0.06)"
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Content Sections */}
        <div 
          key={activeTab}
          style={{ 
            animation: "fadeSlideIn 250ms cubic-bezier(0.25, 0.46, 0.45, 0.94)"
          }}
        >
          {/* BASICS TAB */}
          {activeTab === "basics" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {basicsCards.map((card, index) => {
                const Icon = card.icon;
                return (
                  <div
                    key={index}
                    className="rounded-3xl p-5 transition-all duration-150 ease-out active:scale-98"
                    style={{
                      backgroundColor: "#FFFFFF",
                      boxShadow: "0 4px 16px rgba(0, 0, 0, 0.06)",
                      border: "1px solid #E1E6ED"
                    }}
                  >
                    <div className="flex items-start gap-4">
                      <div 
                        className="flex items-center justify-center flex-shrink-0"
                        style={{
                          width: "40px",
                          height: "40px",
                          borderRadius: "12px",
                          backgroundColor: "#E3EBF5"
                        }}
                      >
                        <Icon className="w-5 h-5" style={{ color: "#2E4A70", strokeWidth: 2 }} />
                      </div>
                      <div className="flex-1">
                        <h3 
                          className="font-outfit mb-2"
                          style={{ 
                            fontSize: "16px",
                            fontWeight: 600,
                            color: "#1A1D21"
                          }}
                        >
                          {card.title}
                        </h3>
                        <p 
                          className="font-inter"
                          style={{ 
                            fontSize: "13px",
                            fontWeight: 400,
                            lineHeight: "1.5",
                            color: "#64748B"
                          }}
                        >
                          {card.text}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* REAL FOODS TAB */}
          {activeTab === "realFoods" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {/* Allowed Foods */}
              <div
                className="rounded-3xl p-5"
                style={{
                  backgroundColor: "#FFFFFF",
                  boxShadow: "0 4px 16px rgba(0, 0, 0, 0.06)",
                  border: "1px solid #E1E6ED"
                }}
              >
                <div className="flex items-center gap-3 mb-4">
                  <div 
                    className="flex items-center justify-center"
                    style={{
                      width: "40px",
                      height: "40px",
                      borderRadius: "12px",
                      backgroundColor: "#E3EBF5"
                    }}
                  >
                    <Check className="w-5 h-5" style={{ color: "#2E4A70", strokeWidth: 2 }} />
                  </div>
                  <h3 
                    className="font-outfit"
                    style={{ 
                      fontSize: "17px",
                      fontWeight: 600,
                      color: "#1A1D21"
                    }}
                  >
                    Allowed
                  </h3>
                </div>
                <ul style={{ display: "flex", flexDirection: "column", gap: "12px", paddingLeft: "52px" }}>
                  {allowedFoods.map((food, index) => (
                    <li 
                      key={index}
                      className="font-inter flex items-start gap-3"
                      style={{ 
                        fontSize: "13px",
                        lineHeight: "1.5",
                        color: "#64748B"
                      }}
                    >
                      <span style={{ color: "#2E4A70", marginTop: "2px", fontWeight: 700 }}>•</span>
                      <span>{food}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Prohibited Foods */}
              <div
                className="rounded-3xl p-5"
                style={{
                  backgroundColor: "#FFFCF6",
                  boxShadow: "0 4px 16px rgba(0, 0, 0, 0.06)",
                  border: "1px solid rgba(249,115,22,0.1)"
                }}
              >
                <div className="flex items-center gap-3 mb-4">
                  <div 
                    className="flex items-center justify-center"
                    style={{
                      width: "40px",
                      height: "40px",
                      borderRadius: "12px",
                      backgroundColor: "#F973161A"
                    }}
                  >
                    <X className="w-5 h-5" style={{ color: "#F97316", strokeWidth: 2 }} />
                  </div>
                  <h3 
                    className="font-outfit"
                    style={{ 
                      fontSize: "17px",
                      fontWeight: 600,
                      color: "#1A1D21"
                    }}
                  >
                    Prohibited
                  </h3>
                </div>
                <ul style={{ display: "flex", flexDirection: "column", gap: "12px", paddingLeft: "52px" }}>
                  {prohibitedFoods.map((food, index) => (
                    <li 
                      key={index}
                      className="font-inter flex items-start gap-3"
                      style={{ 
                        fontSize: "13px",
                        lineHeight: "1.5",
                        color: "#64748B"
                      }}
                    >
                      <span style={{ color: "#F97316", marginTop: "2px", fontWeight: 700 }}>•</span>
                      <span>{food}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Real & Simple Guide Access */}
              <button
                onClick={() => setShowGuideModal(true)}
                className="w-full font-inter transition-all duration-120 active:scale-98"
                style={{
                  padding: "18px 20px",
                  borderRadius: "20px",
                  backgroundColor: "#F9FAFB",
                  color: "#2E4A70",
                  fontSize: "15px",
                  fontWeight: 600,
                  border: "1.5px solid #E5E7EB",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "10px",
                  boxShadow: "0 2px 8px rgba(0, 0, 0, 0.04)"
                }}
              >
                <BookOpen className="w-5 h-5" strokeWidth={2} />
                Real & Simple Guide
              </button>
            </div>
          )}

          {/* TIMING TAB */}
          {activeTab === "timing" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div
                className="rounded-3xl p-5"
                style={{
                  backgroundColor: "#FFFFFF",
                  boxShadow: "0 4px 16px rgba(0, 0, 0, 0.06)",
                  border: "1px solid #E1E6ED"
                }}
              >
                <h3 
                  className="font-outfit text-center mb-6"
                  style={{ 
                    fontSize: "17px",
                    fontWeight: 600,
                    color: "#1A1D21"
                  }}
                >
                  Daily Rhythm
                </h3>

                {/* Timeline */}
                <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                  {timingSteps.map((step, index) => (
                    <div key={index} className="flex items-center gap-4">
                      <div
                        className="flex items-center justify-center font-outfit flex-shrink-0"
                        style={{
                          width: "40px",
                          height: "40px",
                          borderRadius: "12px",
                          backgroundColor: step.color + "1A",
                          color: step.color,
                          fontSize: "14px",
                          fontWeight: 700
                        }}
                      >
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <div
                          className="rounded-xl p-3"
                          style={{
                            backgroundColor: step.color + "0D",
                            border: `1px solid ${step.color}1A`
                          }}
                        >
                          <p 
                            className="font-inter"
                            style={{ 
                              fontSize: "13px",
                              fontWeight: 600,
                              color: "#1A1D21"
                            }}
                          >
                            {step.label}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}


        </div>
      </div>

      {/* Energy System Guide Modal */}
      {showGuideModal && (
        <EnergySystemGuide
          onDismiss={() => setShowGuideModal(false)}
          isManualView={true}
          hasActiveTimer={getActiveSession() !== null}
        />
      )}

      <style>{`
        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        .active\\:scale-105:active {
          transform: scale(1.05);
        }
        
        .active\\:scale-98:active {
          transform: scale(0.98);
        }
        
        .active\\:scale-95:active {
          transform: scale(0.95);
        }
      `}</style>
    </div>
  );
}