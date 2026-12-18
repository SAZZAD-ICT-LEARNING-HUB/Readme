/**
 * Number System Utilities & Algorithms
 * Supports arbitrary bases (2 to 16), fractional numbers, positional weighting,
 * column-by-column arithmetic (addition & subtraction), and 2's Complement calculations.
 * Tailored for HSC ICT Chapter 3 (Bangladesh NCTB Board Standard).
 */

export interface StepDivision {
  quotient: number;
  remainder: number;
  remainderDigit: string;
}

export interface StepMultiplication {
  fraction: number;
  product: number;
  integerPart: number;
  integerDigit: string;
}

export interface PositionalTerm {
  digit: string;
  weight: number;
  power: number;
  value: number;
}

export interface ConversionDetail {
  source: string;
  sourceBase: number;
  targetBase: number;
  result: string;
  decimalEquivalent: number;
  integerDivisionSteps: StepDivision[];
  fractionalMultiplicationSteps: StepMultiplication[];
  polynomialTerms: PositionalTerm[];
  groupingMethod?: {
    type: "3-bit" | "4-bit" | "hybrid";
    chunks: { original: string; mapped: string; binary: string }[];
  };
}

export interface ColumnAdditionStep {
  col: number;
  digitA: string;
  digitB: string;
  valA: number;
  valB: number;
  carryIn: number;
  total: number;
  resDigit: string;
  carryOut: number;
  explanation: string;
}

export interface ColumnSubtractionStep {
  col: number;
  digitA: string;
  digitB: string;
  valA: number;
  valB: number;
  borrowIn: number;
  effectiveA: number;
  resDigit: string;
  borrowOut: number;
  explanation: string;
}

export interface MultiplicationPartialStep {
  stepIndex: number;
  multiplierDigit: string;
  multiplierVal: number;
  shift: number;
  partialProductBase: string;
  shiftedPartialBase: string;
  explanation: string;
}

export interface BaseMultiplicationResult {
  result: string;
  dec1: number;
  dec2: number;
  decProduct: number;
  partialSteps: MultiplicationPartialStep[];
}

export interface LongDivisionStep {
  stepIndex: number;
  broughtDownDigit: string;
  currentDividendBase: string;
  currentDividendDec: number;
  quotientDigit: string;
  productBase: string;
  remainderBase: string;
  remainderDec: number;
  explanation: string;
}

export interface BaseDivisionResult {
  quotient: string;
  integerQuotient: string;
  remainder: string;
  dec1: number;
  dec2: number;
  decQuotient: number;
  isExactInteger: boolean;
  steps: LongDivisionStep[];
  error?: string;
}

export interface TwosComplementResult {
  operandA: number;
  operandB: number;
  operation: "A - B" | "A + (-B)";
  bitWidth: 8 | 16;
  maxPositive: number;
  minNegative: number;
  inRange: boolean;
  
  // Operand A representation
  binA: string;
  signBitA: string;
  
  // Operand B representation
  binB: string;
  onesCompB: string;
  twosCompB: string;
  signBitB: string;
  
  // Addition of A and 2's comp of B
  additionColumns: {
    bitIndex: number;
    bitA: string;
    bitB: string;
    carryIn: number;
    sumBit: string;
    carryOut: number;
  }[];
  rawSumBinary: string; // Including carry bit if 9-bit/17-bit
  carryBit: string | null; // 9th bit (for 8-bit) or 17th bit (for 16-bit)
  carryDiscarded: boolean;
  
  // Final result interpretation
  resultBits: string; // Exact bitWidth length
  signBitResult: string;
  isPositive: boolean;
  magnitudeBinary: string;
  decimalResult: number;
  
  // Model Answer Text (Board Exam CQ format)
  boardAnswerEnglish: string;
  boardAnswerBangla: string;
}

const DIGITS = "0123456789ABCDEF";

/**
 * Validate string against allowed characters for a given base
 */
export function validateNumberInBase(val: string, base: number): { valid: boolean; error?: string } {
  const clean = val.trim().toUpperCase();
  if (!clean) return { valid: false, error: "Input cannot be empty" };
  if (clean === ".") return { valid: false, error: "Enter at least one digit" };

  const parts = clean.split(".");
  if (parts.length > 2) return { valid: false, error: "Multiple decimal points detected" };

  const allowedChars = DIGITS.substring(0, base);

  for (const part of parts) {
    for (const ch of part) {
      if (!allowedChars.includes(ch)) {
        return {
          valid: false,
          error: `Invalid character '${ch}' for Base ${base}. Allowed: [0-${DIGITS[base - 1]}]`
        };
      }
    }
  }

  return { valid: true };
}

