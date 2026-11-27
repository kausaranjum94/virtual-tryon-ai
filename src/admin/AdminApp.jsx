import { useState } from 'react';

import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './pages/Dashboard';

function AdminApp() {

    const [activePage, setActivePage] = useState('dashboard');

    return (
        <div className="vta-app">

            <Sidebar
                activePage={activePage}
                setActivePage={setActivePage}
            />

            <main className="vta-main">

                <Header activePage={activePage} />

                <div className="vta-content">

                    {activePage === 'dashboard' && <Dashboard />}

                    {activePage === 'general' && <h2>General Settings – Coming Soon</h2>}

                    {activePage === 'ai' && <h2>AI Configuration – Coming Soon</h2>}

                    {activePage === 'appearance' && <h2>Appearance – Coming Soon</h2>}

                </div>

            </main>

        </div>
    );
}

export default AdminApp;