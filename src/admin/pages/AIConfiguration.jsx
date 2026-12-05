
import { useState } from 'react';

function AIConfiguration() {
    const [provider, setProvider] = useState('');
    const [apiKey, setApiKey] = useState('');
    const [endpoint, setEndpoint] = useState('');
    const [model, setModel] = useState('');

    const [showApiKey, setShowApiKey] = useState(false);

    return (
        <div className="vta-settings">

            <div className="vta-page-heading">
                <h2>AI Configuration</h2>
                <p>
                    Configure your AI provider to enable
                    virtual try-on functionality.
                </p>
            </div>

            <div className="vta-settings-card">

                <h3>AI Provider Settings</h3>

                <div className="vta-form-group">
                    <label>AI Provider</label>

                    <select
                        value={provider}
                        onChange={(e) => setProvider(e.target.value)}
                    >
                        <option value="">Select AI Provider</option>
                        <option value="fashn">FASHN AI</option>
                        <option value="replicate">Replicate</option>
                        <option value="custom">Custom API</option>
                    </select>
                </div>

                <div className="vta-form-group">
                    <label>API Key</label>

                    <div className="vta-api-key-field">
                        <input
                            type={showApiKey ? 'text' : 'password'}
                            value={apiKey}
                            onChange={(e) => setApiKey(e.target.value)}
                            placeholder="Enter your API key"
                            autoComplete="new-password"
                        />

                        <button
                            type="button"
                            onClick={() => setShowApiKey(!showApiKey)}
                        >
                            {showApiKey ? 'Hide' : 'Show'}
                        </button>
                    </div>
                </div>

                <div className="vta-form-group">
                    <label>API Endpoint</label>

                    <input
                        type="url"
                        value={endpoint}
                        onChange={(e) => setEndpoint(e.target.value)}
                        placeholder="https://api.example.com"
                    />
                </div>

                <div className="vta-form-group">
                    <label>Model Name</label>

                    <input
                        type="text"
                        value={model}
                        onChange={(e) => setModel(e.target.value)}
                        placeholder="Enter model name"
                    />
                </div>

                <div className="vta-ai-status">
                    <span>Connection Status</span>
                    <span className="vta-status-badge">
                        Not Configured
                    </span>
                </div>

                <button
                    type="button"
                    className="vta-save-button"
                    disabled={!provider || !apiKey.trim()}
                >
                    Save AI Configuration
                </button>

                <p className="vta-help-text">
                    Your API key will be stored securely on the
                    WordPress server. Never expose it in frontend code.
                </p>

            </div>
        </div>
    );
}

export default AIConfiguration;