/**
 * Convert any base string (with optional fraction) to decimal number
 */
export function parseBaseToDecimal(
  input: string,
  base: number
): { decimal: number; polynomial: PositionalTerm[] } {
  const clean = input.trim().toUpperCase();
  if (!clean) return { decimal: 0, polynomial: [] };

  const [intPart = "0", fracPart = ""] = clean.split(".");
  const polynomial: PositionalTerm[] = [];
  let total = 0;

  // Integer part: weights base^(n-1) down to base^0
  const intLen = intPart.length;
  for (let i = 0; i < intLen; i++) {
    const digit = intPart[i];
    const power = intLen - 1 - i;
    const weight = Math.pow(base, power);
    const digitVal = DIGITS.indexOf(digit);
    const val = digitVal * weight;
    total += val;
    polynomial.push({
      digit,
      weight,
      power,
      value: val
    });
  }

  // Fractional part: weights base^(-1), base^(-2)...
  for (let i = 0; i < fracPart.length; i++) {
    const digit = fracPart[i];
    const power = -(i + 1);
    const weight = Math.pow(base, power);
    const digitVal = DIGITS.indexOf(digit);
    const val = digitVal * weight;
    total += val;
    polynomial.push({
      digit,
      weight,
      power,
      value: val
    });
  }

  return { decimal: total, polynomial };
}

/**
 * Convert decimal number to any base string (with integer division & fraction multiplication steps)
 */
export function decimalToBase(
  decimalVal: number,
  targetBase: number,
  fractionMaxDigits: number = 6
): {
  resultStr: string;
  intSteps: StepDivision[];
  fracSteps: StepMultiplication[];
} {
  if (isNaN(decimalVal) || decimalVal === 0) {
    return {
      resultStr: "0",
      intSteps: [{ quotient: 0, remainder: 0, remainderDigit: "0" }],
      fracSteps: []
    };
  }

  const intPart = Math.floor(decimalVal);
  let fracPart = decimalVal - intPart;

  // 1. Integer conversion via successive division
  const intSteps: StepDivision[] = [];
  const intDigits: string[] = [];
  let currentQuotient = intPart;

  if (currentQuotient === 0) {
    intDigits.push("0");
  } else {
    while (currentQuotient > 0) {
      const rem = currentQuotient % targetBase;
      const nextQuotient = Math.floor(currentQuotient / targetBase);
      const digit = DIGITS[rem];
      intSteps.push({
        quotient: currentQuotient,
        remainder: rem,
        remainderDigit: digit
      });
      intDigits.unshift(digit);
      currentQuotient = nextQuotient;
    }
  }

  // 2. Fractional conversion via successive multiplication
  const fracSteps: StepMultiplication[] = [];
  const fracDigits: string[] = [];

  let count = 0;
  while (fracPart > 1e-9 && count < fractionMaxDigits) {
    const product = fracPart * targetBase;
    const intDigitVal = Math.floor(product);
    const digit = DIGITS[intDigitVal];

    fracSteps.push({
      fraction: fracPart,
      product: product,
      integerPart: intDigitVal,
      integerDigit: digit
    });

    fracDigits.push(digit);
    fracPart = product - intDigitVal;
    count++;
  }

  const resultStr = fracDigits.length > 0
    ? `${intDigits.join("")}.${fracDigits.join("")}`
    : intDigits.join("");

  return { resultStr, intSteps, fracSteps };
}

/**
 * 3-bit and 4-bit Grouping for Binary <-> Octal / Hexadecimal
 */
export function binaryToOctalGrouping(binaryStr: string): {
  octal: string;
  intGroups: { bin: string; digit: string }[];
  fracGroups: { bin: string; digit: string }[];
} {
  const [intPart = "0", fracPart = ""] = binaryStr.split(".");

  // Pad integer part on left to multiple of 3
  const intPadLen = (3 - (intPart.length % 3)) % 3;
  const paddedInt = "0".repeat(intPadLen) + intPart;

  const intGroups: { bin: string; digit: string }[] = [];
  let octalInt = "";
  for (let i = 0; i < paddedInt.length; i += 3) {
    const chunk = paddedInt.slice(i, i + 3);
    const digit = parseInt(chunk, 2).toString(8);
    intGroups.push({ bin: chunk, digit });
    octalInt += digit;
  }

  // Remove leading zeros if not "0"
  octalInt = octalInt.replace(/^0+/, "") || "0";

  // Pad fractional part on right to multiple of 3
  const fracGroups: { bin: string; digit: string }[] = [];
  let octalFrac = "";
  if (fracPart) {
    const fracPadLen = (3 - (fracPart.length % 3)) % 3;
    const paddedFrac = fracPart + "0".repeat(fracPadLen);
    for (let i = 0; i < paddedFrac.length; i += 3) {
      const chunk = paddedFrac.slice(i, i + 3);
      const digit = parseInt(chunk, 2).toString(8);
      fracGroups.push({ bin: chunk, digit });
      octalFrac += digit;
    }
  }

  const octal = octalFrac ? `${octalInt}.${octalFrac}` : octalInt;
  return { octal, intGroups, fracGroups };
}

