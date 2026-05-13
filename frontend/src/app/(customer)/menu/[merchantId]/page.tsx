"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import styles from "./menu.module.css";
import { api } from "../../../../lib/api";
import { DEMO_MERCHANT_ID, routes } from "../../../../lib/routes";

// Demo menu data (will be replaced by API calls)
const DEMO_MENU = [
  { id: "1", name: "Classic Margherita", category: "Pizza", price: 349, ingredients: ["wheat", "cheese", "tomato", "basil"], allergens: ["gluten", "dairy"], taste_tags: ["cheesy", "herby"], mood_tags: ["comfort"], stock_status: "in_stock", is_active: true, image_url: "" },
  { id: "2", name: "Truffle Mushroom Pasta", category: "Pasta", price: 429, ingredients: ["wheat", "cream", "mushroom", "truffle oil"], allergens: ["gluten", "dairy"], taste_tags: ["creamy", "earthy"], mood_tags: ["indulgent"], stock_status: "in_stock", is_active: true, image_url: "" },
  { id: "3", name: "Avocado Poke Bowl", category: "Bowls", price: 389, ingredients: ["rice", "avocado", "edamame", "sesame", "soy sauce"], allergens: ["soy", "sesame"], taste_tags: ["fresh", "light"], mood_tags: ["refreshing", "healthy"], stock_status: "in_stock", is_active: true, image_url: "" },
  { id: "4", name: "Spicy Thai Curry", category: "Main Course", price: 399, ingredients: ["coconut milk", "lemongrass", "chili", "vegetables"], allergens: [], taste_tags: ["spicy", "aromatic"], mood_tags: ["adventurous", "warm"], stock_status: "in_stock", is_active: true, image_url: "" },
  { id: "5", name: "Cold Brew Coffee", category: "Beverages", price: 199, ingredients: ["coffee", "water"], allergens: [], taste_tags: ["bitter", "smooth"], mood_tags: ["energizing"], stock_status: "low_stock", is_active: true, image_url: "" },
  { id: "6", name: "Matcha Latte", category: "Beverages", price: 249, ingredients: ["matcha", "milk", "sugar"], allergens: ["dairy"], taste_tags: ["earthy", "sweet"], mood_tags: ["calm"], stock_status: "in_stock", is_active: true, image_url: "" },
  { id: "7", name: "Chocolate Lava Cake", category: "Desserts", price: 299, ingredients: ["chocolate", "butter", "egg", "sugar", "wheat"], allergens: ["gluten", "dairy", "eggs"], taste_tags: ["rich", "sweet"], mood_tags: ["indulgent"], stock_status: "in_stock", is_active: true, image_url: "" },
  { id: "8", name: "Grilled Chicken Wrap", category: "Wraps", price: 329, ingredients: ["chicken", "tortilla", "lettuce", "mayo"], allergens: ["gluten", "eggs"], taste_tags: ["savory", "smoky"], mood_tags: ["filling"], stock_status: "out_of_stock", is_active: true, image_url: "" },
  { id: "9", name: "Paneer Tikka", category: "Starters", price: 279, ingredients: ["paneer", "yogurt", "spices"], allergens: ["dairy"], taste_tags: ["spicy", "smoky"], mood_tags: ["comfort"], stock_status: "in_stock", is_active: true, image_url: "" },
  { id: "10", name: "Fresh Lime Soda", category: "Beverages", price: 129, ingredients: ["lime", "soda", "sugar"], allergens: [], taste_tags: ["tangy", "refreshing"], mood_tags: ["refreshing"], stock_status: "in_stock", is_active: true, image_url: "" },
];

type DemoItem = typeof DEMO_MENU[0];
type CartEntry = { item: DemoItem; qty: number };

const ALLERGEN_ICONS: Record<string, string> = { peanuts: "🥜", dairy: "🥛", gluten: "🌾", eggs: "🥚", soy: "🫘", sesame: "⚪", shellfish: "🦐", fish: "🐟" };
const AVAILABLE_ALLERGIES = ["peanuts", "dairy", "gluten", "eggs", "soy", "sesame", "shellfish", "fish"];

