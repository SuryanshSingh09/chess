import "./Sidebar.css";

function Sidebar({ activeSection, onNavigate, currentUser, onLogout }) {
  const menuItems = [
    { id: "play", icon: "♟️", label: "Play", color: "#4CAF50" },
    { id: "learn", icon: "📚", label: "Learn", color: "#2196F3" },
    { id: "puzzles", icon: "🧩", label: "Puzzles", color: "#FF9800" },
    { id: "watch", icon: "👁️", label: "Watch", color: "#9C27B0" },
    { id: "news", icon: "📰", label: "News", color: "#F44336" }
  ];

  return (
    <div className="sidebar">
      <div className="sidebar-logo">
        <span className="logo-icon">♔</span>
        <span className="logo-text">Chess</span>
      </div>
      
      <nav className="sidebar-nav">
        {menuItems.map(item => (
          <button
            key={item.id}
            className={`sidebar-item ${activeSection === item.id ? "active" : ""}`}
            onClick={() => onNavigate(item.id)}
            style={{ "--item-color": item.color }}
          >
            <span className="sidebar-icon">{item.icon}</span>
            <span className="sidebar-label">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        {currentUser && (
          <div className="sidebar-user">
            <div className="user-avatar">{currentUser.avatar || "👤"}</div>
            <div className="user-info">
              <div className="user-name">{currentUser.username}</div>
              <div className="user-rating">⭐ {currentUser.rating}</div>
            </div>
          </div>
        )}
        
        <button className="sidebar-item settings">
          <span className="sidebar-icon">⚙️</span>
          <span className="sidebar-label">Settings</span>
        </button>
        
        {onLogout && (
          <button className="sidebar-item logout" onClick={onLogout}>
            <span className="sidebar-icon">🚪</span>
            <span className="sidebar-label">Logout</span>
          </button>
        )}
      </div>
    </div>
  );
}

export default Sidebar;
