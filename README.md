# Loan EMI Calculator

A responsive web application built with **React 19** and **Vite** for the Credit Samadhaan technical assessment.

---

## 1. Project Overview

The Loan EMI Calculator helps borrowers calculate their **Monthly EMI**, **Total Interest Payable**, and **Total Payment Amount** using the reducing-balance method. It formats all amounts in Indian Rupees (`₹`) and updates results in real time as loan parameters change.

---

## 2. Features and Application Flow

1. **Loan Parameters (`LoanInputs.jsx`)**
   - Loads with default values: `₹10,00,000` loan amount, `8.5%` annual interest rate, and `20 years` tenure.
   - Provides both text inputs and synchronized range sliders for all three parameters:
     - **Loan Amount**: Text input supports comma-formatted values (e.g., `10,00,000`); slider spans `₹10,000` to `₹1,00,00,000` (higher valid amounts up to `₹1,00,000 Crore` can be typed directly).
     - **Annual Interest Rate**: Supports decimal values; slider spans `0%` to `30%` (higher valid rates up to `100%` can be typed directly).
     - **Loan Tenure**: Supports **Years** and **Months** via a segmented toggle; slider spans `1–30` years or `1–360` months (larger valid values up to `100 years` / `1,200 months` can be typed directly).
   - **Unit Switching Behavior**: Switching from `Years` to `Months` converts positive numeric tenure to rounded months (when `>= 1`). Switching from `Months` to `Years` converts only exact whole-year or half-year multiples (such as `240` → `20` or `18` → `1.5`); other month counts keep the entered numeric value under the `Years` unit to avoid repeating decimals.
   - **Reset**: Clicking **Reset** restores all four fields (`loanAmount`, `interestRate`, `tenure`, and `tenureUnit`) to their initial defaults.

2. **Validation & Calculation (`App.jsx` + `emiCalculator.js`)**
   - `App.jsx` holds all input state and derives `validation` and `emiResult` via `useMemo` on every input change.
   - `calculateEMI` runs only when `validation.isValid` is `true`.

3. **Results & Breakdown (`EMIResult.jsx` & `LoanBreakdown.jsx`)**
   - When inputs are valid, `EMIResult` renders the **Monthly EMI** hero card (with a total-months badge) alongside cards for **Principal Loan Amount**, **Total Interest Payable**, and **Total Payment Amount (Principal + Interest)**.
   - When any input is invalid, `EMIResult` shows a *"Waiting for Valid Inputs"* state and `LoanBreakdown` returns `null` so stale calculations are never displayed.
   - `LoanBreakdown` renders an interactive SVG donut chart and legend comparing Principal vs. Total Interest. Hovering a segment or legend card highlights it and displays its percentage in the center of the chart.

---

## 3. EMI Calculation Logic

The calculator uses the standard reducing-balance EMI formula inside [`src/utils/emiCalculator.js`](src/utils/emiCalculator.js):

$$\text{EMI} = \frac{P \times R \times (1 + R)^N}{(1 + R)^N - 1}$$

Where:
- **$P$**: Principal loan amount (`₹`).
- **$R$**: Monthly interest rate (`annualRate / 12 / 100`).
- **$N$**: Total number of monthly installments (`years × 12` when unit is `years`, or `months` directly).

### Special Cases & Numerical Handling
- **Zero-interest loans (`annualRate === 0`)**: Avoids $0/0$ division by computing:
  $$\text{EMI} = \frac{P}{N}, \quad \text{Total Payment} = P, \quad \text{Total Interest} = 0$$
- **Small decimal rates**: Computes $(1 + R)^N - 1$ using `Math.expm1(N * Math.log1p(R))` to retain precision for very small positive rates. If `growthDelta === 0` due to underflow, it falls back to the zero-interest formula.
- **Overflow guard**: If compound growth exceeds finite floating-point limits (`!Number.isFinite(growthDelta)`), EMI converges to $P \times R$.
- **Total payment & interest**: Calculated as `totalPayment = monthlyEmi * totalMonths` and `totalInterest = Math.max(0, totalPayment - principal)`.
- **Invalid parameter guard**: `calculateEMI` returns `null` if any input is non-finite, `principal <= 0`, `annualRate < 0`, or `totalMonths <= 0`.

---

## 4. Input Validation

All validation rules are implemented in `validateLoanInputs` in [`src/utils/emiCalculator.js`](src/utils/emiCalculator.js). Raw strings are trimmed (and commas stripped from `loanAmount`) before validation:

- **Loan Amount (`₹`)**:
  - Required and must parse to a finite number.
  - Must be `> 0` and at least `₹1` (`LIMITS.MIN_LOAN_AMOUNT`, preventing sub-rupee principals that format as `₹0`).
  - Maximum allowed: `₹1,00,000 Crore` (`1,000,000,000,000`).
  - Supports comma-formatted entries (e.g., `10,00,000`).
- **Annual Interest Rate (`%`)**:
  - Required and must parse to a finite number.
  - Supports `0%` and decimal values (e.g., `8.5`).
  - Must be between `0%` and `100%` (`LIMITS.MIN_INTEREST_RATE` to `LIMITS.MAX_INTEREST_RATE`).
