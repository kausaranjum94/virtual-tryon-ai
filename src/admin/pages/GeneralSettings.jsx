
import { useEffect, useState } from 'react';

function GeneralSettings() {
    const [settings, setSettings] = useState({
        enabled: true,
        woocommerce_enabled: true,
        allow_photo_upload: true,
        max_upload_size: 5,
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');

    const apiUrl = window.vtaConfig?.apiUrl;
    const nonce = window.vtaConfig?.nonce;

    useEffect(() => {
        async function fetchSettings() {
            try {
                const response = await fetch(`${apiUrl}settings`, {
                    headers: {
                        'X-WP-Nonce': nonce,
                    },
                });

                if (!response.ok) {
                    throw new Error('Unable to load settings.');
                }

                const data = await response.json();
                setSettings(data);
            } catch (error) {
                setMessage(error.message);
            } finally {
                setLoading(false);
            }
        }

        if (apiUrl && nonce) {
            fetchSettings();
        } else {
            setMessage('WordPress API configuration is missing.');
            setLoading(false);
        }
    }, [apiUrl, nonce]);

    const handleChange = (event) => {
        const { name, value, type, checked } = event.target;

        setSettings((previous) => ({
            ...previous,
            [name]: type === 'checkbox' ? checked : Number(value),
        }));
    };

    const handleSave = async () => {
        setSaving(true);
        setMessage('');

        try {
            const response = await fetch(`${apiUrl}settings`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-WP-Nonce': nonce,
                },
                body: JSON.stringify(settings),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Unable to save settings.');
            }

            setSettings(data.settings);
            setMessage('Settings saved successfully!');
        } catch (error) {
            setMessage(error.message);
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <p>Loading settings...</p>;
    }

    return (
        <div className="vta-settings">
            <h2>General Settings</h2>
            <p>Manage your Virtual Try-On plugin preferences.</p>

            <div className="vta-settings-card">
                <label>
                    <input
                        type="checkbox"
                        name="enabled"
                        checked={settings.enabled}
                        onChange={handleChange}
                    />
                    Enable Virtual Try-On
                </label>

                <label>
                    <input
                        type="checkbox"
                        name="woocommerce_enabled"
                        checked={settings.woocommerce_enabled}
                        onChange={handleChange}
                    />
                    Enable WooCommerce Integration
                </label>

                <label>
                    <input
                        type="checkbox"
                        name="allow_photo_upload"
                        checked={settings.allow_photo_upload}
                        onChange={handleChange}
                    />
                    Allow Customer Photo Upload
                </label>

                <label>
                    Maximum Upload Size
                    <select
                        name="max_upload_size"
                        value={settings.max_upload_size}
                        onChange={handleChange}
                    >
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((size) => (
                            <option key={size} value={size}>
                                {size} MB
                            </option>
                        ))}
                    </select>
                </label>

                <button onClick={handleSave} disabled={saving}>
                    {saving ? 'Saving...' : 'Save Settings'}
                </button>

                {message && <p>{message}</p>}
            </div>
        </div>
    );
}

export default GeneralSettings;
