import { useEffect, useState } from 'react';

function AIConfiguration() {
    const [provider, setProvider] = useState('');
    const [apiKey, setApiKey] = useState('');
    const [endpoint, setEndpoint] = useState('');
    const [model, setModel] = useState('');

    const [showApiKey, setShowApiKey] = useState(false);
    const [hasApiKey, setHasApiKey] = useState(false);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Load saved configuration when the page opens.
    useEffect(() => {
        const loadConfig = async () => {
            try {
                const response = await fetch(
                    window.vtaConfig.apiUrl + 'ai-config',
                    {
                        method: 'GET',
                        headers: {
                            'X-WP-Nonce': window.vtaConfig.nonce,
                        },
                        credentials: 'same-origin',
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || 'Unable to load configuration.');
                }

                setProvider(data.provider || '');
                setEndpoint(data.endpoint || '');
                setModel(data.model || '');
                setHasApiKey(data.has_api_key || false);

            } catch (err) {
                setError(err.message || 'Something went wrong.');
            } finally {
                setLoading(false);
            }
        };

        loadConfig();
    }, []);

    // Save configuration to WordPress.
    const handleSave = async () => {
        setError('');
        setSuccess('');
        setSaving(true);

        try {
            const payload = {
                provider,
                endpoint,
                model,
            };

            // Send the API key only when the user enters a new one.
            if (apiKey.trim()) {
                payload.api_key = apiKey.trim();
            }

            const response = await fetch(
                window.vtaConfig.apiUrl + 'ai-config',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-WP-Nonce': window.vtaConfig.nonce,
                    },
                    credentials: 'same-origin',
                    body: JSON.stringify(payload),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Unable to save configuration.');
            }

            setHasApiKey(true);
            setApiKey('');
            setSuccess('AI configuration saved successfully.');

        } catch (err) {
            setError(err.message || 'Something went wrong.');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="vta-settings">
                <p>Loading AI configuration...</p>
            </div>
        );
    }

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
                            placeholder={
                                hasApiKey
                                    ? 'Leave blank to keep the saved API key'
                                    : 'Enter your API key'
                            }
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
                    <span>Configuration Status</span>

                    <span className="vta-status-badge">
                        {hasApiKey ? 'Configured' : 'Not Configured'}
                    </span>
                </div>

                {error && (
                    <p className="vta-error-message">
                        {error}
                    </p>
                )}

                {success && (
                    <p className="vta-success-message">
                        {success}
                    </p>
                )}

                <button
                    type="button"
                    className="vta-save-button"
                    onClick={handleSave}
                    disabled={
                        saving ||
                        !provider ||
                        (!apiKey.trim() && !hasApiKey)
                    }
                >
                    {saving ? 'Saving...' : 'Save AI Configuration'}
                </button>

                <p className="vta-help-text">
                    Your API key is stored in the WordPress database
                    and is not returned to the React application.
                </p>

            </div>
        </div>
    );
}

export default AIConfiguration;