export function binaryToHexGrouping(binaryStr: string): {
  hex: string;
  intGroups: { bin: string; digit: string }[];
  fracGroups: { bin: string; digit: string }[];
} {
  const [intPart = "0", fracPart = ""] = binaryStr.split(".");

  // Pad integer part on left to multiple of 4
  const intPadLen = (4 - (intPart.length % 4)) % 4;
  const paddedInt = "0".repeat(intPadLen) + intPart;

  const intGroups: { bin: string; digit: string }[] = [];
  let hexInt = "";
  for (let i = 0; i < paddedInt.length; i += 4) {
    const chunk = paddedInt.slice(i, i + 4);
    const digit = parseInt(chunk, 2).toString(16).toUpperCase();
    intGroups.push({ bin: chunk, digit });
    hexInt += digit;
  }

  hexInt = hexInt.replace(/^0+/, "") || "0";

  // Pad fractional part on right to multiple of 4
  const fracGroups: { bin: string; digit: string }[] = [];
  let hexFrac = "";
  if (fracPart) {
    const fracPadLen = (4 - (fracPart.length % 4)) % 4;
    const paddedFrac = fracPart + "0".repeat(fracPadLen);
    for (let i = 0; i < paddedFrac.length; i += 4) {
      const chunk = paddedFrac.slice(i, i + 4);
      const digit = parseInt(chunk, 2).toString(16).toUpperCase();
      fracGroups.push({ bin: chunk, digit });
      hexFrac += digit;
    }
  }

  const hex = hexFrac ? `${hexInt}.${hexFrac}` : hexInt;
  return { hex, intGroups, fracGroups };
}

/**
 * Full master conversion with explanations
 */
export function fullConvertNumber(
  inputVal: string,
  fromBase: number,
  toBase: number
): ConversionDetail {
  const cleanInput = inputVal.trim().toUpperCase() || "0";
  const { decimal, polynomial } = parseBaseToDecimal(cleanInput, fromBase);
  const { resultStr, intSteps, fracSteps } = decimalToBase(decimal, toBase);

  return {
    source: cleanInput,
    sourceBase: fromBase,
    targetBase: toBase,
    result: resultStr,
    decimalEquivalent: decimal,
    integerDivisionSteps: intSteps,
    fractionalMultiplicationSteps: fracSteps,
    polynomialTerms: polynomial
  };
}

/**
 * Base Arithmetic: Addition with column carry propagation
 */
