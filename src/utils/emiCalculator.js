export const LIMITS = {
  MIN_LOAN_AMOUNT: 1,
  MAX_LOAN_AMOUNT: 1_000_000_000_000, // ₹1,00,000 Crore
  MIN_INTEREST_RATE: 0,
  MAX_INTEREST_RATE: 100,
  MIN_TENURE_MONTHS: 1,
  MAX_TENURE_MONTHS: 1200, // 100 years
};

/**
 * Converts a loan tenure value into total monthly installments.
 *
 * @param {number} tenure - Numeric tenure entered by user.
 * @param {'years' | 'months'} unit - Selected tenure unit.
 * @returns {number} Equivalent tenure in months.
 */
export function convertTenureToMonths(tenure, unit) {
  if (!Number.isFinite(tenure)) {
    return NaN;
  }
  return unit === 'years' ? tenure * 12 : tenure;
}

/**
 * Validates raw string inputs for Loan Amount, Annual Interest Rate, and Tenure.
 *
 * @param {object} inputs
 * @param {string} inputs.loanAmount - Principal amount input string.
 * @param {string} inputs.interestRate - Annual interest rate (%) input string.
 * @param {string} inputs.tenure - Tenure input string.
 * @param {'years' | 'months'} inputs.tenureUnit - Selected tenure unit.
 * @returns {{
 *   isValid: boolean,
 *   errors: { loanAmount?: string, interestRate?: string, tenure?: string },
 *   parsed: { principal: number, annualRate: number, totalMonths: number } | null
 * }}
 */
export function validateLoanInputs({ loanAmount, interestRate, tenure, tenureUnit }) {
  const errors = {};

  const trimmedAmount = String(loanAmount ?? '').trim().replace(/,/g, '');
  const trimmedRate = String(interestRate ?? '').trim();
  const trimmedTenure = String(tenure ?? '').trim();

  const parsedAmount = trimmedAmount === '' ? NaN : Number(trimmedAmount);
  const parsedRate = trimmedRate === '' ? NaN : Number(trimmedRate);
  const parsedTenure = trimmedTenure === '' ? NaN : Number(trimmedTenure);

  if (trimmedAmount === '') {
    errors.loanAmount = 'Please enter a loan amount.';
  } else if (!Number.isFinite(parsedAmount)) {
    errors.loanAmount = 'Loan amount must be a valid number.';
  } else if (parsedAmount <= 0) {
    errors.loanAmount = 'Loan amount must be greater than ₹0.';
  } else if (parsedAmount < LIMITS.MIN_LOAN_AMOUNT) {
    // Sub-rupee amounts round to ₹0 when formatted and are not meaningful loan principals
    errors.loanAmount = `Loan amount must be at least ₹${LIMITS.MIN_LOAN_AMOUNT}.`;
  } else if (parsedAmount > LIMITS.MAX_LOAN_AMOUNT) {
    errors.loanAmount = 'Loan amount cannot exceed ₹1,00,000 Crore.';
  }

  if (trimmedRate === '') {
    errors.interestRate = 'Please enter an annual interest rate.';
  } else if (!Number.isFinite(parsedRate)) {
    errors.interestRate = 'Interest rate must be a valid number.';
  } else if (parsedRate < LIMITS.MIN_INTEREST_RATE) {
    errors.interestRate = 'Interest rate cannot be negative.';
  } else if (parsedRate > LIMITS.MAX_INTEREST_RATE) {
    errors.interestRate = `Interest rate cannot exceed ${LIMITS.MAX_INTEREST_RATE}%.`;
  }

  let totalMonths = NaN;
  if (trimmedTenure === '') {
    errors.tenure = 'Please enter a loan tenure.';
  } else if (!Number.isFinite(parsedTenure)) {
    errors.tenure = 'Loan tenure must be a valid number.';
  } else if (parsedTenure <= 0) {
    errors.tenure = 'Loan tenure must be greater than zero.';
  } else {
    const rawMonths = convertTenureToMonths(parsedTenure, tenureUnit);
    if (tenureUnit === 'months' && !Number.isInteger(parsedTenure)) {
      errors.tenure = 'Tenure in months must be a whole number.';
    } else if (
      tenureUnit === 'years' &&
      Math.abs(rawMonths - Math.round(rawMonths)) > 1e-6
    ) {
      errors.tenure = 'Tenure in years must correspond to whole months (e.g., 5 or 1.5).';
    } else {
      totalMonths = Math.round(rawMonths);
      if (totalMonths < LIMITS.MIN_TENURE_MONTHS) {
        errors.tenure = 'Loan tenure must be at least 1 month.';
      } else if (totalMonths > LIMITS.MAX_TENURE_MONTHS) {
        errors.tenure =
          tenureUnit === 'years'
            ? 'Loan tenure cannot exceed 100 years.'
            : 'Loan tenure cannot exceed 1,200 months.';
      }
    }
  }

  const isValid = Object.keys(errors).length === 0;

  return {
    isValid,
    errors,
    parsed: isValid
      ? {
          principal: parsedAmount,
          annualRate: parsedRate,
          totalMonths,
        }
      : null,
  };
}

