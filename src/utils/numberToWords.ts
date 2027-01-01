const ONES = [
  '',
  'ONE',
  'TWO',
  'THREE',
  'FOUR',
  'FIVE',
  'SIX',
  'SEVEN',
  'EIGHT',
  'NINE',
  'TEN',
  'ELEVEN',
  'TWELVE',
  'THIRTEEN',
  'FOURTEEN',
  'FIFTEEN',
  'SIXTEEN',
  'SEVENTEEN',
  'EIGHTEEN',
  'NINETEEN',
];

const TENS = [
  '',
  '',
  'TWENTY',
  'THIRTY',
  'FORTY',
  'FIFTY',
  'SIXTY',
  'SEVENTY',
  'EIGHTY',
  'NINETY',
];

const SCALES = ['', 'THOUSAND', 'MILLION', 'BILLION', 'TRILLION'];

function convertChunk(n: number): string {
  const parts: string[] = [];
  if (n >= 100) {
    parts.push(`${ONES[Math.floor(n / 100)]} HUNDRED`);
    n %= 100;
  }
  if (n >= 20) {
    parts.push(TENS[Math.floor(n / 10)]);
    n %= 10;
  }
  if (n > 0) {
    parts.push(ONES[n]);
  }
  return parts.join(' ');
}

function integerToWords(num: number): string {
  if (num === 0) return 'ZERO';
  const chunks: number[] = [];
  let n = Math.floor(Math.abs(num));
  while (n > 0) {
    chunks.push(n % 1000);
    n = Math.floor(n / 1000);
  }
  const words: string[] = [];
  for (let i = chunks.length - 1; i >= 0; i--) {
    if (chunks[i] > 0) {
      const chunkWord = convertChunk(chunks[i]);
      const scale = SCALES[i];
      words.push(scale ? `${chunkWord} ${scale}` : chunkWord);
    }
  }
  return words.join(' ');
}

export function amountToInvoiceWords(amount: number, currencyLabel = 'USD'): string {
  if (!Number.isFinite(amount)) return '';
  const rounded = Math.round(Math.abs(amount) * 100) / 100;
  const whole = Math.floor(rounded);
  const cents = Math.round((rounded - whole) * 100);

  const wholeWords = integerToWords(whole);
  const prefix = amount < 0 ? 'MINUS ' : '';

  if (cents === 0) {
    return `${prefix}${wholeWords} ${currencyLabel} ONLY`;
  }
  const centsWords = integerToWords(cents);
  return `${prefix}${wholeWords} ${currencyLabel} & ${centsWords} CENT`;
}
