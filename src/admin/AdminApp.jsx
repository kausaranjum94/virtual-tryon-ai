import { useState } from 'react';

import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './pages/Dashboard';

import GeneralSettings from './pages/GeneralSettings';


import AIConfiguration from './pages/AIConfiguration';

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

                    {activePage === 'general' && <GeneralSettings />}

                    {activePage === 'ai' && <AIConfiguration />}

                    {activePage === 'appearance' && <h2>Appearance – Coming Soon</h2>}

                </div>

            </main>

        </div>
    );
}

export default AdminApp;