- **Loan Tenure**:
  - Required, must parse to a finite number, and must be `> 0`.
  - When unit is `months`, the value must be an integer (`1` to `1,200` months).
  - When unit is `years`, the value must convert to whole months within `1e-6` tolerance (e.g., `5` or `1.5`), up to `100` years (`1,200` months).
- **Invalid Input Handling**:
  - Field-specific error messages appear directly below the invalid input with `aria-invalid` and `role="alert"`.
  - Calculation is paused (`emiResult` becomes `null`) until all fields are valid.

---

## 5. Design Decisions

- **Raw string state in React**: Storing `loanAmount`, `interestRate`, and `tenure` as strings lets users clear fields, enter trailing decimal points while typing (such as `8.`), or paste comma-separated numbers without cursor jumps or coerced `0` values.
- **Separated utility modules**: Validation, EMI math, and currency formatting live in framework-free ES modules (`src/utils/`), making the business logic straightforward to inspect and test in Node without React.
- **Custom SVG donut chart**: [`src/components/LoanBreakdown.jsx`](src/components/LoanBreakdown.jsx) uses two `<circle>` elements with calculated `stroke-dasharray` and `stroke-dashoffset` values, avoiding an external charting dependency for a single visualization.
- **Indian Rupee formatting (`en-IN`)**: [`src/utils/formatCurrency.js`](src/utils/formatCurrency.js) uses `Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 2 })` for native lakh/crore grouping (`₹10,82,775.76`) and normalizes `-0` to `0`.
- **Responsive dashboard layout**: [`src/App.css`](src/App.css) uses a two-column CSS Grid on desktop (`minmax(340px, 1fr) minmax(380px, 1.15fr)`), collapses to a single column at `<= 960px`, and stacks metric cards and the donut legend vertically at `<= 640px`.

---

## 6. Project Structure

```text
loan-emi-calculator/
├── index.html                  # HTML entry point and page title
├── package.json                # Project metadata, dependencies, and Vite scripts
├── package-lock.json           # Locked dependency versions
├── README.md                   # Project documentation
├── vite.config.js              # Vite configuration with React plugin
└── src/
    ├── components/
    │   ├── Header.jsx          # Top header with title and reducing-balance badge
    │   ├── LoanInputs.jsx      # Amount, rate, tenure inputs, sliders, unit toggle, and reset
    │   ├── EMIResult.jsx       # Monthly EMI hero card, summary metrics, and invalid state
    │   └── LoanBreakdown.jsx   # Interactive SVG donut chart and Principal vs. Interest legend
    ├── utils/
    │   ├── emiCalculator.js    # Input limits, validation, tenure conversion, and EMI math
    │   └── formatCurrency.js   # INR (en-IN) currency formatter
    ├── App.jsx                 # Root state, memoized validation/EMI, unit toggle, and reset
    ├── App.css                 # Layout grid, theme tokens, component styles, and media queries
    ├── index.css               # Global box-sizing and font defaults
    └── main.jsx                # React root mount
```

---

## 7. Technology Stack

Based on [`package.json`](package.json) and the source files:

- **React 19** (`react` `^19.3.1`, `react-dom` `^19.3.1`) — UI rendering with `useState` and `useMemo`
- **Vite 6** (`vite` `^6.3.5`, `@vitejs/plugin-react` `^4.5.0`) — development server and production bundler
- **JavaScript (ES6+)** — application logic and `Intl.NumberFormat('en-IN')`
- **CSS3** — custom properties, Grid/Flexbox layout, and responsive breakpoints
- **Lucide React** (`lucide-react` `^1.89.0`) — UI icons

---

## 8. Running Locally

### Prerequisites
- **Node.js** (v18 or higher recommended)
- **npm**

### Setup & Commands

```bash
git clone https://github.com/BharatiPatil1107/credit-samadhaan-loan-emi-calculator.git
cd credit-samadhaan-loan-emi-calculator
npm install
npm run dev
```

Open the local URL shown in your terminal (default `http://localhost:5173`).

> **Windows PowerShell note**: If PowerShell blocks `npm.ps1` due to execution policy, run `npm.cmd run dev` (or `npm.cmd run build` / `npm.cmd run preview`).

### Build & Preview

```bash
npm run build
npm run preview
```

*(Scripts defined in [`package.json`](package.json): `dev`, `build`, and `preview`.)*

---

## 9. Sample Scenarios

| Scenario | Loan Amount | Interest Rate | Tenure | Monthly EMI | Total Interest | Total Payment |
| --- | --- | --- | --- | --- | --- | --- |
| **Scenario 1** | ₹10,00,000 | 8.5% | 20 years | ₹8,678.23 | ₹10,82,775.76 | ₹20,82,775.76 |
| **Scenario 2** | ₹5,00,000 | 10% | 5 years | ₹10,623.52 | ₹1,37,411.34 | ₹6,37,411.34 |
| **Scenario 3** | ₹1,00,000 | 0% | 12 months | ₹8,333.33 | ₹0 | ₹1,00,000 |