function isSafe(item: DemoItem, allergies: string[]): { safe: boolean; reasons: string[] } {
  const reasons: string[] = [];
  for (const a of allergies) {
    if (item.allergens.includes(a)) reasons.push(a);
  }
  return { safe: reasons.length === 0, reasons };
}

export default function MenuPage() {
  const params = useParams<{ merchantId: string }>();
  const merchantId = params.merchantId || DEMO_MERCHANT_ID;
  const [activeCategory, setActiveCategory] = useState("All");
  const [guardianOn, setGuardianOn] = useState(true);
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [moodQuery, setMoodQuery] = useState("");
  const [showMood, setShowMood] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  
  // New states for interactivity
  const [myAllergies, setMyAllergies] = useState<string[]>(["dairy", "gluten"]);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiRecommendation, setAiRecommendation] = useState<{reasoning: string, items: DemoItem[]} | null>(null);
  const [orderPlaced, setOrderPlaced] = useState(false);

  const categories = ["All", ...Array.from(new Set(DEMO_MENU.map(i => i.category)))];

  const filtered = DEMO_MENU.filter(i => {
    if (activeCategory !== "All" && i.category !== activeCategory) return false;
    return true;
  });

  const addToCart = (item: DemoItem) => {
    setOrderPlaced(false);
    setCart(prev => {
      const existing = prev.find(c => c.item.id === item.id);
      if (existing) return prev.map(c => c.item.id === item.id ? { ...c, qty: c.qty + 1 } : c);
      return [...prev, { item, qty: 1 }];
    });
  };

  const removeFromCart = (id: string) => {
    setOrderPlaced(false);
    setCart(prev => prev.map(c => c.item.id === id ? { ...c, qty: c.qty - 1 } : c).filter(c => c.qty > 0));
  };

  const cartTotal = cart.reduce((sum, c) => sum + c.item.price * c.qty, 0);
  const cartCount = cart.reduce((sum, c) => sum + c.qty, 0);

  const toggleAllergy = (allergy: string) => {
    setMyAllergies(prev => 
      prev.includes(allergy) ? prev.filter(a => a !== allergy) : [...prev, allergy]
    );
  };

  const handleMoodSubmit = async () => {
    if (!moodQuery.trim()) return;
    setIsAiLoading(true);
    setAiRecommendation(null);
    try {
      const res = await api.concierge.query("demo", moodQuery);
      // Map API response to our DEMO_MENU objects so Add to Cart works
      const recItems = res.recommendations.map(r => DEMO_MENU.find(m => m.id === r.id)).filter(Boolean) as DemoItem[];
      setAiRecommendation({ reasoning: res.reasoning, items: recItems });
    } catch (err) {
      console.error(err);
      alert("Failed to get AI recommendations");
    } finally {
      setIsAiLoading(false);
    }
  };

  return (
    <div className={styles.menuPage}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <span className={styles.cafeName}>☕ Demo Cafe</span>
          <span className={styles.tableTag}>Table 5</span>
        </div>
        <div className={styles.headerRight}>
          <Link href={routes.table(merchantId)} className={styles.serviceBtn} id="table-service-link">
            Service
          </Link>
          <button className={styles.profileBtn} onClick={() => setShowProfile(!showProfile)} id="profile-toggle">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="8" r="4"/><path d="M20 21a8 8 0 1 0-16 0"/></svg>
          </button>
          <button className={styles.cartBtn} onClick={() => setShowCart(!showCart)} id="cart-toggle">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>
            {cartCount > 0 && <span className={styles.cartBadge}>{cartCount}</span>}
          </button>
        </div>
      </header>

      {/* Dietary Guardian Toggle */}
      <div className={styles.guardianBar}>
        <div className={styles.guardianLeft}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          <span>Dietary Guardian</span>
          {guardianOn && <span className={styles.guardianActive}>Active</span>}
        </div>
        <button className={`${styles.toggleSwitch} ${guardianOn ? styles.toggleOn : ""}`} onClick={() => setGuardianOn(!guardianOn)} id="guardian-toggle">
          <span className={styles.toggleThumb} />
        </button>
      </div>

      {guardianOn && (
        <div className={styles.allergyChips}>
          {myAllergies.length > 0 ? myAllergies.map(a => (
            <span key={a} className="allergy-chip">{ALLERGEN_ICONS[a] || "⚠️"} {a}</span>
          )) : <span className={styles.textMuted}>No allergies set (click profile icon to add)</span>}
        </div>
      )}

      {/* Mood Concierge */}
      <button className={styles.moodTrigger} onClick={() => setShowMood(!showMood)} id="mood-trigger">
        <span>✨</span>
        <span>What are you in the mood for?</span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6"/></svg>
      </button>

      {showMood && (
        <div className={styles.moodPanel}>
          <input className="input" placeholder='Try "something warm and spicy" or "light and refreshing"...' value={moodQuery} onChange={e => setMoodQuery(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleMoodSubmit()} id="mood-input" />
          <button className="btn btn-primary" onClick={handleMoodSubmit} disabled={isAiLoading} id="mood-submit" style={{marginTop:8}}>
            {isAiLoading ? "Asking AI..." : "Find my food ✨"}
          </button>
          
          {aiRecommendation && (
            <div className={styles.aiResult} style={{ marginTop: 16, padding: 16, background: "var(--bg-tertiary)", borderRadius: 8, border: "1px solid var(--gold-primary)" }}>
              <p style={{ color: "var(--gold-primary)", fontSize: "0.875rem", marginBottom: 12 }}><i>&quot;{aiRecommendation.reasoning}&quot;</i></p>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {aiRecommendation.items.map(item => (
                  <div key={item.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "var(--bg-secondary)", padding: 8, borderRadius: 6 }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: "0.875rem" }}>{item.name}</div>
                      <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>₹{item.price}</div>
                    </div>
                    <button className={styles.addBtn} onClick={() => addToCart(item)}>ADD</button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Category Tabs */}
      <div className={styles.categoryScroll}>
        {categories.map(c => (
          <button key={c} className={`${styles.categoryTab} ${activeCategory === c ? styles.categoryActive : ""}`} onClick={() => setActiveCategory(c)}>
            {c}
          </button>
        ))}
      </div>

      {/* Menu Grid */}
      <div className={styles.menuGrid}>
        {filtered.map(item => {
          const safety = guardianOn ? isSafe(item, myAllergies) : { safe: true, reasons: [] };
          const isOutOfStock = item.stock_status === "out_of_stock";
          const inCart = cart.find(c => c.item.id === item.id);

          return (
            <div key={item.id} className={`${styles.menuCard} ${!safety.safe ? styles.menuUnsafe : ""} ${isOutOfStock ? styles.menuSoldOut : ""}`} id={`menu-item-${item.id}`}>
              {/* Stock badge */}
              {item.stock_status === "low_stock" && <span className="stock-badge stock-low">Low Stock</span>}
              {isOutOfStock && <span className="stock-badge stock-out">Sold Out</span>}

              {/* Unsafe overlay */}
              {!safety.safe && (
                <div className={styles.unsafeOverlay}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                  <span>Contains: {safety.reasons.join(", ")}</span>
                </div>
              )}

              <div className={styles.menuCardBody}>
                <div className={styles.menuCardInfo}>
                  <h3>{item.name}</h3>
                  <p className={styles.menuCategory}>{item.category}</p>
                  <div className={styles.menuTags}>
                    {item.taste_tags.slice(0, 2).map(t => <span key={t} className={styles.tasteBadge}>{t}</span>)}
                  </div>
                </div>
                <div className={styles.menuCardAction}>
                  <span className={styles.menuPrice}>₹{item.price}</span>
                  {!isOutOfStock && safety.safe && (
                    inCart ? (
                      <div className={styles.qtyControl}>
                        <button onClick={() => removeFromCart(item.id)}>−</button>
                        <span>{inCart.qty}</span>
                        <button onClick={() => addToCart(item)}>+</button>
                      </div>
                    ) : (
                      <button className={styles.addBtn} onClick={() => addToCart(item)}>ADD</button>
                    )
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Cart Drawer */}
      {showCart && (
        <div className={styles.drawer}>
          <div className={styles.drawerHeader}>
            <h3>Your Order</h3>
            <button onClick={() => setShowCart(false)}>✕</button>
          </div>
          {cart.length === 0 ? (
            <p className={styles.emptyCart}>Your cart is empty</p>
          ) : (
            <>
              {cart.map(c => (
                <div key={c.item.id} className={styles.cartItem}>
                  <div>
                    <span className={styles.cartName}>{c.item.name}</span>
                    <span className={styles.cartPrice}>₹{c.item.price} × {c.qty}</span>
                  </div>
                  <div className={styles.qtyControl}>
                    <button onClick={() => removeFromCart(c.item.id)}>−</button>
                    <span>{c.qty}</span>
                    <button onClick={() => addToCart(c.item)}>+</button>
                  </div>
                </div>
              ))}
              <div className={styles.cartTotal}>
                <span>Total</span>
                <span>₹{cartTotal.toLocaleString("en-IN")}</span>
              </div>
              {guardianOn && myAllergies.length > 0 && (
                <div className={styles.kotPreview}>
                  <strong>KOT Alert:</strong>
                  <span>*** ALLERGY ALERT: NO {myAllergies.map(a => a.toUpperCase()).join(", ")} ***</span>
                </div>
              )}
              <button className="btn btn-primary" style={{width:"100%",marginTop:16}} id="place-order-btn" onClick={() => setOrderPlaced(true)}>Place Order</button>
              {orderPlaced && (
                <div className={styles.orderSuccess}>
                  <strong>Order sent to the kitchen.</strong>
                  <span>Need water, waiter support, or the bill?</span>
                  <Link href={routes.table(merchantId)} className="btn btn-secondary btn-sm">
                    Open Table Service
                  </Link>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Profile Panel */}
      {showProfile && (
        <div className={styles.drawer}>
          <div className={styles.drawerHeader}>
            <h3>Dietary Profile</h3>
            <button onClick={() => setShowProfile(false)}>✕</button>
          </div>
          <div className={styles.profileSection}>
            <label className="input-label">Your Allergies (Click to toggle)</label>
            <div className={styles.allergyChips} style={{marginBottom:16, flexWrap: "wrap"}}>
              {AVAILABLE_ALLERGIES.map(a => (
                <span 
                  key={a} 
                  className={`allergy-chip ${myAllergies.includes(a) ? "" : "inactive-chip"}`}
                  onClick={() => toggleAllergy(a)}
                  style={{ cursor: "pointer", opacity: myAllergies.includes(a) ? 1 : 0.5, transition: "0.2s" }}
                >
                  {ALLERGEN_ICONS[a] || "⚠️"} {a}
                </span>
              ))}
            </div>
            <label className="input-label">Preferences</label>
            <div className={styles.allergyChips}>
              <span className="badge badge-success">🌱 Vegetarian</span>
            </div>
          </div>
        </div>
      )}

      {/* Floating Cart Bar */}
      {cartCount > 0 && !showCart && (
        <div className={styles.floatingCart} onClick={() => setShowCart(true)}>
          <span>{cartCount} item{cartCount > 1 ? "s" : ""}</span>
          <span className={styles.floatingTotal}>₹{cartTotal.toLocaleString("en-IN")} →</span>
        </div>
      )}
    </div>
  );
}
