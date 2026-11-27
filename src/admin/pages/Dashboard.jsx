import StatCard from '../components/StatCard';

function Dashboard() {

    return (
        <div className="vta-dashboard">

            <div className="vta-welcome">
                <div>
                    <h2>Welcome to Virtual Try-On AI 👋</h2>
                    <p>
                        Get started by configuring your AI provider
                        and connecting your WooCommerce store.
                    </p>
                </div>
            </div>

            <div className="vta-stats-grid">

                <StatCard
                    title="Total Try-ons"
                    value="0"
                    description="Generated previews"
                    icon="◈"
                />

                <StatCard
                    title="Active Sessions"
                    value="0"
                    description="Current activity"
                    icon="◎"
                />

                <StatCard
                    title="AI Provider"
                    value="Not Set"
                    description="Configure your provider"
                    icon="✧"
                />

            </div>

            <div className="vta-setup-card">

                <h2>Getting Started</h2>

                <p>Complete these steps to launch virtual try-on.</p>

                <div className="vta-setup-item">
                    <span className="vta-check">✓</span>
                    <div>
                        <strong>Install the plugin</strong>
                        <p>Your plugin is successfully installed.</p>
                    </div>
                    <span className="vta-complete">Completed</span>
                </div>

                <div className="vta-setup-item">
                    <span className="vta-pending">2</span>
                    <div>
                        <strong>Configure AI provider</strong>
                        <p>Connect an AI service to generate try-on images.</p>
                    </div>
                    <span className="vta-incomplete">Pending</span>
                </div>

                <div className="vta-setup-item">
                    <span className="vta-pending">3</span>
                    <div>
                        <strong>Connect WooCommerce</strong>
                        <p>Enable virtual try-on on your product pages.</p>
                    </div>
                    <span className="vta-incomplete">Pending</span>
                </div>

            </div>

        </div>
    );
}

export default Dashboard;