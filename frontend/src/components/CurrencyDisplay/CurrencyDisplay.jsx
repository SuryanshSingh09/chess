import { useState, useEffect } from "react";
import "./CurrencyDisplay.css";

function CurrencyDisplay({ coins, gems }) {
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    setAnimate(true);
    const timer = setTimeout(() => setAnimate(false), 500);
    return () => clearTimeout(timer);
  }, [coins, gems]);

  return (
    <div className="currency-display">
      <div className={`currency-item coins ${animate ? "animate" : ""}`}>
        <span className="currency-icon">🪙</span>
        <span className="currency-amount">{coins?.toLocaleString() || "0"}</span>
      </div>
      
      <div className={`currency-item gems ${animate ? "animate" : ""}`}>
        <span className="currency-icon">💎</span>
        <span className="currency-amount">{gems?.toLocaleString() || "0"}</span>
      </div>

      <button className="add-currency-btn" title="Get more coins">
        <span>+</span>
      </button>
    </div>
  );
}

export default CurrencyDisplay;
