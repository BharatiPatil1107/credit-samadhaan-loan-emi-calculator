# Loan EMI Calculator

A Loan EMI Calculator built with React 19 and Vite for the Credit Samadhaan Senior Mobile App Developer (Stage 2) assessment.

## 1. Project Overview

This app calculates a borrower's **Monthly EMI**, **Total Interest Payable**, and **Total Payment Amount** using the standard reducing-balance method. All currency values are formatted in Indian Rupees (`₹`), and every change in the inputs updates the breakdown right away without page reloads.

## 2. Features and Application Flow

The app keeps all input state in one place (`src/App.jsx`) so the form, error messages, summary cards, and chart always stay in sync. Here is what happens from start to finish:

1. **Initial load**: The calculator starts with default values (`₹10,00,000` loan amount, `8.5%` annual interest, and `20 years` tenure), so the user immediately sees a working result on screen.
2. **Changing inputs (`LoanInputs.jsx`)**:
   - Each field has both a text box and a synced range slider. You can drag a slider for quick estimates or type exact numbers directly (including comma-formatted amounts like `10,00,000`).
   - Slider ranges cover common values (`₹10,000` to `₹1,00,00,000` for amount, `0%` to `30%` for interest, and `1–30` years or `1–360` months for tenure), while the text inputs allow typing larger valid values up to the validation limits.
   - Switching the **Years / Months** toggle converts years to rounded months (`>= 1`). When switching back from months to years, clean whole or half-year multiples (like `240` -> `20` or `18` -> `1.5`) convert automatically; other month values keep the current number under `Years` so the input does not turn into a messy decimal.
   - Clicking **Reset** puts all four fields back to their defaults.
3. **Validation and calculation (`App.jsx` -> `emiCalculator.js`)**:
   - Whenever an input changes, `App.jsx` runs `validateLoanInputs` inside `useMemo`.
   - Only when `validation.isValid` is `true` does `calculateEMI` run. If anything is invalid, `emiResult` becomes `null` so no wrong numbers are shown.
4. **Displaying the output (`EMIResult.jsx` and `LoanBreakdown.jsx`)**:
   - When valid, `EMIResult` shows the Monthly EMI at the top, followed by cards for Principal, Total Interest, and Total Payment.
   - Below that, `LoanBreakdown` draws a Principal vs. Total Interest donut chart. Hovering a slice or its legend row highlights it and shows that share's percentage in the center.
   - When invalid, `EMIResult` switches to a "Waiting for Valid Inputs" message and `LoanBreakdown` hides completely.

## 3. EMI Calculation Logic

The math lives in `src/utils/emiCalculator.js` and uses the standard reducing-balance formula:

```text
EMI = P * R * (1 + R)^N / ((1 + R)^N - 1)
```

Where:
- `P` is the principal loan amount (`₹`)
- `R` is the monthly interest rate (`annualRate / 12 / 100`)
- `N` is the total number of monthly installments (`years * 12` when `years` is selected, or `months` directly)

A few edge cases are handled explicitly in `calculateEMI`:
- **0% interest**: When `annualRate === 0`, the formula skips the compound rate calculation to avoid dividing by zero and splits the principal evenly: `EMI = P / N`, `Total Payment = P`, `Total Interest = 0`.
- **Tiny decimal rates**: Instead of computing `(1 + R)^N - 1` directly (which loses precision when `R` is very small), the code uses `Math.expm1(N * Math.log1p(R))`. If that still underflows to `0`, it falls back to the `0%` split.
- **Overflow guard**: If compound growth exceeds finite floating-point range (`!Number.isFinite(growthDelta)`), EMI converges to `P * R`.
- **Totals and safety check**: `totalPayment = monthlyEmi * totalMonths`, `totalInterest = Math.max(0, totalPayment - principal)`, and invalid or non-finite inputs return `null`.

## 4. Input Validation

`validateLoanInputs` in `src/utils/emiCalculator.js` trims every input (and strips commas from the loan amount) before checking the rules below:

- **Loan Amount (`₹`)**: Required, must be a valid finite number, at least `₹1` (`LIMITS.MIN_LOAN_AMOUNT`, so sub-rupee numbers do not display as `₹0`), and at most `₹1,00,000 Crore` (`1,000,000,000,000`). Comma-formatted entries like `10,00,000` work out of the box.
- **Annual Interest Rate (`%`)**: Required, must be a valid finite number, supports decimals (such as `8.5`), and must stay between `0%` and `100%`.
- **Loan Tenure**: Required, must be a valid finite number `> 0`, and must resolve to whole months between `1` and `1,200` (`100 years`). In `months` mode it must be an integer; in `years` mode it must convert cleanly to whole months (for example `5` or `1.5`, within `1e-6` tolerance).

