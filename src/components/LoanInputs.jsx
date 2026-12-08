import { AlertCircle, Calendar, Percent, RotateCcw } from 'lucide-react';
import { formatCurrency } from '../utils/formatCurrency';

const AMOUNT_SLIDER_MIN = 10000;
const AMOUNT_SLIDER_MAX = 10000000; // ₹1 Crore slider range; larger values can be typed directly
const RATE_SLIDER_MIN = 0;
const RATE_SLIDER_MAX = 30;
const TENURE_YEARS_MAX = 30;
const TENURE_MONTHS_MAX = 360;

/**
 * Input form component for Loan Amount, Annual Interest Rate, and Loan Tenure.
 */
function LoanInputs({
  loanAmount,
  interestRate,
  tenure,
  tenureUnit,
  errors,
  onLoanAmountChange,
  onInterestRateChange,
  onTenureChange,
  onTenureUnitChange,
  onReset,
}) {
  const numericAmount = Number(String(loanAmount).replace(/,/g, ''));
  const numericRate = Number(interestRate);
  const numericTenure = Number(tenure);

  const isAmountValid =
    loanAmount.trim() !== '' &&
    Number.isFinite(numericAmount) &&
    numericAmount > 0 &&
    !errors.loanAmount;

  const amountSliderValue = Number.isFinite(numericAmount)
    ? Math.min(Math.max(numericAmount, AMOUNT_SLIDER_MIN), AMOUNT_SLIDER_MAX)
    : AMOUNT_SLIDER_MIN;

  const rateSliderValue = Number.isFinite(numericRate)
    ? Math.min(Math.max(numericRate, RATE_SLIDER_MIN), RATE_SLIDER_MAX)
    : RATE_SLIDER_MIN;

  const tenureSliderMax =
    tenureUnit === 'years' ? TENURE_YEARS_MAX : TENURE_MONTHS_MAX;
  const tenureSliderValue = Number.isFinite(numericTenure)
    ? Math.min(Math.max(numericTenure, 1), tenureSliderMax)
    : 1;

  const totalMonthsPreview =
    !errors.tenure && Number.isFinite(numericTenure) && numericTenure > 0
      ? Math.round(tenureUnit === 'years' ? numericTenure * 12 : numericTenure)
      : null;

  return (
    <section className="card inputs-card" aria-labelledby="loan-inputs-heading">
      <div className="card-header">
        <div>
          <h2 id="loan-inputs-heading" className="card-title">
            Loan Parameters
          </h2>
          <p className="card-description">
            Enter your loan details to compute monthly installments
          </p>
        </div>

        <button
          type="button"
          className="reset-btn"
          onClick={onReset}
          aria-label="Reset all loan inputs to default values"
        >
          <RotateCcw size={15} strokeWidth={2.2} aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      <div className="inputs-stack">
        {/* Loan Amount */}
        <div className={`input-group ${errors.loanAmount ? 'has-error' : ''}`}>
          <div className="input-label-row">
            <label htmlFor="loan-amount-input" className="input-label">
              Loan Amount
            </label>
            <span className="formatted-pill" aria-live="polite">
              {isAmountValid ? formatCurrency(numericAmount) : '₹—'}
            </span>
          </div>

          <div className="input-field-wrap">
            <span className="input-prefix" aria-hidden="true">
              ₹
            </span>
            <input
              id="loan-amount-input"
              type="text"
              inputMode="decimal"
              className="text-input has-prefix"
              value={loanAmount}
              onChange={(e) => onLoanAmountChange(e.target.value)}
              placeholder="e.g. 1000000"
              aria-invalid={Boolean(errors.loanAmount)}
              aria-describedby={
                errors.loanAmount ? 'loan-amount-error' : 'loan-amount-hint'
              }
            />
          </div>

          <input
            type="range"
            className="range-slider"
            min={AMOUNT_SLIDER_MIN}
            max={AMOUNT_SLIDER_MAX}
            step={10000}
            value={amountSliderValue}
            onChange={(e) => onLoanAmountChange(e.target.value)}
            aria-label="Loan Amount Slider"
          />

          <div className="slider-scale">
            <span>₹10,000</span>
            <span>₹1,00,00,000</span>
          </div>

          {errors.loanAmount ? (
            <p id="loan-amount-error" className="error-message" role="alert">
              <AlertCircle size={14} aria-hidden="true" />
              <span>{errors.loanAmount}</span>
            </p>
          ) : (
            <p id="loan-amount-hint" className="helper-text">
              Principal amount borrowed from the lender
            </p>
          )}
        </div>

        {/* Annual Interest Rate */}
        <div className={`input-group ${errors.interestRate ? 'has-error' : ''}`}>
          <div className="input-label-row">
            <label htmlFor="interest-rate-input" className="input-label">
              Annual Interest Rate
            </label>
            <span className="formatted-pill formatted-pill-green">
              {!errors.interestRate && interestRate.trim() !== ''
                ? `${numericRate}% p.a.`
                : '— %'}
            </span>
          </div>

          <div className="input-field-wrap">
            <input
              id="interest-rate-input"
              type="text"
              inputMode="decimal"
              className="text-input has-suffix"
              value={interestRate}
              onChange={(e) => onInterestRateChange(e.target.value)}
              placeholder="e.g. 8.5"
              aria-invalid={Boolean(errors.interestRate)}
              aria-describedby={
                errors.interestRate ? 'interest-rate-error' : 'interest-rate-hint'
              }
            />
            <span className="input-suffix" aria-hidden="true">
              <Percent size={15} strokeWidth={2.2} />
            </span>
          </div>

          <input
            type="range"
            className="range-slider range-slider-green"
            min={RATE_SLIDER_MIN}
            max={RATE_SLIDER_MAX}
            step={0.1}
            value={rateSliderValue}
            onChange={(e) => onInterestRateChange(e.target.value)}
            aria-label="Annual Interest Rate Slider"
          />

          <div className="slider-scale">
            <span>0%</span>
            <span>30%</span>
          </div>

          {errors.interestRate ? (
            <p id="interest-rate-error" className="error-message" role="alert">
              <AlertCircle size={14} aria-hidden="true" />
              <span>{errors.interestRate}</span>
            </p>
          ) : (
            <p id="interest-rate-hint" className="helper-text">
              {numericRate === 0 && interestRate.trim() !== ''
                ? '0% interest-free calculation active'
                : 'Supports decimal rates (e.g. 8.5%)'}
            </p>
          )}
        </div>

        {/* Loan Tenure */}
        <div className={`input-group ${errors.tenure ? 'has-error' : ''}`}>
          <div className="input-label-row">
            <label htmlFor="loan-tenure-input" className="input-label">
              Loan Tenure
            </label>

            <div className="unit-toggle" role="group" aria-label="Tenure unit">
              <button
                type="button"
                className={`unit-btn ${tenureUnit === 'years' ? 'active' : ''}`}
                onClick={() => onTenureUnitChange('years')}
                aria-pressed={tenureUnit === 'years'}
              >
                Years
              </button>
              <button
                type="button"
                className={`unit-btn ${tenureUnit === 'months' ? 'active' : ''}`}
                onClick={() => onTenureUnitChange('months')}
                aria-pressed={tenureUnit === 'months'}
              >
                Months
              </button>
            </div>
          </div>

          <div className="input-field-wrap">
            <span className="input-prefix" aria-hidden="true">
              <Calendar size={16} strokeWidth={2.1} />
            </span>
            <input
              id="loan-tenure-input"
              type="text"
              inputMode="decimal"
              className="text-input has-prefix has-unit-tag"
              value={tenure}
              onChange={(e) => onTenureChange(e.target.value)}
              placeholder={tenureUnit === 'years' ? 'e.g. 20' : 'e.g. 12'}
              aria-invalid={Boolean(errors.tenure)}
              aria-describedby={errors.tenure ? 'tenure-error' : 'tenure-hint'}
            />
            <span className="input-unit-tag" aria-hidden="true">
              {tenureUnit === 'years' ? 'Yrs' : 'Mos'}
            </span>
          </div>

          <input
            type="range"
            className="range-slider"
            min={1}
            max={tenureSliderMax}
            step={1}
            value={tenureSliderValue}
            onChange={(e) => onTenureChange(e.target.value)}
            aria-label="Loan Tenure Slider"
          />

          <div className="slider-scale">
            <span>{tenureUnit === 'years' ? '1 Yr' : '1 Mo'}</span>
            <span>{tenureUnit === 'years' ? '30 Yrs' : '360 Mos'}</span>
          </div>

          {errors.tenure ? (
            <p id="tenure-error" className="error-message" role="alert">
              <AlertCircle size={14} aria-hidden="true" />
              <span>{errors.tenure}</span>
            </p>
          ) : (
            <p id="tenure-hint" className="helper-text">
              {totalMonthsPreview !== null
                ? `Total repayment period: ${totalMonthsPreview} monthly ${
                    totalMonthsPreview === 1 ? 'installment' : 'installments'
                  }`
                : 'Choose years or months for repayment duration'}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

export default LoanInputs;