export function performBaseAddition(
  num1Str: string,
  num2Str: string,
  base: number
): {
  result: string;
  columns: ColumnAdditionStep[];
  dec1: number;
  dec2: number;
  decSum: number;
} {
  const clean1 = num1Str.trim().toUpperCase() || "0";
  const clean2 = num2Str.trim().toUpperCase() || "0";

  const { decimal: dec1 } = parseBaseToDecimal(clean1, base);
  const { decimal: dec2 } = parseBaseToDecimal(clean2, base);
  const decSum = dec1 + dec2;

  // Split into int and frac parts
  const [int1 = "0", frac1 = ""] = clean1.split(".");
  const [int2 = "0", frac2 = ""] = clean2.split(".");

  // Match fractional length
  const maxFracLen = Math.max(frac1.length, frac2.length);
  const pFrac1 = frac1.padEnd(maxFracLen, "0");
  const pFrac2 = frac2.padEnd(maxFracLen, "0");

  // Match integer length
  const maxIntLen = Math.max(int1.length, int2.length);
  const pInt1 = int1.padStart(maxIntLen, "0");
  const pInt2 = int2.padStart(maxIntLen, "0");

  const full1 = pInt1 + pFrac1;
  const full2 = pInt2 + pFrac2;

  const columns: ColumnAdditionStep[] = [];
  let carry = 0;
  const resDigits: string[] = [];

  for (let i = full1.length - 1; i >= 0; i--) {
    const digitA = full1[i];
    const digitB = full2[i];
    const valA = DIGITS.indexOf(digitA);
    const valB = DIGITS.indexOf(digitB);
    const carryIn = carry;
    const total = valA + valB + carryIn;

    let resDigit: string;
    let carryOut: number;

    if (total >= base) {
      carryOut = Math.floor(total / base);
      const rem = total % base;
      resDigit = DIGITS[rem];
    } else {
      carryOut = 0;
      resDigit = DIGITS[total];
    }

    columns.unshift({
      col: i,
      digitA,
      digitB,
      valA,
      valB,
      carryIn,
      total,
      resDigit,
      carryOut,
      explanation:
        carryIn > 0
          ? `${valA} + ${valB} + ${carryIn} (carry) = ${total}. Since ${total} >= ${base}: digit = ${total % base}, carry = ${carryOut}`
          : `${valA} + ${valB} = ${total}. ${total >= base ? `Since ${total} >= ${base}: digit = ${total % base}, carry = ${carryOut}` : `digit = ${resDigit}, carry = 0`}`
    });

    resDigits.unshift(resDigit);
    carry = carryOut;
  }

  if (carry > 0) {
    const carryDigit = DIGITS[carry];
    resDigits.unshift(carryDigit);
  }

  // Insert decimal point back if there was fraction
  let finalResult: string;
  if (maxFracLen > 0) {
    const splitIndex = resDigits.length - maxFracLen;
    const intRes = resDigits.slice(0, splitIndex).join("") || "0";
    const fracRes = resDigits.slice(splitIndex).join("");
    finalResult = `${intRes}.${fracRes}`;
  } else {
    finalResult = resDigits.join("") || "0";
  }

  // Clean leading zeros from integer part
  const [fInt, fFrac] = finalResult.split(".");
  const cleanInt = fInt.replace(/^0+/, "") || "0";
  finalResult = fFrac !== undefined ? `${cleanInt}.${fFrac}` : cleanInt;

  return { result: finalResult, columns, dec1, dec2, decSum };
}

/**
 * Base Arithmetic: Subtraction with column borrow propagation
 */
export function performBaseSubtraction(
  num1Str: string,
  num2Str: string,
  base: number
): {
  result: string;
  columns: ColumnSubtractionStep[];
  dec1: number;
  dec2: number;
  decDiff: number;
  isNegative: boolean;
} {
  let clean1 = num1Str.trim().toUpperCase() || "0";
  let clean2 = num2Str.trim().toUpperCase() || "0";

  const { decimal: dec1 } = parseBaseToDecimal(clean1, base);
  const { decimal: dec2 } = parseBaseToDecimal(clean2, base);
  const decDiff = dec1 - dec2;
  const isNegative = decDiff < 0;

  // If negative, swap operands and prefix minus to result
  if (isNegative) {
    const temp = clean1;
    clean1 = clean2;
    clean2 = temp;
  }

  // Split into int and frac parts
  const [int1 = "0", frac1 = ""] = clean1.split(".");
  const [int2 = "0", frac2 = ""] = clean2.split(".");

  const maxFracLen = Math.max(frac1.length, frac2.length);
  const pFrac1 = frac1.padEnd(maxFracLen, "0");
  const pFrac2 = frac2.padEnd(maxFracLen, "0");

  const maxIntLen = Math.max(int1.length, int2.length);
  const pInt1 = int1.padStart(maxIntLen, "0");
  const pInt2 = int2.padStart(maxIntLen, "0");

  const full1 = pInt1 + pFrac1;
  const full2 = pInt2 + pFrac2;

  const columns: ColumnSubtractionStep[] = [];
  let borrow = 0;
  const resDigits: string[] = [];

  for (let i = full1.length - 1; i >= 0; i--) {
    const digitA = full1[i];
    const digitB = full2[i];
    const valA = DIGITS.indexOf(digitA);
    const valB = DIGITS.indexOf(digitB);
    const borrowIn = borrow;

    let effectiveA = valA - borrowIn;
    let borrowOut = 0;

    if (effectiveA < valB) {
      effectiveA += base;
      borrowOut = 1;
    }

    const diff = effectiveA - valB;
    const resDigit = DIGITS[diff];

    columns.unshift({
      col: i,
      digitA,
      digitB,
      valA,
      valB,
      borrowIn,
      effectiveA,
      resDigit,
      borrowOut,
      explanation:
        borrowIn > 0
          ? `${valA} - ${borrowIn} (borrowed) = ${valA - borrowIn}. Since ${valA - borrowIn} < ${valB}, borrow ${base} from left: (${valA - borrowIn} + ${base}) - ${valB} = ${diff}`
          : borrowOut > 0
          ? `${valA} < ${valB}, borrow ${base} from left: (${valA} + ${base}) - ${valB} = ${diff}`
          : `${valA} - ${valB} = ${diff}`
    });

    resDigits.unshift(resDigit);
    borrow = borrowOut;
  }

  let finalResult: string;
  if (maxFracLen > 0) {
    const splitIndex = resDigits.length - maxFracLen;
    const intRes = resDigits.slice(0, splitIndex).join("") || "0";
    const fracRes = resDigits.slice(splitIndex).join("");
    finalResult = `${intRes}.${fracRes}`;
  } else {
    finalResult = resDigits.join("") || "0";
  }

  // Clean leading zeros
  const [fInt, fFrac] = finalResult.split(".");
  const cleanInt = fInt.replace(/^0+/, "") || "0";
  finalResult = fFrac !== undefined ? `${cleanInt}.${fFrac}` : cleanInt;

  if (isNegative) {
    finalResult = `-${finalResult}`;
  }

  return { result: finalResult, columns, dec1, dec2, decDiff, isNegative };
}

