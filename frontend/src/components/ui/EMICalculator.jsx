import React, { useState } from "react";

const EMICalculator = () => {
  const [principal, setPrincipal] = useState("");
  const [rate, setRate] = useState("");
  const [tenure, setTenure] = useState("");
  const [emi, setEmi] = useState(null);

  const calculateEMI = () => {
    const P = parseFloat(principal);
    const R = parseFloat(rate) / 12 / 100;
    const N = parseFloat(tenure);

    if (!P || !R || !N) return;

    const emiValue =
      (P * R * Math.pow(1 + R, N)) /
      (Math.pow(1 + R, N) - 1);

    setEmi(emiValue.toFixed(2));
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-md max-w-md">
      <h2 className="text-xl font-bold mb-4">EMI Calculator</h2>

      <input
        type="number"
        placeholder="Loan Amount"
        value={principal}
        onChange={(e) => setPrincipal(e.target.value)}
        className="w-full border px-3 py-2 rounded mb-3"
      />

      <input
        type="number"
        placeholder="Interest Rate (%)"
        value={rate}
        onChange={(e) => setRate(e.target.value)}
        className="w-full border px-3 py-2 rounded mb-3"
      />

      <input
        type="number"
        placeholder="Tenure (months)"
        value={tenure}
        onChange={(e) => setTenure(e.target.value)}
        className="w-full border px-3 py-2 rounded mb-3"
      />

      <button
        onClick={calculateEMI}
        className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
      >
        Calculate EMI
      </button>

      {emi && (
        <p className="mt-4 text-lg font-semibold text-green-600">
          Monthly EMI: ₹ {emi}
        </p>
      )}
    </div>
  );
};

export default EMICalculator;