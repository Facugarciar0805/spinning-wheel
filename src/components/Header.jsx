export default function Header({ activeTab, onTabChange, participantCount }) {
  return (
    <header className="app-header">
      {/*
        ========================================
        LOGO PLACEHOLDER
        Replace the src below with your own
        logo image path (e.g., /logo.png)
        ========================================
      */}
      <img
        className="logo"
        src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='44' height='44' viewBox='0 0 44 44'%3E%3Crect width='44' height='44' rx='8' fill='%23232F3E'/%3E%3Ctext x='22' y='28' text-anchor='middle' font-size='22' font-weight='bold' fill='%23FF9900'%3E%E2%9C%A6%3C/text%3E%3C/svg%3E"
        alt="Event logo"
      />
      {/*
        ========================================
        END LOGO PLACEHOLDER
        ========================================
      */}

      <div className="header-title">
        <h1 className="app-title">Giveaway Wheel</h1>
        {participantCount > 0 && (
          <span className="header-badge">{participantCount} attending</span>
        )}
      </div>

      <nav className="tab-nav">
        <button
          className={`tab-btn ${activeTab === 'admin' ? 'active' : ''}`}
          onClick={() => onTabChange('admin')}
        >
          Admin Panel
        </button>
        <button
          className={`tab-btn ${activeTab === 'wheel' ? 'active' : ''}`}
          onClick={() => onTabChange('wheel')}
        >
          Spinning Wheel
        </button>
      </nav>
    </header>
  );
}