/**
 * Helper: multiply a non-negative integer string in `base` by a single digit value (0 <= d < base)
 */
function multiplyBaseStringByDigit(numDigits: string, digitVal: number, base: number): string {
  if (digitVal === 0 || /^0+$/.test(numDigits)) return "0";
  let carry = 0;
  const out: string[] = [];
  for (let i = numDigits.length - 1; i >= 0; i--) {
    const prod = DIGITS.indexOf(numDigits[i]) * digitVal + carry;
    out.unshift(DIGITS[prod % base]);
    carry = Math.floor(prod / base);
  }
  while (carry > 0) {
    out.unshift(DIGITS[carry % base]);
    carry = Math.floor(carry / base);
  }
  return out.join("").replace(/^0+/, "") || "0";
}

/**
 * Base Arithmetic: Multiplication (supports arbitrary base 2..16 and fractional numbers)
 */
export function performBaseMultiplication(
  num1Str: string,
  num2Str: string,
  base: number
): BaseMultiplicationResult {
  const clean1 = num1Str.trim().toUpperCase() || "0";
  const clean2 = num2Str.trim().toUpperCase() || "0";

  const { decimal: dec1 } = parseBaseToDecimal(clean1, base);
  const { decimal: dec2 } = parseBaseToDecimal(clean2, base);
  const decProduct = dec1 * dec2;

  const [int1 = "0", frac1 = ""] = clean1.split(".");
  const [int2 = "0", frac2 = ""] = clean2.split(".");

  const totalFracLen = frac1.length + frac2.length;
  const digits1 = (int1 + frac1).replace(/^0+/, "") || "0";
  const digits2 = int2 + frac2;

  const partialSteps: MultiplicationPartialStep[] = [];
  let runningSum = "0";

  for (let i = digits2.length - 1; i >= 0; i--) {
    const shift = digits2.length - 1 - i;
    const mDigit = digits2[i];
    const mVal = DIGITS.indexOf(mDigit);
    const partialBase = multiplyBaseStringByDigit(digits1, mVal, base);
    const shifted = partialBase === "0" ? "0" : `${partialBase}${"0".repeat(shift)}`;

    runningSum = performBaseAddition(runningSum, shifted, base).result;

    partialSteps.push({
      stepIndex: shift + 1,
      multiplierDigit: mDigit,
      multiplierVal: mVal,
      shift,
      partialProductBase: partialBase,
      shiftedPartialBase: shifted,
      explanation: `Multiply (${digits1})₍${base}₎ × ${mDigit} (${mVal}₁₀) = ${partialBase}₍${base}₎${
        shift > 0 ? `, shift left by ${shift} position${shift > 1 ? "s" : ""} → ${shifted}` : ""
      }`
    });
  }

  let finalResult = runningSum;
  if (totalFracLen > 0) {
    const padded = runningSum.padStart(totalFracLen + 1, "0");
    const splitPos = padded.length - totalFracLen;
    const resInt = padded.slice(0, splitPos).replace(/^0+/, "") || "0";
    const resFrac = padded.slice(splitPos).replace(/0+$/, "");
    finalResult = resFrac ? `${resInt}.${resFrac}` : resInt;
  }

  return {
    result: finalResult,
    dec1,
    dec2,
    decProduct,
    partialSteps
  };
}

/**
 * Base Arithmetic: Division (supports arbitrary base 2..16, long-division steps & fractional quotient)
 */
