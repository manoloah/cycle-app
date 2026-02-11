import React, { useState } from "react";
import { Search, Check, X, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useScrollBehavior } from "../components/scroll/useScrollBehavior";

export default function FoodSystemPage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedCards, setExpandedCards] = useState({});
  const [selectedFoods, setSelectedFoods] = useState([]);

  // Preserve scroll, first visit starts at top
  useScrollBehavior("preserveFirstTop");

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
        animation: "slideInFromRight 300ms cubic-bezier(0.32, 0.72, 0, 1)"
      }}
    >
      {/* Header with Back Button */}
      <div style={{ paddingLeft: "24px", paddingRight: "24px", marginBottom: "16px" }}>
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 font-outfit transition-all duration-120 active:scale-95"
          style={{
            backgroundColor: "transparent",
            border: "none",
            cursor: "pointer",
            fontSize: "14px",
            fontWeight: 600,
            color: "#2E4A70",
            padding: "8px 0"
          }}
        >
          <ArrowLeft className="w-5 h-5" strokeWidth={2} />
          Back
        </button>
      </div>

      {/* Content Container */}
      <div style={{ paddingLeft: "24px", paddingRight: "24px" }}>
        {/* Title */}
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
            Food System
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
            Search and explore foods by energy type
          </p>
        </div>

        {/* Search Bar */}
        <div 
          className="rounded-2xl px-4 py-3 flex items-center gap-3"
          style={{
            backgroundColor: "#FFFFFF",
            border: "1px solid #E5E7EB",
            boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
            marginBottom: "20px"
          }}
        >
          <Search className="w-5 h-5" style={{ color: "#9CA3AF" }} />
          <input
            type="text"
            placeholder="Search a food…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="font-inter flex-1"
            style={{
              fontSize: "14px",
              color: "#1A1D21",
              backgroundColor: "transparent",
              border: "none",
              outline: "none"
            }}
          />
        </div>

        {/* Meal Check Module */}
        {selectedFoods.length > 0 && (
          <div 
            className="rounded-3xl p-5"
            style={{
              backgroundColor: "#FFFFFF",
              border: "1px solid #E1E6ED",
              boxShadow: "0 4px 16px rgba(0, 0, 0, 0.08)",
              marginBottom: "20px",
              opacity: 0,
              animation: "fadeSlideUp 280ms ease-out forwards"
            }}
          >
            <h4 className="font-outfit mb-3" style={{ fontSize: "15px", fontWeight: 600, color: "#1A1D21" }}>
              Meal Check
            </h4>
            
            {/* Selected Foods */}
            <div className="flex flex-wrap gap-2 mb-3">
              {selectedFoods.map((food, idx) => (
                <div
                  key={idx}
                  className="font-inter px-3 py-1.5 rounded-xl transition-all duration-120"
                  style={{
                    fontSize: "12px",
                    fontWeight: 500,
                    backgroundColor: "#F3F4F6",
                    color: "#374151",
                    cursor: "pointer"
                  }}
                  onClick={() => setSelectedFoods(selectedFoods.filter(f => f !== food))}
                >
                  {food} ×
                </div>
              ))}
            </div>

            {/* Balance Result */}
            {(() => {
              const energies = new Set();
              selectedFoods.forEach(food => {
                energyCards.forEach(card => {
                  if (card.foods.some(f => f.toLowerCase().includes(food.toLowerCase()))) {
                    energies.add(card.id);
                  }
                });
              });

              const hasE0 = energies.has("E0");
              const hasE1 = energies.has("E1");
              const hasE2 = energies.has("E2");
              const isBalanced = hasE0 && hasE1 && hasE2;

              if (isBalanced) {
                return (
                  <div 
                    className="rounded-2xl p-3 flex items-center gap-3"
                    style={{
                      backgroundColor: "#E3EBF5",
                      border: "1px solid rgba(46,74,112,0.2)"
                    }}
                  >
                    <Check className="w-5 h-5" style={{ color: "#2E4A70" }} />
                    <p className="font-inter" style={{ fontSize: "13px", fontWeight: 500, color: "#2E4A70" }}>
                      Balanced meal — all 3 energies represented
                    </p>
                  </div>
                );
              } else {
                const missing = [];
                if (!hasE0) missing.push({ id: "E0", label: "Energy 0" });
                if (!hasE1) missing.push({ id: "E1", label: "Energy 1" });
                if (!hasE2) missing.push({ id: "E2", label: "Energy 2" });

                return (
                  <div>
                    <div 
                      className="rounded-2xl p-3 flex items-center gap-3 mb-3"
                      style={{
                        backgroundColor: "rgba(249,115,22,0.08)",
                        border: "1px solid rgba(249,115,22,0.2)"
                      }}
                    >
                      <X className="w-5 h-5" style={{ color: "#F97316" }} />
                      <p className="font-inter" style={{ fontSize: "13px", fontWeight: 500, color: "#F97316" }}>
                        Missing: {missing.map(m => m.label).join(", ")}
                      </p>
                    </div>

                    {/* Suggestions */}
                    {missing.map(m => {
                      const card = energyCards.find(c => c.id === m.id);
                      const suggestions = card.foods.slice(0, 3);
                      return (
                        <div key={m.id} className="mb-2">
                          <p className="font-inter mb-2" style={{ fontSize: "11px", fontWeight: 600, color: "#6B7280", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                            Add {m.label}:
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {suggestions.map((food, idx) => (
                              <button
                                key={idx}
                                className="font-inter px-3 py-1.5 rounded-xl transition-all duration-120 active:scale-95"
                                style={{
                                  fontSize: "12px",
                                  fontWeight: 500,
                                  backgroundColor: card.color,
                                  color: "#1A1D21",
                                  border: `1px solid ${card.color}`,
                                  cursor: "pointer"
                                }}
                                onClick={() => {
                                  if (!selectedFoods.includes(food)) {
                                    setSelectedFoods([...selectedFoods, food]);
                                  }
                                }}
                              >
                                + {food}
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              }
            })()}
          </div>
        )}

        {/* Energy Cards */}
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {energyCards.map((card) => {
            const expanded = expandedCards[card.id];
            const displayFoods = expanded ? card.foods : card.foods.slice(0, 8);
            const hasSearch = searchQuery.trim().length > 0;
            const matchingFoods = hasSearch 
              ? card.foods.filter(f => f.toLowerCase().includes(searchQuery.toLowerCase()))
              : [];
            const isHighlighted = hasSearch && matchingFoods.length > 0;

            return (
              <div
                key={card.id}
                className="rounded-3xl p-5"
                style={{
                  backgroundColor: card.color,
                  border: isHighlighted ? `2px solid #2E4A70` : `1px solid ${card.color}`,
                  boxShadow: isHighlighted ? "0 0 0 3px rgba(46,74,112,0.1), 0 4px 16px rgba(0, 0, 0, 0.08)" : "0 4px 16px rgba(0, 0, 0, 0.06)",
                  transition: "all 220ms ease-out"
                }}
              >
                <h4 className="font-outfit mb-4" style={{ fontSize: "16px", fontWeight: 600, color: "#1A1D21" }}>
                  {card.title}
                  {isHighlighted && (
                    <span className="font-inter ml-2" style={{ fontSize: "12px", fontWeight: 500, color: "#0FAF86" }}>
                      ({matchingFoods.length} match{matchingFoods.length !== 1 ? 'es' : ''})
                    </span>
                  )}
                </h4>

                {/* Food Chips */}
                <div 
                  className="flex flex-wrap gap-2"
                  style={{
                    maxHeight: expanded ? "none" : "120px",
                    overflow: "hidden",
                    transition: "max-height 280ms ease-out"
                  }}
                >
                  {displayFoods.map((food, index) => {
                    const isSelected = selectedFoods.includes(food);
                    const isMatch = hasSearch && food.toLowerCase().includes(searchQuery.toLowerCase());
                    return (
                      <button
                        key={index}
                        className="font-inter px-3 py-1.5 rounded-xl transition-all duration-120 active:scale-95"
                        style={{
                          fontSize: "12px",
                          fontWeight: isMatch ? 600 : 500,
                          backgroundColor: isSelected ? "#2E4A70" : isMatch ? "#FFFFFF" : "rgba(255,255,255,0.5)",
                          color: isSelected ? "#FFFFFF" : "#374151",
                          border: isMatch ? "1.5px solid #2E4A70" : "1px solid transparent",
                          cursor: "pointer"
                        }}
                        onClick={() => {
                          if (isSelected) {
                            setSelectedFoods(selectedFoods.filter(f => f !== food));
                          } else {
                            setSelectedFoods([...selectedFoods, food]);
                          }
                        }}
                      >
                        {food}
                      </button>
                    );
                  })}
                </div>

                {/* See All Button */}
                {card.foods.length > 8 && !hasSearch && (
                  <button
                    onClick={() => setExpandedCards({ ...expandedCards, [card.id]: !expanded })}
                    className="font-inter mt-3 transition-all duration-120"
                    style={{
                      fontSize: "12px",
                      fontWeight: 600,
                      color: "#2E4A70",
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      padding: 0
                    }}
                  >
                    {expanded ? "Show less" : `See all (${card.foods.length})`}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <style>{`
        @keyframes slideInFromRight {
          from { 
            opacity: 0; 
            transform: translateX(100%);
          }
          to { 
            opacity: 1; 
            transform: translateX(0);
          }
        }

        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        .active\\:scale-95:active {
          transform: scale(0.95);
        }
        
        .active\\:scale-98:active {
          transform: scale(0.98);
        }
      `}</style>
    </div>
  );
}