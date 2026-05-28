import { useState, useEffect } from 'react';

interface ModelPrediction {
  timestamp: string;
  prediction: number;
  confidence: number;
  recommendation: 'buy' | 'sell' | 'hold';
}

function ModelData() {
  const [predictions, setPredictions] = useState<ModelPrediction[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    // Simulate fetching model data
    const fetchModelData = async () => {
      setLoading(true);
      try {
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 1000));

        // Generate mock data
        const mockData: ModelPrediction[] = [];
        const now = new Date();
        for (let i = 0; i < 10; i++) {
          const timestamp = new Date(now.getTime() - i * 3600000); // Each hour back
          const predictions = ['buy', 'sell', 'hold'] as const;
          mockData.push({
            timestamp: timestamp.toISOString(),
            prediction: Math.random() * 10 - 5, // -5 to +5%
            confidence: 0.6 + Math.random() * 0.35, // 60-95%
            recommendation: predictions[Math.floor(Math.random() * 3)],
          });
        }
        setPredictions(mockData);
      } catch (error) {
        console.error('Error fetching model data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchModelData();
  }, []);

  const getRecommendationColor = (rec: string) => {
    switch (rec) {
      case 'buy': return 'text-green-500';
      case 'sell': return 'text-red-500';
      case 'hold': return 'text-yellow-500';
      default: return 'text-gray-500';
    }
  };

  return (
    <div className="p-4">
      <h2 className="text-xl font-semibold mb-4">Dữ liệu dự đoán từ mô hình</h2>

      {loading ? (
        <div className="text-center text-gray-500 py-8">Đang tải dữ liệu mô hình...</div>
      ) : (
        <div className="space-y-4">
          {/* Summary Cards */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-white rounded-lg shadow p-4">
              <div className="text-gray-500 text-sm">Tổng dự đoán</div>
              <div className="text-2xl font-bold">{predictions.length}</div>
            </div>
            <div className="bg-white rounded-lg shadow p-4">
              <div className="text-gray-500 text-sm">Tỷ lệ chính xác (giả định)</div>
              <div className="text-2xl font-bold text-blue-500">85%</div>
            </div>
            <div className="bg-white rounded-lg shadow p-4">
              <div className="text-gray-500 text-sm">Lần cập nhật cuối</div>
              <div className="text-lg font-bold">
                {predictions.length > 0
                  ? new Date(predictions[0].timestamp).toLocaleTimeString()
                  : 'N/A'}
              </div>
            </div>
          </div>

          {/* Predictions Table */}
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Thời gian</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Dự đoán log return</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Độ tin cậy</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Khuyến nghị</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {predictions.map((pred, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {new Date(pred.timestamp).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <span className={pred.prediction >= 0 ? 'text-green-600' : 'text-red-600'}>
                        {pred.prediction >= 0 ? '+' : ''}{pred.prediction.toFixed(2)}%
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {(pred.confidence * 100).toFixed(1)}%
                    </td>
                    <td className={`px-4 py-3 text-sm font-medium ${getRecommendationColor(pred.recommendation)}`}>
                      {pred.recommendation.toUpperCase()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default ModelData;