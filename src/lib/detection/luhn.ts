export function isValidLuhn(digits: string): boolean {
  if (!/^\d{13,19}$/.test(digits)) return false;

  let sum = 0;
  let alternate = false;
  for (let index = digits.length - 1; index >= 0; index -= 1) {
    let value = Number(digits[index]);
    if (alternate) {
      value *= 2;
      if (value > 9) value -= 9;
    }
    sum += value;
    alternate = !alternate;
  }
  return sum % 10 === 0;
}

const IIN_PATTERNS = [
  /^3[47]\d{13}$/,
  /^4\d{12}(?:\d{3})?(?:\d{3})?$/,
  /^(?:5[1-5]\d{14}|2(?:2[2-9]\d{12}|[3-6]\d{13}|7[01]\d{12}|720\d{12}))$/,
  /^(?:6011|65|64[4-9])\d{12,15}$/,
  /^3(?:0[0-5]|[68])\d{11,14}$/,
];

export function looksLikePaymentCard(digits: string): boolean {
  if (!isValidLuhn(digits)) return false;
  if (/^(\d)\1+$/.test(digits)) return false;
  return IIN_PATTERNS.some((pattern) => pattern.test(digits));
}
