# Credit Samadhaan — Loan EMI Calculator

A responsive **Loan EMI Calculator** built with **React 19** and **Vite**. It lets borrowers test different loan amounts, interest rates, and repayment tenures in real time—with Indian Rupee (`₹` / `en-IN`) formatting, zero-interest support, instant validation, and an interactive principal-vs-interest donut chart.

---

## How the Application Flows (End-to-End)

Everything is driven from a single source of truth inside [`src/App.jsx`](src/App.jsx) so inputs, error states, summary cards, and the breakdown chart always stay in sync without redundant state.

1. **User Input & Parameter Controls (`LoanInputs.jsx`)**
   - The app loads with sensible defaults: `₹10,00,000` principal, `8.5%` annual interest rate, and `20 years` tenure.
   - Each parameter supports **both** direct text entry (including comma-formatted amounts like `10,00,000`) and a synchronized range slider for quick exploration.
   - Users can switch tenure between **Years** and **Months** using the segmented toggle. When switching from Years to Months, whole or fractional years convert cleanly to rounded months; when switching back from Months to Years, clean year/half-year multiples (e.g., `240` → `20`, `18` → `1.5`) convert automatically while awkward fractions are left untouched so the user never sees noisy decimals.
   - A **Reset** button restores all four input fields to their initial defaults.

2. **Live Validation Layer (`validateLoanInputs` in `src/utils/emiCalculator.js`)**
   - On every change, `App.jsx` memoizes `validateLoanInputs({ loanAmount, interestRate, tenure, tenureUnit })`.
   - Raw input strings are trimmed (and commas stripped from the loan amount) before checking numeric validity and business bounds:
     - **Loan Amount**: Required, numeric, `>= ₹1`, and capped at `₹1,00,000 Crore` (`1,000,000,000,000`).
     - **Annual Interest Rate**: Required, numeric, `0%` to `100%` (decimal rates like `8.5` supported).
     - **Loan Tenure**: Required, numeric, `> 0`, and must resolve to whole monthly installments between `1` and `1,200` months (`100 years`).
   - If any field fails, `validation.isValid` becomes `false` and `validation.errors` carries field-specific messages.

3. **Reducing-Balance EMI Calculation (`calculateEMI` in `src/utils/emiCalculator.js`)**
   - Only runs when `validation.isValid` is `true` (avoiding partial or misleading `NaN` flashes while typing).
   - Converts annual rate to monthly rate ($R = \text{annualRate} / 12 / 100$) and computes:
     - **Standard case ($R > 0$)**:
       $$\text{EMI} = \frac{P \times R \times (1 + R)^N}{(1 + R)^N - 1}$$
       *(Uses `expm1`/`log1p` for tiny-rate precision and guards against overflow if $(1 + R)^N$ exceeds finite floating-point range, where EMI converges to $P \times R$.)*
     - **Interest-free case ($R = 0$)**:
       $$\text{EMI} = \frac{P}{N}, \quad \text{Total Interest} = 0, \quad \text{Total Payment} = P$$
   - Returns `monthlyEmi`, `totalInterest`, `totalPayment`, `principal`, `totalMonths`, `principalPercentage`, and `interestPercentage`.

4. **Result Cards & Visual Breakdown (`EMIResult.jsx` & `LoanBreakdown.jsx`)**
   - When valid, `EMIResult` highlights the **Monthly EMI** in the hero banner along with cards for **Principal Loan Amount**, **Total Interest Payable**, and **Total Payment Amount**.
   - When invalid, `EMIResult` switches cleanly to a *"Waiting for Valid Inputs"* state and `LoanBreakdown` hides so stale numbers are never shown.
   - `LoanBreakdown` renders a lightweight, custom **SVG donut chart** using `stroke-dasharray` and `stroke-dashoffset`. Hovering either an arc or its legend card highlights the matching segment and swaps the donut center readout to that slice's percentage.

---

## Design Notes (Why It Was Built This Way)

- **Keep raw input values as strings in React state**: Storing `'1000000'` or `'8.5'` as strings instead of numbers lets users clear a field, type a trailing decimal point (`8.`), or paste comma-separated Indian numbers (`10,00,000`) without the cursor jumping or inputs snapping back to `0`.
- **Pure, framework-free calculation & formatting utilities**: Keeping `emiCalculator.js` and `formatCurrency.js` as plain ES modules with zero React dependencies makes the financial math easy to test directly in Node and reuse anywhere.
- **Custom SVG donut instead of a charting library**: Two `<circle>` elements with calculated arc lengths give smooth CSS transitions, hover syncing with the legend, and a tiny bundle footprint—no extra chart dependency needed.
- **Indian numbering system (`en-IN`)**: Using `Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 })` handles lakh/crore grouping (`₹10,82,775.76`) natively in the browser.
- **Two-column responsive dashboard**: Keeps controls anchored on the left and live output + visual breakdown visible together on the right on desktop (`> 960px`), stacking cleanly into a single column on tablets and phones.

---

## Project Structure

```text
loan-emi-calculator/
├── index.html
├── package.json
├── README.md
├── vite.config.js
└── src/
    ├── components/
    │   ├── Header.jsx          # Top brand banner & reducing-balance badge
    │   ├── LoanInputs.jsx      # Amount, rate, tenure inputs + sliders + unit toggle
    │   ├── EMIResult.jsx       # Monthly EMI hero card & summary metric cards
    │   └── LoanBreakdown.jsx   # Interactive SVG donut chart & legend
    ├── utils/
    │   ├── emiCalculator.js    # Input validation, tenure conversion & EMI math
    │   └── formatCurrency.js   # Indian Rupee (en-IN) currency formatter
    ├── App.jsx                 # Root state, memoized validation/EMI, unit sync & reset
    ├── App.css                 # Layout grid, tokens, cards, inputs & responsive styles
    ├── index.css               # Base typography and box-sizing reset
    └── main.jsx                # React root mount
```

---

## Tech Stack

- **React 19** (`useState`, `useMemo`)
- **Vite 6** (dev server & production bundler)
- **Lucide React** (icons)
- **CSS3** (custom properties, CSS Grid/Flexbox, responsive breakpoints)
- **Intl.NumberFormat (`en-IN`)** (Indian currency formatting)

---

## Running Locally

### Prerequisites

- **Node.js** (v18 or higher)
- **npm**

### Setup & Development

```bash
git clone https://github.com/BharatiPatil1107/credit-samadhaan-loan-emi-calculator.git
cd credit-samadhaan-loan-emi-calculator
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

> **Windows PowerShell note**: If PowerShell blocks `npm.ps1` due to execution policy, run `npm.cmd run dev` (and `npm.cmd run build`) instead.

### Production Build & Preview

```bash
npm run build
npm run preview
```

---

## Sample Scenarios

| Scenario | Loan Amount (`₹`) | Interest Rate (`%`) | Tenure | Monthly EMI | Total Interest | Total Payment |
| --- | --- | --- | --- | --- | --- | --- |
| **Standard Home Loan** | ₹10,00,000 | 8.5% | 20 years (240 mos) | ₹8,678.23 | ₹10,82,775.76 | ₹20,82,775.76 |
| **Mid-Term Personal Loan** | ₹5,00,000 | 10% | 5 years (60 mos) | ₹10,623.52 | ₹1,37,411.34 | ₹6,37,411.34 |
| **Zero-Interest EMI** | ₹1,00,000 | 0% | 12 months | ₹8,333.33 | ₹0 | ₹1,00,000 |
