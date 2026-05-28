// API service for external calls
import BinanceService from './BinanceService';

const binanceService = new BinanceService();

export const fetchCryptoData = async (): Promise<any> => {
  // Fetch candlestick data from Binance
  try {
    const klines = await binanceService.getData(100, '12h', 'BTCUSDT');
    // For demo, return the latest close price as logReturn
    const latestKline = klines[klines.length - 1];
    const closePrice = parseFloat(latestKline.close);
    // Simulate log return (placeholder calculation)
    const logReturn = ((closePrice - parseFloat(klines[0].close)) / parseFloat(klines[0].close)) * 100;
    return { logReturn, klines };
  } catch (error) {
    console.error('Error fetching crypto data:', error);
    return { logReturn: 5.2, klines: [] };
  }
}