export function performBaseDivision(
  num1Str: string,
  num2Str: string,
  base: number
): BaseDivisionResult {
  const clean1 = num1Str.trim().toUpperCase() || "0";
  const clean2 = num2Str.trim().toUpperCase() || "0";

  const { decimal: dec1 } = parseBaseToDecimal(clean1, base);
  const { decimal: dec2 } = parseBaseToDecimal(clean2, base);

  if (dec2 === 0) {
    return {
      quotient: "Undefined",
      integerQuotient: "Undefined",
      remainder: "0",
      dec1,
      dec2,
      decQuotient: NaN,
      isExactInteger: false,
      steps: [],
      error: "Cannot divide by zero (ভাজক ০ হতে পারে না)!"
    };
  }

  const decQuotient = dec1 / dec2;
  const { resultStr: fullQuotient } = decimalToBase(decQuotient, base, 6);

  const hasFraction = clean1.includes(".") || clean2.includes(".");
  const steps: LongDivisionStep[] = [];

  if (!hasFraction) {
    // Perform integer long division step-by-step in base
    const intQuotientVal = Math.floor(dec1 / dec2);
    const remVal = dec1 - intQuotientVal * dec2;
    const integerQuotient = decimalToBase(intQuotientVal, base, 0).resultStr;
    const remainder = decimalToBase(remVal, base, 0).resultStr;

    const dividendDigits = clean1.replace(/^0+/, "") || "0";
    let currentRemDec = 0;

    for (let i = 0; i < dividendDigits.length; i++) {
      const ch = dividendDigits[i];
      const digitVal = DIGITS.indexOf(ch);
      const workingDec = currentRemDec * base + digitVal;
      const qDigitVal = Math.floor(workingDec / dec2);
      const qDigit = DIGITS[qDigitVal];
      const prodDec = qDigitVal * dec2;
      const nextRemDec = workingDec - prodDec;

      const workingBase = decimalToBase(workingDec, base, 0).resultStr;
      const prodBase = decimalToBase(prodDec, base, 0).resultStr;
      const nextRemBase = decimalToBase(nextRemDec, base, 0).resultStr;

      steps.push({
        stepIndex: i + 1,
        broughtDownDigit: ch,
        currentDividendBase: workingBase,
        currentDividendDec: workingDec,
        quotientDigit: qDigit,
        productBase: prodBase,
        remainderBase: nextRemBase,
        remainderDec: nextRemDec,
        explanation: `Bring down '${ch}' → working value (${workingBase})₍${base}₎ = ${workingDec}₁₀. ${workingDec} ÷ ${dec2} = ${qDigitVal} (digit '${qDigit}'), remainder ${nextRemBase}₍${base}₎ (${nextRemDec}₁₀).`
      });

      currentRemDec = nextRemDec;
    }

    return {
      quotient: remVal === 0 ? integerQuotient : fullQuotient,
      integerQuotient,
      remainder,
      dec1,
      dec2,
      decQuotient,
      isExactInteger: remVal === 0,
      steps
    };
  }

  // Fractional inputs: scale both to integers by base^maxFrac and provide exact base conversion
  const frac1Len = (clean1.split(".")[1] || "").length;
  const frac2Len = (clean2.split(".")[1] || "").length;
  const scalePow = Math.max(frac1Len, frac2Len);
  const scaleFactor = Math.pow(base, scalePow);
  const scaledA = Math.round(dec1 * scaleFactor);
  const scaledB = Math.round(dec2 * scaleFactor);
  const intQ = Math.floor(scaledA / scaledB);
  const remScaled = scaledA - intQ * scaledB;

  const integerQuotient = decimalToBase(intQ, base, 0).resultStr;
  const remainder = decimalToBase(remScaled / scaleFactor, base, 6).resultStr;

  steps.push({
    stepIndex: 1,
    broughtDownDigit: clean1,
    currentDividendBase: clean1,
    currentDividendDec: dec1,
    quotientDigit: fullQuotient,
    productBase: clean2,
    remainderBase: remainder,
    remainderDec: remScaled / scaleFactor,
    explanation: `Converted (${clean1})₍${base}₎ = ${dec1}₁₀ and (${clean2})₍${base}₎ = ${dec2}₁₀, divided to ${decQuotient.toFixed(
      6
    )}₁₀, and converted back to Base ${base} → (${fullQuotient})₍${base}₎.`
  });

  return {
    quotient: fullQuotient,
    integerQuotient,
    remainder,
    dec1,
    dec2,
    decQuotient,
    isExactInteger: Math.abs(decQuotient - Math.round(decQuotient)) < 1e-9,
    steps
  };
}

/**
 * 2's Complement Subtraction Engine
 * Implements A - B = A + (-B) using 2's complement of B.
 * Standard HSC ICT Chapter 3 specification with 8-bit or 16-bit registers.
 */