/**
 * Calculates reducing-balance EMI, total interest payable, and total payment.
 * Handles 0% interest separately to avoid division by zero and guards against overflow.
 *
 * @param {number} principal - Principal loan amount (P > 0).
 * @param {number} annualRate - Annual interest rate percentage (R_annual >= 0).
 * @param {number} totalMonths - Total monthly installments (N > 0).
 * @returns {{
 *   monthlyEmi: number,
 *   totalInterest: number,
 *   totalPayment: number,
 *   principal: number,
 *   totalMonths: number,
 *   principalPercentage: number,
 *   interestPercentage: number
 * } | null}
 */
export function calculateEMI(principal, annualRate, totalMonths) {
  if (
    !Number.isFinite(principal) ||
    !Number.isFinite(annualRate) ||
    !Number.isFinite(totalMonths) ||
    principal <= 0 ||
    annualRate < 0 ||
    totalMonths <= 0
  ) {
    return null;
  }

  let monthlyEmi;
  let totalPayment;
  let totalInterest;

  if (annualRate === 0) {
    // Interest-free loan: split principal evenly across installments to avoid 0/0
    monthlyEmi = principal / totalMonths;
    totalPayment = principal;
    totalInterest = 0;
  } else {
    // Convert annual percentage rate to monthly decimal rate
    const monthlyRate = annualRate / 12 / 100;
    // Compute (1 + R)^N - 1 via expm1/log1p to preserve precision on tiny rates
    const growthDelta = Math.expm1(totalMonths * Math.log1p(monthlyRate));

    if (growthDelta === 0) {
      // Rate is small enough to underflow compound growth; treat as interest-free
      monthlyEmi = principal / totalMonths;
      totalPayment = principal;
      totalInterest = 0;
    } else if (!Number.isFinite(growthDelta)) {
      // As (1 + R)^N -> Infinity, EMI converges to P * R
      monthlyEmi = principal * monthlyRate;
      totalPayment = monthlyEmi * totalMonths;
      totalInterest = Math.max(0, totalPayment - principal);
    } else {
      monthlyEmi =
        (principal * monthlyRate * (1 + growthDelta)) / growthDelta;
      totalPayment = monthlyEmi * totalMonths;
      totalInterest = Math.max(0, totalPayment - principal);
    }
  }

  if (
    !Number.isFinite(monthlyEmi) ||
    !Number.isFinite(totalPayment) ||
    !Number.isFinite(totalInterest)
  ) {
    return null;
  }

  const principalPercentage =
    totalPayment > 0 ? (principal / totalPayment) * 100 : 100;
  const interestPercentage =
    totalPayment > 0 ? (totalInterest / totalPayment) * 100 : 0;

  return {
    monthlyEmi,
    totalInterest,
    totalPayment,
    principal,
    totalMonths,
    principalPercentage,
    interestPercentage,
  };
}
