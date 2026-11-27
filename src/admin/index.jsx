import React from 'react';
import { createRoot } from 'react-dom/client';
import AdminApp from './AdminApp';
import './admin.css';

const rootElement = document.getElementById('vta-admin-root');

if (rootElement) {
    createRoot(rootElement).render(
        <React.StrictMode>
            <AdminApp />
        </React.StrictMode>
    );
}