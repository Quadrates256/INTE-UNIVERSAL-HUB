// INTE Financial Balance Engine — projection calculator, sandbox only.
// B = P + E - F + C  (P principal, E gross earnings, F fees, C contributions)
function calculate({ principal = 100000, annualRatePct = 0, years = 1, compoundsPerYear = 12, feePct = 0, flatFees = 0, contributionPerPeriod = 0 } = {}) {
  const r = annualRatePct / 100, n = compoundsPerYear, t = years;
  const periods = Math.round(n * t);
  let balance = principal, grossEarnings = 0, fees = 0, contributions = 0;
  for (let i = 0; i < periods; i++) {
    const gain = balance * (r / n);
    grossEarnings += gain; balance += gain;
    const fee = balance * (feePct / 100 / n);
    fees += fee; balance -= fee;
    contributions += contributionPerPeriod; balance += contributionPerPeriod;
  }
  fees += flatFees; balance -= flatFees;
  // Reconcile to core equation
  const B = principal + grossEarnings - fees + contributions;
  return { P: principal, E: grossEarnings, F: fees, C: contributions, B, check: Math.abs(B - balance) < 0.01 };
}
if (typeof module !== 'undefined') module.exports = { calculate };
