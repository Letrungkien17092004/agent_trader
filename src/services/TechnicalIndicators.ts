// Technical indicator calculations for crypto chart analysis

export interface IndicatorData {
  rsi?: (number | null)[];
  macd?: {
    macdLine: (number | null)[];
    signalLine: (number | null)[];
    histogram: (number | null)[];
  };
  bollingerBands?: {
    upper: (number | null)[];
    middle: (number | null)[];
    lower: (number | null)[];
  };
}

/**
 * Calculate Relative Strength Index (RSI)
 * @param prices - Array of closing prices
 * @param period - RSI period (default: 14)
 * @returns Array of RSI values (null for early periods)
 */
export function calculateRSI(prices: number[], period: number = 14): (number | null)[] {
  if (prices.length < period + 1) {
    return new Array(prices.length).fill(null);
  }

  const rsi: (number | null)[] = new Array(prices.length).fill(null);
  let gains = 0;
  let losses = 0;

  // Calculate initial average gains and losses
  for (let i = 1; i <= period; i++) {
    const change = prices[i] - prices[i - 1];
    if (change > 0) {
      gains += change;
    } else {
      losses -= change; // losses are positive
    }
  }

  let avgGain = gains / period;
  let avgLoss = losses / period;

  // Calculate first RSI
  const rs = avgGain / (avgLoss || 1); // Avoid division by zero
  rsi[period] = 100 - (100 / (1 + rs));

  // Calculate remaining RSI values using Wilder's smoothing
  for (let i = period + 1; i < prices.length; i++) {
    const change = prices[i] - prices[i - 1];
    const gain = change > 0 ? change : 0;
    const loss = change < 0 ? -change : 0;

    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;

    const rs = avgGain / (avgLoss || 1); // Avoid division by zero
    rsi[i] = 100 - (100 / (1 + rs));
  }

  return rsi;
}

/**
 * Calculate Moving Average Convergence Divergence (MACD)
 * @param prices - Array of closing prices
 * @param fastPeriod - Fast EMA period (default: 12)
 * @param slowPeriod - Slow EMA period (default: 26)
 * @param signalPeriod - Signal line period (default: 9)
 * @returns MACD data with macdLine, signalLine, and histogram
 */
export function calculateMACD(
  prices: number[],
  fastPeriod: number = 12,
  slowPeriod: number = 26,
  signalPeriod: number = 9
): { macdLine: (number | null)[]; signalLine: (number | null)[]; histogram: (number | null)[] } {
  // Calculate EMAs
  const emaFast = calculateEMA(prices, fastPeriod);
  const emaSlow = calculateEMA(prices, slowPeriod);

  // Calculate MACD line
  const macdLine: (number | null)[] = [];
  for (let i = 0; i < prices.length; i++) {
    if (emaFast[i] !== null && emaSlow[i] !== null) {
      macdLine.push((emaFast[i] as number) - (emaSlow[i] as number));
    } else {
      macdLine.push(null);
    }
  }

  // Calculate signal line (EMA of MACD line)
  const validMacd = macdLine.filter((v) => v !== null) as number[];
  const signalLineValues = calculateEMA(validMacd, signalPeriod);

  // Align signal line with macd line
  const signalLine: (number | null)[] = new Array(macdLine.length).fill(null);
  let signalIndex = 0;
  for (let i = 0; i < macdLine.length; i++) {
    if (macdLine[i] !== null) {
      if (signalIndex < signalLineValues.length) {
        signalLine[i] = signalLineValues[signalIndex];
        signalIndex++;
      }
    }
  }

  // Calculate histogram
  const histogram: (number | null)[] = [];
  for (let i = 0; i < macdLine.length; i++) {
    if (macdLine[i] !== null && signalLine[i] !== null) {
      histogram.push((macdLine[i] as number) - (signalLine[i] as number));
    } else {
      histogram.push(null);
    }
  }

  return { macdLine, signalLine, histogram };
}

/**
 * Calculate Exponential Moving Average (EMA)
 * @param prices - Array of prices
 * @param period - EMA period
 * @returns Array of EMA values (null for early periods)
 */
function calculateEMA(prices: number[], period: number): (number | null)[] {
  if (prices.length < period) {
    return new Array(prices.length).fill(null);
  }

  const multiplier = 2 / (period + 1);
  const ema: (number | null)[] = new Array(prices.length).fill(null);

  // Calculate first EMA as simple moving average
  let sum = 0;
  for (let i = 0; i < period; i++) {
    sum += prices[i];
  }
  ema[period - 1] = sum / period;

  // Calculate remaining EMA values
  for (let i = period; i < prices.length; i++) {
    ema[i] = (prices[i] - (ema[i - 1] as number)) * multiplier + (ema[i - 1] as number);
  }

  return ema;
}

/**
 * Calculate Bollinger Bands
 * @param prices - Array of closing prices
 * @param period - Moving average period (default: 20)
 * @param stdDev - Standard deviation multiplier (default: 2)
 * @returns Bollinger Bands data with upper, middle, and lower bands
 */
export function calculateBollingerBands(
  prices: number[],
  period: number = 20,
  stdDev: number = 2
): { upper: (number | null)[]; middle: (number | null)[]; lower: (number | null)[] } {
  const upper: (number | null)[] = [];
  const middle: (number | null)[] = [];
  const lower: (number | null)[] = [];

  for (let i = 0; i < prices.length; i++) {
    if (i < period - 1) {
      upper.push(null);
      middle.push(null);
      lower.push(null);
    } else {
      // Calculate simple moving average
      let sum = 0;
      for (let j = i - period + 1; j <= i; j++) {
        sum += prices[j];
      }
      const sma = sum / period;

      // Calculate standard deviation
      let variance = 0;
      for (let j = i - period + 1; j <= i; j++) {
        variance += Math.pow(prices[j] - sma, 2);
      }
      const std = Math.sqrt(variance / period);

      middle.push(sma);
      upper.push(sma + stdDev * std);
      lower.push(sma - stdDev * std);
    }
  }

  return { upper, middle, lower };
}

/**
 * Calculate all technical indicators
 * @param prices - Array of closing prices
 * @returns Object containing all indicator data
 */
export function calculateAllIndicators(prices: number[]): IndicatorData {
  return {
    rsi: calculateRSI(prices),
    macd: calculateMACD(prices),
    bollingerBands: calculateBollingerBands(prices),
  };
}