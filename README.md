# Loan EMI Calculator

A small, dependency-free loan EMI calculator built as a native Web Component.

## Run locally

Serve this directory with any static file server, then open its URL in a browser.
For example:

```sh
python3 -m http.server 8000
```

Open <http://localhost:8000>.

## Test

```sh
npm test
```

Enter the loan amount, annual interest rate, and tenure in years. The calculator
shows the estimated monthly EMI, total interest, and total amount payable.
Amounts and results are displayed in Indian rupees. Supported values are a loan
amount from ₹1 to ₹1 trillion, an annual rate from 0% to 100%, and a tenure up
to 50 years.

## Deploy

Every push to `main` deploys the static site to GitHub Pages through the
workflow in `.github/workflows/pages.yml`. Once the first deployment succeeds,
the site is available at
<https://sajjad6ansari.github.io/loan-emi-calculator/>.
