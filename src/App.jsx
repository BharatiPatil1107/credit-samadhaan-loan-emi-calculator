import { useMemo, useState } from 'react';
import Header from './components/Header';
import LoanInputs from './components/LoanInputs';
import EMIResult from './components/EMIResult';
import LoanBreakdown from './components/LoanBreakdown';
import { calculateEMI, convertTenureToMonths, validateLoanInputs } from './utils/emiCalculator';
import './App.css';

const DEFAULT_INPUTS = {
  loanAmount: '1000000',
  interestRate: '8.5',
  tenure: '20',
  tenureUnit: 'years',
};

/**
 * Root dashboard component coordinating loan inputs, validation, and EMI results.
 */
function App() {
  const [loanAmount, setLoanAmount] = useState(DEFAULT_INPUTS.loanAmount);
  const [interestRate, setInterestRate] = useState(DEFAULT_INPUTS.interestRate);
  const [tenure, setTenure] = useState(DEFAULT_INPUTS.tenure);
  const [tenureUnit, setTenureUnit] = useState(DEFAULT_INPUTS.tenureUnit);

  const validation = useMemo(
    () =>
      validateLoanInputs({
        loanAmount,
        interestRate,
        tenure,
        tenureUnit,
      }),
    [loanAmount, interestRate, tenure, tenureUnit]
  );

  const emiResult = useMemo(() => {
    if (!validation.isValid || !validation.parsed) {
      return null;
    }
    const { principal, annualRate, totalMonths } = validation.parsed;
    return calculateEMI(principal, annualRate, totalMonths);
  }, [validation]);

  const handleTenureUnitChange = (nextUnit) => {
    if (nextUnit === tenureUnit) {
      return;
    }

    const numericTenure = Number(tenure.trim());
    if (tenure.trim() !== '' && Number.isFinite(numericTenure) && numericTenure > 0) {
      if (nextUnit === 'months' && tenureUnit === 'years') {
        const convertedMonths = Math.round(convertTenureToMonths(numericTenure, 'years'));
        if (convertedMonths >= 1) {
          setTenure(String(convertedMonths));
        }
      } else if (nextUnit === 'years' && tenureUnit === 'months') {
        // Only auto-convert clean whole or half-year multiples to avoid repeating decimals
        const years = numericTenure / 12;
        if (Number.isInteger(years) || Number.isInteger(years * 2)) {
          setTenure(String(years));
        }
      }
    }

    setTenureUnit(nextUnit);
  };

  const handleReset = () => {
    setLoanAmount(DEFAULT_INPUTS.loanAmount);
    setInterestRate(DEFAULT_INPUTS.interestRate);
    setTenure(DEFAULT_INPUTS.tenure);
    setTenureUnit(DEFAULT_INPUTS.tenureUnit);
  };

  return (
    <div className="app-shell">
      <Header />

      <main className="main-container">
        <div className="dashboard-grid">
          <div className="left-column">
            <LoanInputs
              loanAmount={loanAmount}
              interestRate={interestRate}
              tenure={tenure}
              tenureUnit={tenureUnit}
              errors={validation.errors}
              onLoanAmountChange={setLoanAmount}
              onInterestRateChange={setInterestRate}
              onTenureChange={setTenure}
              onTenureUnitChange={handleTenureUnitChange}
              onReset={handleReset}
            />
          </div>

          <div className="right-column">
            <EMIResult result={emiResult} isValid={validation.isValid} />
            <LoanBreakdown result={emiResult} isValid={validation.isValid} />
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
