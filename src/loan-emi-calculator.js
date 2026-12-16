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

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

class LoanEmiCalculator extends HTMLElement {
  connectedCallback() {
    this.attachShadow({ mode: "open" });
    this.shadowRoot.innerHTML = `
      <link rel="stylesheet" href="./styles.css" />
      <main class="page">
        <section class="calculator" aria-labelledby="calculator-title">
          <div class="intro">
            <div class="eyebrow"><span class="eyebrow-mark" aria-hidden="true"></span> LOAN PLANNER</div>
            <h1 id="calculator-title">Plan your next<br /><span>big move.</span></h1>
            <p class="subtitle">A clearer picture of your monthly payments starts here.</p>
            <div class="trust-note">
              <span class="lock-icon" aria-hidden="true">⌑</span>
              <span>Your numbers stay in your browser.</span>
            </div>
          </div>

          <form class="calculator-form" novalidate>
            <div class="form-heading">
              <div>
                <h2>Loan details</h2>
                <p>Adjust the numbers to see your estimate.</p>
              </div>
              <span class="step-badge">01 <span>/ 01</span></span>
            </div>

            <label class="field" for="amount">
              <span class="field-label">Loan amount</span>
              <span class="input-wrap">
                <span class="input-prefix" aria-hidden="true">$</span>
                <input id="amount" name="amount" type="number" inputmode="decimal"
                  min="1" max="1000000000000" step="any" value="250000" required
                  aria-describedby="amount-hint" />
              </span>
              <span class="field-hint" id="amount-hint">The amount you plan to borrow</span>
            </label>

            <div class="field-row">
              <label class="field" for="rate">
                <span class="field-label">Interest rate</span>
                <span class="input-wrap">
                  <input id="rate" name="rate" type="number" inputmode="decimal"
                    min="0" max="100" step="any" value="6.5" required
                    aria-describedby="rate-hint" />
                  <span class="input-suffix" aria-hidden="true">%</span>
                </span>
                <span class="field-hint" id="rate-hint">Annual percentage rate</span>
              </label>

              <label class="field" for="tenure">
                <span class="field-label">Loan tenure</span>
                <span class="input-wrap">
                  <input id="tenure" name="tenure" type="number" inputmode="decimal"
                    min="0.5" max="50" step="0.5" value="20" required
                    aria-describedby="tenure-hint" />
                  <span class="input-suffix">yrs</span>
                </span>
                <span class="field-hint" id="tenure-hint">Repayment period in years</span>
              </label>
            </div>

            <p class="error-message" role="alert" aria-live="polite"></p>
            <button type="submit">
              Calculate monthly payment
              <span aria-hidden="true">→</span>
            </button>
          </form>

          <section class="results" aria-labelledby="results-title" aria-live="polite">
            <div class="results-heading">
              <div>
                <p class="result-label" id="results-title">YOUR ESTIMATED MONTHLY EMI</p>
                <output class="emi-value" id="monthly-emi" for="amount rate tenure">$0.00</output>
              </div>
              <span class="calendar-icon" aria-hidden="true">◷</span>
            </div>
            <div class="result-breakdown">
              <div class="breakdown-row">
                <span>Total interest</span>
                <output id="total-interest" for="amount rate tenure">$0.00</output>
              </div>
              <div class="breakdown-row">
                <span>Total amount payable</span>
                <output id="total-payment" for="amount rate tenure">$0.00</output>
              </div>
            </div>
            <p class="disclaimer">Estimate only. Actual payments may vary based on lender fees and terms.</p>
          </section>
        </section>
        <footer>Made for decisions that add up.</footer>
      </main>
    `;

    this.form = this.shadowRoot.querySelector("form");
    this.amountInput = this.shadowRoot.querySelector("#amount");
    this.rateInput = this.shadowRoot.querySelector("#rate");
    this.tenureInput = this.shadowRoot.querySelector("#tenure");
    this.errorMessage = this.shadowRoot.querySelector(".error-message");

    this.form.addEventListener("submit", (event) => {
      event.preventDefault();
      this.updateResults();
    });
    this.form.addEventListener("input", () => {
      this.errorMessage.textContent = "";
      this.updateResults();
    });
    this.updateResults();
  }

  updateResults() {
    const inputs = [this.amountInput, this.rateInput, this.tenureInput];
    const hasEmptyInput = inputs.some((input) => input.value.trim() === "");
    if (hasEmptyInput) {
      this.showError("Fill in all three loan details to see your estimate.");
      return;
    }

    try {
      const { monthlyEmi, totalInterest, totalPayment } = calculateEmi(
        this.amountInput.value,
        this.rateInput.value,
        this.tenureInput.value,
      );
      this.errorMessage.textContent = "";
      this.shadowRoot.querySelector("#monthly-emi").textContent = currency.format(monthlyEmi);
      this.shadowRoot.querySelector("#total-interest").textContent = currency.format(totalInterest);
      this.shadowRoot.querySelector("#total-payment").textContent = currency.format(totalPayment);
      inputs.forEach((input) => input.removeAttribute("aria-invalid"));
    } catch (error) {
      this.showError(error.message);
    }
  }

  showError(message) {
    this.errorMessage.textContent = message;
    this.shadowRoot.querySelector("#monthly-emi").textContent = "—";
    this.shadowRoot.querySelector("#total-interest").textContent = "—";
    this.shadowRoot.querySelector("#total-payment").textContent = "—";
  }
}

customElements.define("loan-emi-calculator", LoanEmiCalculator);
