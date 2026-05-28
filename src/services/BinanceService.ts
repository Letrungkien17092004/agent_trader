import axios, { AxiosResponse } from 'axios';

// Binance API endpoint for klines (candlestick data)
const BINANCE_API_BASE = 'https://api.binance.com/api/v3';

interface Kline {
  openTime: number;
  open: string;
  high: string;
  low: string;
  close: string;
  volume: string;
  closeTime: number;
  quoteAssetVolume: string;
  numberOfTrades: number;
  takerBuyBaseAssetVolume: string;
  takerBuyQuoteAssetVolume: string;
  ignore: string;
}

class BinanceService {
  /**
   * Get candlestick data from Binance
   * @param limit - Number of candles to retrieve (default: 100)
   * @param interval - Candle interval (default: '12h')
   * @param symbol - Trading pair symbol (default: 'BTCUSDT')
   * @returns Array of kline data
   */
  async getData(
    limit: number = 100,
    interval: string = '12h',
    symbol: string = 'BTCUSDT'
  ): Promise<Kline[]> {
    try {
      const response: AxiosResponse<any[][]> = await axios.get(
        `${BINANCE_API_BASE}/klines`,
        {
          params: {
            symbol: symbol.toUpperCase(),
            interval: interval,
            limit: limit,
          },
        }
      );

      // Transform raw data to Kline objects
      const klines: Kline[] = response.data.map((kline) => ({
        openTime: kline[0],
        open: kline[1],
        high: kline[2],
        low: kline[3],
        close: kline[4],
        volume: kline[5],
        closeTime: kline[6],
        quoteAssetVolume: kline[7],
        numberOfTrades: kline[8],
        takerBuyBaseAssetVolume: kline[9],
        takerBuyQuoteAssetVolume: kline[10],
        ignore: kline[11],
      }));

      return klines;
    } catch (error) {
      console.error('Error fetching data from Binance:', error);
      throw error;
    }
  }
}

export default BinanceService;