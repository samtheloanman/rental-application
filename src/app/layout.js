import "./globals.css";

export const metadata = {
  title: "RentalFlow — Smart Rental Applications",
  description: "Send shareable application links to prospective tenants. Collect, review, and export professional rental applications with ease.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <div className="app-container">
          <nav className="navbar">
            <div className="navbar__inner">
              <a href="/" className="navbar__logo">
                <div className="navbar__logo-icon">🏠</div>
                RentalFlow
              </a>
              <div className="navbar__actions">
                <a href="/dashboard" className="btn btn--ghost">Dashboard</a>
              </div>
            </div>
          </nav>
          {children}
        </div>
      </body>
    </html>
  );
}
