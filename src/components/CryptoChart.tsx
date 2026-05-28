import { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import BinanceService from '../services/BinanceService';
import { calculateAllIndicators } from '../services/TechnicalIndicators';

interface ChartData {
  name: string;
  price: number;
  rsi?: number | null;
  macd?: number | null;
  macdSignal?: number | null;
  macdHistogram?: number | null;
  bbUpper?: number | null;
  bbMiddle?: number | null;
  bbLower?: number | null;
}

function CryptoChart() {
  const [data, setData] = useState<ChartData[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [showRSI, setShowRSI] = useState<boolean>(false);
  const [showMACD, setShowMACD] = useState<boolean>(false);
  const [showBB, setShowBB] = useState<boolean>(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const binanceService = new BinanceService();
        const klines = await binanceService.getData(100, '12h', 'BTCUSDT');

        const prices = klines.map(k => parseFloat(k.close));
        const indicators = calculateAllIndicators(prices);

        const chartData: ChartData[] = klines.map((kline, index) => {
          const date = new Date(kline.openTime);
          const formattedDate = `${date.getMonth() + 1}/${date.getDate()} ${date.getHours()}:${date.getMinutes().toString().padStart(2, '0')}`;

          const chartPoint: ChartData = {
            name: formattedDate,
            price: parseFloat(kline.close),
          };

          // Add indicators if available
          if (indicators.rsi && indicators.rsi[index] !== null) {
            chartPoint.rsi = indicators.rsi[index];
          }
          if (indicators.macd) {
            if (indicators.macd.macdLine[index] !== null) {
              chartPoint.macd = indicators.macd.macdLine[index] ?? undefined;
            }
            if (indicators.macd.signalLine[index] !== null) {
              chartPoint.macdSignal = indicators.macd.signalLine[index] ?? undefined;
            }
            if (indicators.macd.histogram[index] !== null) {
              chartPoint.macdHistogram = indicators.macd.histogram[index] ?? undefined;
            }
          }
          if (indicators.bollingerBands) {
            if (indicators.bollingerBands.upper[index] !== null) {
              chartPoint.bbUpper = indicators.bollingerBands.upper[index] ?? undefined;
            }
            if (indicators.bollingerBands.middle[index] !== null) {
              chartPoint.bbMiddle = indicators.bollingerBands.middle[index] ?? undefined;
            }
            if (indicators.bollingerBands.lower[index] !== null) {
              chartPoint.bbLower = indicators.bollingerBands.lower[index] ?? undefined;
            }
          }

          return chartPoint;
        });

        setData(chartData);
        setError(null);
      } catch (err) {
        console.error('Error fetching chart data:', err);
        setError('Không thể tải dữ liệu biểu đồ');
        // Fallback to demo data
        setData([
          { name: 'Day 1', price: 45000 },
          { name: 'Day 2', price: 46000 },
          { name: 'Day 3', price: 45500 },
          { name: 'Day 4', price: 47000 },
          { name: 'Day 5', price: 46500 },
          { name: 'Day 6', price: 48000 },
          { name: 'Day 7', price: 47500 },
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="w-full bg-white rounded-lg shadow-md p-4">
      <div className="flex justify-between items-center mb-2">
        <h2 className="text-lg font-semibold">Giá Bitcoin (BTC/USDT) - 12h candles</h2>
        <div className="flex gap-2">
          <button
            onClick={() => setShowBB(!showBB)}
            className={`px-3 py-1 rounded text-sm ${showBB ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-700'}`}
          >
            Bollinger Bands
          </button>
          <button
            onClick={() => setShowRSI(!showRSI)}
            className={`px-3 py-1 rounded text-sm ${showRSI ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-700'}`}
          >
            RSI
          </button>
          <button
            onClick={() => setShowMACD(!showMACD)}
            className={`px-3 py-1 rounded text-sm ${showMACD ? 'bg-purple-500 text-white' : 'bg-gray-200 text-gray-700'}`}
          >
            MACD
          </button>
        </div>
      </div>

      {loading && <div className="text-center text-gray-500 py-8">Đang tải dữ liệu...</div>}
      {error && <div className="text-center text-red-500 py-2">{error}</div>}

      {!loading && data.length > 0 && (
        <div className="space-y-2">
          {/* Price Chart with Bollinger Bands */}
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={data}
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis domain={['auto', 'auto']} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="price" stroke="#8884d8" name="Giá" activeDot={{ r: 6 }} />
                {showBB && (
                  <>
                    <Line type="monotone" dataKey="bbUpper" stroke="#ff6b6b" name="BB Upper" dot={false} />
                    <Line type="monotone" dataKey="bbMiddle" stroke="#ffd93d" name="BB Middle" dot={false} />
                    <Line type="monotone" dataKey="bbLower" stroke="#6bcb77" name="BB Lower" dot={false} />
                  </>
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* RSI Chart */}
          {showRSI && (
            <div className="h-40">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={data}
                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="rsi" stroke="#22c55e" name="RSI" dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* MACD Chart */}
          {showMACD && (
            <div className="h-40">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={data}
                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="macd" stroke="#a855f7" name="MACD" dot={false} />
                  <Line type="monotone" dataKey="macdSignal" stroke="#f97316" name="Signal" dot={false} />
                  <Line type="monotone" dataKey="macdHistogram" stroke="#64748b" name="Histogram" dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default CryptoChart;