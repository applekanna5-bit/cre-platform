// Illustrative neighborhood center inputs from "Compare three ceilings".
const annualNcf = 440_000;
const preReserveNoi = 465_000;
const asIsValue = 6_500_000;
const minimumDscr = 1.25;
const maximumLtv = 0.70;
const minimumDebtYield = 0.09;

export const illustrativePaymentConstants = [0.078, 0.072] as const;

export function sizingCeilings(paymentConstant: typeof illustrativePaymentConstants[number]) {
  return [
    { test: "DSCR", amount: annualNcf / minimumDscr / paymentConstant },
    { test: "LTV", amount: asIsValue * maximumLtv },
    { test: "Debt yield", amount: preReserveNoi / minimumDebtYield },
  ] as const;
}