When a field fails validation, an inline error message is shown directly under that input (`aria-invalid` and `role="alert"`), and calculation pauses until all fields are valid.

## 5. Design Decisions

- **Keep raw inputs as strings in state**: Storing `'1000000'` or `'8.5'` as strings instead of numbers lets users clear a field, type a trailing dot (`8.`), or paste comma-separated Indian amounts without cursor jumps or fields snapping back to `0`.
- **Keep math and formatting out of React components**: Putting `validateLoanInputs`, `calculateEMI`, and `formatCurrency` in plain ES modules under `src/utils/` keeps components focused on rendering and makes the logic easy to test in Node.
- **Use a custom SVG donut instead of a chart library**: `LoanBreakdown.jsx` draws the two arcs with SVG `<circle>` elements (`stroke-dasharray` and `stroke-dashoffset`). For a simple two-part split, this avoids pulling in a heavy charting library.
- **Format with `Intl.NumberFormat('en-IN')`**: Built-in browser localization handles Indian lakh/crore grouping (`₹10,82,775.76`) cleanly, with up to two decimal places and `-0` normalized to `0`.
- **Responsive two-column grid**: On desktop (`> 960px`), inputs sit on the left and results on the right so users can adjust sliders and watch numbers update side by side. Below `960px` it stacks into a single column, and below `640px` the metric cards and donut legend stack vertically.

## 6. Project Structure

```text
loan-emi-calculator/
├── index.html                  # HTML entry point and page title
├── package.json                # Dependencies and Vite scripts
├── package-lock.json           # Locked dependency versions
├── README.md                   # Project documentation
├── vite.config.js              # Vite configuration with React plugin
└── src/
    ├── components/
    │   ├── Header.jsx          # App title, subtitle, and reducing-balance badge
    │   ├── LoanInputs.jsx      # Amount, rate, tenure inputs, sliders, unit toggle, reset
    │   ├── EMIResult.jsx       # Monthly EMI card, summary metrics, and invalid input state
    │   └── LoanBreakdown.jsx   # Interactive SVG donut chart and Principal vs. Interest legend
    ├── utils/
    │   ├── emiCalculator.js    # Bounds, validation, tenure conversion, and EMI math
    │   └── formatCurrency.js   # INR (en-IN) currency formatter
    ├── App.jsx                 # Root state, memoized validation/EMI, unit toggle, reset
    ├── App.css                 # Layout grid, theme tokens, card styles, and breakpoints
    ├── index.css               # Global box-sizing and font setup
    └── main.jsx                # React root mount
```

## 7. Technology Stack

Packages and technologies used in [`package.json`](package.json):

- **React 19** (`react`, `react-dom`) — component UI with `useState` and `useMemo`
- **Vite 6** (`vite`, `@vitejs/plugin-react`) — dev server and production build
- **JavaScript (ES6+)** — app logic and `Intl.NumberFormat('en-IN')`
- **CSS3** — Grid/Flexbox layout, CSS variables, and media queries
- **Lucide React** (`lucide-react`) — UI icons

## 8. Running Locally

### Prerequisites
- Node.js (v18 or higher recommended)
- npm

### Setup

```bash
git clone https://github.com/BharatiPatil1107/credit-samadhaan-loan-emi-calculator.git
cd credit-samadhaan-loan-emi-calculator
npm install
npm run dev
```

Open the local URL printed by Vite (by default `http://localhost:5173`).

> On Windows PowerShell, if `npm.ps1` is blocked by execution policy, use `npm.cmd run dev` (and `npm.cmd run build` / `npm.cmd run preview`).

### Build and Preview

```bash
npm run build
npm run preview
```

## 9. Sample Scenarios

| Scenario | Loan Amount | Interest Rate | Tenure | Monthly EMI | Total Interest | Total Payment |
| --- | --- | --- | --- | --- | --- | --- |
| Scenario 1 | ₹10,00,000 | 8.5% | 20 years | ₹8,678.23 | ₹10,82,775.76 | ₹20,82,775.76 |
| Scenario 2 | ₹5,00,000 | 10% | 5 years | ₹10,623.52 | ₹1,37,411.34 | ₹6,37,411.34 |
| Scenario 3 | ₹1,00,000 | 0% | 12 months | ₹8,333.33 | ₹0 | ₹1,00,000 |
