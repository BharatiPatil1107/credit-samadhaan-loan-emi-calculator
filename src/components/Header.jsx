import { Calculator, ShieldCheck } from 'lucide-react';

/**
 * Top header banner for the Loan EMI Calculator dashboard.
 */
function Header() {
  return (
    <header className="app-header">
      <div className="header-inner">
        <div className="header-brand">
          <div className="brand-icon" aria-hidden="true">
            <Calculator size={24} strokeWidth={2.2} />
          </div>
          <div>
            <h1 className="header-title">Loan EMI Calculator</h1>
            <p className="header-subtitle">
              Plan your monthly repayments with transparent principal and interest
              insights
            </p>
          </div>
        </div>

        <div className="header-badge" aria-label="Reducing Balance Formula">
          <ShieldCheck size={16} strokeWidth={2.2} aria-hidden="true" />
          <span>Reducing Balance EMI</span>
        </div>
      </div>
    </header>
  );
}

export default Header;
