function Header({ activePage }) {

    const titles = {
        dashboard: 'Dashboard',
        general: 'General Settings',
        ai: 'AI Configuration',
        appearance: 'Appearance',
    };

    return (
        <header className="vta-header">

            <div>
                <h1>{titles[activePage]}</h1>
                <p>Manage your Virtual Try-On experience</p>
            </div>

            <div className="vta-header-right">
                <span className="vta-version">Version 1.0.0</span>
                <div className="vta-avatar">A</div>
            </div>

        </header>
    );
}

export default Header;