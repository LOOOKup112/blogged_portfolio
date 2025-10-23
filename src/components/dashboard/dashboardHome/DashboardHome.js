// src/Dashboard.js
import React from "react";
import { Link } from "react-router-dom";
import "./DashboardHome.css";

const Dashboard = () => (
  <div className="dashboard-container">
    <header className="dashboard-header">
      <h1>Welcome to Your Dashboard</h1>
      <p>
        Manage your posts and update your public profile information.
        <br />
        Click a card below to get started!
      </p>
    </header>
    <section className="dashboard-cards two-cards">
      <Link to="/dashboard/post" className="dashboard-card-link">
        <div className="dashboard-card">
          <h2>Manage Posts</h2>
          <p>
            View, create, update, or delete your blog posts and articles from one simple interface.
          </p>
          <button className="dashboard-card-btn">Go to Posts</button>
        </div>
      </Link>
      <Link to="/dashboard/system-setting" className="dashboard-card-link">
        <div className="dashboard-card">
          <h2>System Setting</h2>
          <p>
            Edit your public portfolio setting – name, bio, contact details, and more for the world to see.
          </p>
          <button className="dashboard-card-btn">Go to Setting</button>
        </div>
      </Link>
    </section>
  </div>
);

export default Dashboard;
