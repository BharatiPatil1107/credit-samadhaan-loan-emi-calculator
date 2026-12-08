import { useState } from 'react';
import { PieChart } from 'lucide-react';
import { formatCurrency } from '../utils/formatCurrency';

const RADIUS = 68;
const STROKE_WIDTH = 22;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/**
 * Interactive SVG Donut Chart displaying Principal vs Total Interest breakdown.
 */
function LoanBreakdown({ result, isValid }) {
  const [hoveredSegment, setHoveredSegment] = useState(null);

  if (!isValid || !result) {
    return null;
  }

  const {
    principal,
    totalInterest,
    totalPayment,
    principalPercentage,
    interestPercentage,
  } = result;

  // Convert percentages to SVG arc lengths; offset the interest arc by -principalArc
  const principalArc = (principalPercentage / 100) * CIRCUMFERENCE;
  const interestArc = (interestPercentage / 100) * CIRCUMFERENCE;

  const centerTitle =
    hoveredSegment === 'principal'
      ? 'Principal'
      : hoveredSegment === 'interest'
      ? 'Interest'
      : 'Total Payable';

  const centerValue =
    hoveredSegment === 'principal'
      ? `${principalPercentage.toFixed(1)}%`
      : hoveredSegment === 'interest'
      ? `${interestPercentage.toFixed(1)}%`
      : formatCurrency(totalPayment);

  return (
    <section
      className="card breakdown-card"
      aria-labelledby="loan-breakdown-heading"
    >
      <div className="breakdown-header">
        <div className="breakdown-title-wrap">
          <PieChart size={18} strokeWidth={2.2} className="breakdown-icon" aria-hidden="true" />
          <h2 id="loan-breakdown-heading" className="card-title">
            Principal vs Interest Breakdown
          </h2>
        </div>
      </div>

      <div className="breakdown-body">
        <div className="donut-container">
          <svg
            viewBox="0 0 180 180"
            className="donut-svg"
            role="img"
            aria-label={`Donut chart showing ${principalPercentage.toFixed(
              1
            )}% principal and ${interestPercentage.toFixed(1)}% interest`}
          >
            {/* Base track */}
            <circle
              cx="90"
              cy="90"
              r={RADIUS}
              fill="none"
              stroke="#e2e8f0"
              strokeWidth={STROKE_WIDTH}
            />

            {/* Principal segment (Blue) */}
            {principalPercentage > 0 && (
              <circle
                cx="90"
                cy="90"
                r={RADIUS}
                fill="none"
                stroke="#2563eb"
                strokeWidth={
                  hoveredSegment === 'principal' ? STROKE_WIDTH + 3 : STROKE_WIDTH
                }
                strokeDasharray={`${principalArc} ${CIRCUMFERENCE}`}
                strokeDashoffset={0}
                transform="rotate(-90 90 90)"
                className="donut-segment"
                onMouseEnter={() => setHoveredSegment('principal')}
                onMouseLeave={() => setHoveredSegment(null)}
              />
            )}

            {/* Interest segment (Green) */}
            {interestPercentage > 0 && (
              <circle
                cx="90"
                cy="90"
                r={RADIUS}
                fill="none"
                stroke="#10b981"
                strokeWidth={
                  hoveredSegment === 'interest' ? STROKE_WIDTH + 3 : STROKE_WIDTH
                }
                strokeDasharray={`${interestArc} ${CIRCUMFERENCE}`}
                strokeDashoffset={-principalArc}
                transform="rotate(-90 90 90)"
                className="donut-segment"
                onMouseEnter={() => setHoveredSegment('interest')}
                onMouseLeave={() => setHoveredSegment(null)}
              />
            )}
          </svg>

          <div className="donut-center">
            <span className="donut-center-label">{centerTitle}</span>
            <strong className="donut-center-value">{centerValue}</strong>
          </div>
        </div>

        <div className="legend-list">
          <div
            className={`legend-item ${
              hoveredSegment === 'principal' ? 'is-highlighted' : ''
            }`}
            onMouseEnter={() => setHoveredSegment('principal')}
            onMouseLeave={() => setHoveredSegment(null)}
          >
            <div className="legend-item-left">
              <span className="legend-dot legend-dot-blue" aria-hidden="true" />
              <div>
                <div className="legend-label">Principal Amount</div>
                <div className="legend-sub">
                  {principalPercentage.toFixed(1)}% of total
                </div>
              </div>
            </div>
            <strong className="legend-amount">{formatCurrency(principal)}</strong>
          </div>

          <div
            className={`legend-item ${
              hoveredSegment === 'interest' ? 'is-highlighted' : ''
            }`}
            onMouseEnter={() => setHoveredSegment('interest')}
            onMouseLeave={() => setHoveredSegment(null)}
          >
            <div className="legend-item-left">
              <span className="legend-dot legend-dot-green" aria-hidden="true" />
              <div>
                <div className="legend-label">Total Interest</div>
                <div className="legend-sub">
                  {interestPercentage.toFixed(1)}% of total
                </div>
              </div>
            </div>
            <strong className="legend-amount">
              {formatCurrency(totalInterest)}
            </strong>
          </div>
        </div>
      </div>
    </section>
  );
}

export default LoanBreakdown;
