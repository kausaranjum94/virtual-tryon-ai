function StatCard({ title, value, description, icon }) {

    return (
        <div className="vta-stat-card">

            <div className="vta-stat-top">
                <span>{title}</span>
                <span className="vta-stat-icon">{icon}</span>
            </div>

            <h2>{value}</h2>

            <p>{description}</p>

        </div>
    );
}

export default StatCard;