const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '▦' },
    { id: 'general', label: 'General Settings', icon: '⚙' },
    { id: 'ai', label: 'AI Configuration', icon: '✧' },
    { id: 'appearance', label: 'Appearance', icon: '◈' },
    { id: 'tryon', label: 'Try-On Studio', icon: '◈' },
];

function Sidebar({ activePage, setActivePage }) {
    return (
        <aside className="vta-sidebar">

            <div className="vta-brand">
                <div className="vta-brand-icon">✧</div>
                <div>
                    <h2>Virtual Try-On</h2>
                    <span>AI Plugin</span>
                </div>
            </div>

            <div className="vta-nav-label">
                MAIN MENU
            </div>

            <nav>
                {menuItems.map((item) => (
                    <button
                        key={item.id}
                        className={`vta-nav-item ${
                            activePage === item.id ? 'active' : ''
                        }`}
                        onClick={() => setActivePage(item.id)}
                    >
                        <span>{item.icon}</span>
                        {item.label}
                    </button>
                ))}
            </nav>

            <div className="vta-sidebar-footer">
                <span className="vta-status-dot"></span>
                Plugin installed
            </div>

        </aside>
    );
}

export default Sidebar;