export function calculateTwosComplement(
  numA: number,
  numB: number,
  bitWidth: 8 | 16 = 8
): TwosComplementResult {
  const maxPos = Math.pow(2, bitWidth - 1) - 1; // 127 for 8-bit
  const minNeg = -Math.pow(2, bitWidth - 1); // -128 for 8-bit
  const inRange = numA >= minNeg && numA <= maxPos && numB >= minNeg && numB <= maxPos;

  // Convert positive magnitude of A and B to binary padded to bitWidth
  const absA = Math.abs(numA);
  const absB = Math.abs(numB);

  const binPosA = absA.toString(2).padStart(bitWidth, "0");
  const binPosB = absB.toString(2).padStart(bitWidth, "0");

  // Determine true representation of A in register
  let regA: string;
  if (numA >= 0) {
    regA = binPosA;
  } else {
    // 2's complement of A if A is negative
    const onesA = binPosA.split("").map((b) => (b === "0" ? "1" : "0")).join("");
    const twosAInt = parseInt(onesA, 2) + 1;
    regA = twosAInt.toString(2).slice(-bitWidth).padStart(bitWidth, "0");
  }

  // Subtrahend is (-B). If numB > 0, we need 2's complement of +B to represent -B.
  // If numB < 0, then -(-B) = +|B|, which is just positive representation!
  // In standard Board questions, the task is A - B where B is a positive integer.
  const onesB = binPosB.split("").map((b) => (b === "0" ? "1" : "0")).join("");
  const twosBInt = parseInt(onesB, 2) + 1;
  const twosCompB = twosBInt.toString(2).slice(-bitWidth).padStart(bitWidth, "0");

  // Target representation to add to A:
  // We want to add (-B). If B >= 0, that's twosCompB.
  const toAddBits = numB >= 0 ? twosCompB : binPosB;

  // Perform column addition of regA and toAddBits
  const additionColumns: TwosComplementResult["additionColumns"] = [];
  let carry = 0;
  const sumBitsArr: string[] = [];

  for (let i = bitWidth - 1; i >= 0; i--) {
    const bitA = regA[i];
    const bitB = toAddBits[i];
    const vA = parseInt(bitA, 2);
    const vB = parseInt(bitB, 2);
    const carryIn = carry;

    const total = vA + vB + carryIn;
    const sumBit = (total % 2).toString();
    const carryOut = Math.floor(total / 2);

    additionColumns.unshift({
      bitIndex: bitWidth - 1 - i,
      bitA,
      bitB,
      carryIn,
      sumBit,
      carryOut
    });

    sumBitsArr.unshift(sumBit);
    carry = carryOut;
  }

  const resultBits = sumBitsArr.join("");
  const carryBit = carry > 0 ? "1" : null;
  const carryDiscarded = carry > 0;
  const rawSumBinary = carry > 0 ? `1${resultBits}` : resultBits;

  // Sign bit of result (MSB)
  const signBitResult = resultBits[0];
  const isPositive = signBitResult === "0";

  // Calculate decimal result of A - B
  const decimalResult = numA - numB;

  // Find magnitude binary
  let magnitudeBinary: string;
  if (isPositive) {
    magnitudeBinary = resultBits;
  } else {
    // Take 2's complement again to find magnitude of negative result
    const onesRes = resultBits.split("").map((b) => (b === "0" ? "1" : "0")).join("");
    const twosResInt = parseInt(onesRes, 2) + 1;
    magnitudeBinary = twosResInt.toString(2).slice(-bitWidth).padStart(bitWidth, "0");
  }

  // Model Answer Text Generation (English & Bengali NCTB format)
  const boardAnswerBangla = `
[উদ্দীপক সমাধান: ২ এর পরিপূরক (2's Complement) পদ্ধতিতে ${numA} থেকে ${numB} এর বিয়োগফল নির্ণয়]

১. রেজিস্টারের আকার নির্ধারণ:
এখানে উপাত্তগুলোকে ${bitWidth}-বিট রেজিস্টারে স্থাপন করতে হবে। (${bitWidth}-বিট রেজিস্টারের সীমা: ${minNeg} থেকে +${maxPos})

২. সংখ্যার বাইনারি রূপ:
• প্রথম সংখ্যা (${numA})১০ = +${absA} এর ${bitWidth}-বিট বাইনারি: ${regA}
• দ্বিতীয় সংখ্যা (${numB})১০ = +${absB} এর ${bitWidth}-বিট বাইনারি: ${binPosB}

৩. বিয়োগের নিয়ম (যোগের মাধ্যমে বিয়োগ):
কম্পিউটার সরাসরি বিয়োগ করতে পারে না; তাই ২ এর পরিপূরক ব্যবহার করে যোগের মাধ্যমে বিয়োগ সম্পন্ন করা হয়:
${numA} - ${numB} = ${numA} + (-${numB})

৪. (-${numB}) এর ২ এর পরিপূরক নির্ণয়:
• (+${absB}) এর বাইনারি মান    = ${binPosB}
• ১ এর পরিপূরক (1's Comp)  = ${onesB}  (বিট উল্টিয়ে)
• ১ যোগ করে (২ এর পরিপূরক)  = ${twosCompB} (যা -${numB} নির্দেশ করে)

৫. বাইনারি যোগ:
   ${regA}  (+${numA})
 + ${twosCompB}  (-${numB})
-----------------------
${rawSumBinary}

৬. ফলাফল বিশ্লেষণ:
• রেজিস্টারের আকার ${bitWidth} বিট। ${
    carryDiscarded
      ? `যোগফলে ${bitWidth + 1}তম বিট অর্থাৎ ক্যারি বিট (Carry Bit = 1) উৎপন্ন হয়েছে। রেজিস্টারের সীমা অতিক্রম করায় ক্যারি বিট বাতিল/উপেক্ষা করা হলো।`
      : `যোগফলে কোনো অতিরিক্ত ক্যারি বিট নেই।`
  }
• নির্ণেয় মান: ${resultBits}
• চিহ্ন বিট (Sign Bit / MSB): ${signBitResult} (${
    isPositive
      ? "চিহ্ন বিট 0 হওয়ায় ফলাফলটি ধনাত্মক (+)"
      : "চিহ্ন বিট 1 হওয়ায় ফলাফলটি ঋণাত্মক (-)। ঋণাত্মক সংখ্যা ২ এর পরিপূরক আকারে থাকে।"
  })
${
  !isPositive
    ? `• মূল মান জানার জন্য ফলাফলটির পুনরায় ২ এর পরিপূরক নিলে পাওয়া যায়: ${magnitudeBinary} (দশমিকে ${Math.abs(
        decimalResult
      )})`
    : ""
}

অতএব, ২ এর পরিপূরক পদ্ধতিতে নির্ণেয় বিয়োগফল = (${decimalResult})১০ বা (${resultBits})২
`.trim();

  const boardAnswerEnglish = `
[Board Model Answer: Subtraction of ${numA} and ${numB} using 2's Complement]

1. Register Configuration:
Using a standard ${bitWidth}-bit register (Valid range: ${minNeg} to +${maxPos}).

2. True Binary Representation:
• Operand A (${numA})10 = ${regA}
• Operand B (${numB})10 = ${binPosB}

3. Arithmetic Principle:
Subtraction is computed via adder logic: A - B = A + (-B).
Therefore, we find the 2's complement of B to represent (-B).

4. Deriving 2's Complement of ${numB}:
• True binary of +${absB}:     ${binPosB}
• 1's Complement (bit flip): ${onesB}
• Add +1 for 2's Complement: ${twosCompB} (represents -${numB})

5. Binary Column Addition:
   ${regA}  (+${numA})
 + ${twosCompB}  (-${numB})
------------------------
${rawSumBinary}

6. Bit Analysis & Overflow:
• Register width is ${bitWidth}-bit. ${
    carryDiscarded
      ? `The ${bitWidth + 1}th carry bit is 1. As the register size is ${bitWidth}-bit, the end-around carry bit is discarded.`
      : `No carry overflow generated.`
  }
• Stored Register Result: ${resultBits}
• Sign Bit (MSB): ${signBitResult} (${
    isPositive ? "0 indicates Positive result (+)" : "1 indicates Negative result (-)"
  })
${
  !isPositive
    ? `• Since sign bit is 1, the result is in 2's complement form. Taking 2's complement again gives magnitude: ${magnitudeBinary} (${Math.abs(
        decimalResult
      )}10)`
    : ""
}

Final Answer: (${decimalResult})10 = (${resultBits})2 (Signed 2's Complement)
`.trim();

  return {
    operandA: numA,
    operandB: numB,
    operation: "A - B",
    bitWidth,
    maxPositive: maxPos,
    minNegative: minNeg,
    inRange,
    binA: regA,
    signBitA: regA[0],
    binB: binPosB,
    onesCompB: onesB,
    twosCompB: twosCompB,
    signBitB: binPosB[0],
    additionColumns,
    rawSumBinary,
    carryBit,
    carryDiscarded,
    resultBits,
    signBitResult,
    isPositive,
    magnitudeBinary,
    decimalResult,
    boardAnswerEnglish,
    boardAnswerBangla
  };
}
