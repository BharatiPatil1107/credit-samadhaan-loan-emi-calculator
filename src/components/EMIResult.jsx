import { AlertTriangle, IndianRupee, TrendingUp, Wallet } from 'lucide-react';
import { formatCurrency } from '../utils/formatCurrency';

/**
 * Displays the Monthly EMI hero metric and summary cards for Principal,
 * Total Interest Payable, and Total Payment Amount.
 */
function EMIResult({ result, isValid }) {
  if (!isValid || !result) {
    return (
      <section className="card result-card result-invalid" aria-live="polite">
        <div className="invalid-state">
          <div className="invalid-icon" aria-hidden="true">
            <AlertTriangle size={26} strokeWidth={2} />
          </div>
          <h2 className="invalid-title">Waiting for Valid Inputs</h2>
          <p className="invalid-description">
            Please fix the highlighted input fields on the left to calculate your
            monthly EMI, total interest payable, and repayment breakdown.
          </p>
        </div>
      </section>
    );
  }

  const {
    monthlyEmi,
    principal,
    totalInterest,
    totalPayment,
    totalMonths,
  } = result;

  return (
    <section className="card result-card" aria-labelledby="emi-result-heading">
      <div className="emi-hero">
        <div className="emi-hero-top">
          <span id="emi-result-heading" className="emi-hero-label">
            Monthly EMI
          </span>
          <span className="emi-tenure-badge">
            {totalMonths} {totalMonths === 1 ? 'Month' : 'Months'}
          </span>
        </div>

        <div className="emi-hero-amount" data-testid="monthly-emi">
          {formatCurrency(monthlyEmi)}
        </div>

        <p className="emi-hero-caption">
          Estimated monthly installment payable over your loan tenure
        </p>
      </div>

      <div className="metrics-grid">
        <div className="metric-card metric-card-blue">
          <div className="metric-icon-wrap metric-icon-blue" aria-hidden="true">
            <IndianRupee size={18} strokeWidth={2.2} />
          </div>
          <div className="metric-content">
            <span className="metric-label">Principal Loan Amount</span>
            <strong className="metric-value" data-testid="principal-amount">
              {formatCurrency(principal)}
            </strong>
          </div>
        </div>

        <div className="metric-card metric-card-green">
          <div className="metric-icon-wrap metric-icon-green" aria-hidden="true">
            <TrendingUp size={18} strokeWidth={2.2} />
          </div>
          <div className="metric-content">
            <span className="metric-label">Total Interest Payable</span>
            <strong className="metric-value" data-testid="total-interest">
              {formatCurrency(totalInterest)}
            </strong>
          </div>
        </div>

        <div className="metric-card metric-card-slate metric-card-full">
          <div className="metric-icon-wrap metric-icon-slate" aria-hidden="true">
            <Wallet size={18} strokeWidth={2.2} />
          </div>
          <div className="metric-content">
            <span className="metric-label">Total Payment Amount (Principal + Interest)</span>
            <strong className="metric-value" data-testid="total-payment">
              {formatCurrency(totalPayment)}
            </strong>
          </div>
        </div>
      </div>
    </section>
  );
}

export default EMIResult;
