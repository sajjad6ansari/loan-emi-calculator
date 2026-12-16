export function calculateEmi(amount, annualRate, tenureYears) {
  const principal = Number(amount);
  const rate = Number(annualRate);
  const years = Number(tenureYears);

  if (!Number.isFinite(principal) || principal <= 0 || principal > 1_000_000_000_000) {
    throw new RangeError("Enter a loan amount between 1 and 1,000,000,000,000.");
  }
  if (!Number.isFinite(rate) || rate < 0 || rate > 100) {
    throw new RangeError("Enter an annual interest rate between 0% and 100%.");
  }
  if (!Number.isFinite(years) || years <= 0 || years > 50) {
    throw new RangeError("Enter a loan tenure greater than 0 and no more than 50 years.");
  }

  const months = years * 12;
  const monthlyRate = rate / 1_200;
  const monthlyEmi =
    monthlyRate === 0
      ? principal / months
      : (principal * monthlyRate * (1 + monthlyRate) ** months) /
        ((1 + monthlyRate) ** months - 1);
  const totalPayment = monthlyEmi * months;

  return {
    monthlyEmi,
    totalInterest: totalPayment - principal,
    totalPayment,
    months,
  };
}
