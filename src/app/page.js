'use client';

import { useState } from 'react';

export default function HomePage() {
  return (
    <main>
      <div className="page-wrapper">
        <div className="hero">
          <div className="hero__badge">
            ✨ Streamlined Tenant Screening
          </div>
          <h1 className="hero__title">
            Rental Applications,{' '}
            <span className="hero__title-gradient">Simplified</span>
          </h1>
          <p className="hero__subtitle">
            Generate shareable application links, collect tenant information securely,
            and export professional PDF applications — all in one place.
          </p>
          <div className="hero__actions">
            <a href="/dashboard" className="btn btn--primary btn--lg">
              🚀 Open Dashboard
            </a>
            <a href="#features" className="btn btn--secondary btn--lg">
              Learn More →
            </a>
          </div>

          <div className="hero__features" id="features">
            <div className="feature-card">
              <div className="feature-card__icon feature-card__icon--teal">🔗</div>
              <h3 className="feature-card__title">Shareable Links</h3>
              <p className="feature-card__text">
                Generate unique application links for each property. Send to tenants via email, text, or any messaging platform.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-card__icon feature-card__icon--indigo">📋</div>
              <h3 className="feature-card__title">Smart Forms</h3>
              <p className="feature-card__text">
                Multi-step application form covering personal info, rental history, employment, references, and more.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-card__icon feature-card__icon--amber">📄</div>
              <h3 className="feature-card__title">PDF Export</h3>
              <p className="feature-card__text">
                Export completed applications as professional PDF documents matching the standard California rental application format.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
