import { useState } from 'react';
import { openAIService } from '../services/OpenAIService';

function AnalysisBox() {
  const [analysisResult, setAnalysisResult] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleAnalyze = async () => {
    setIsLoading(true);
    setAnalysisResult('');

    try {
      // OpenAIService will fetch log return and news data internally
      const recommendation = await openAIService.getTradingRecommendation();
      setAnalysisResult(recommendation);
    } catch (error) {
      console.error('Error during analysis:', error);
      setAnalysisResult('Có lỗi xảy ra khi phân tích. Vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleTest = async () => {
    setIsLoading(true);
    setAnalysisResult('');

    try {
      // Use testAI with fixed logReturn = 1%
      const recommendation = await openAIService.testAI();
      setAnalysisResult(recommendation);
    } catch (error) {
      console.error('Error during test:', error);
      setAnalysisResult('Có lỗi xảy ra khi test. Vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
  };

  // Helper function to extract and format recommendation
  const getRecommendationStyle = (result: string) => {
    const upperResult = result.toUpperCase();
    if (upperResult.includes('MUA') || upperResult.includes('BUY')) {
      return { color: 'text-green-600', bg: 'bg-green-100', border: 'border-green-500', icon: '📈' };
    } else if (upperResult.includes('BÁN') || upperResult.includes('SELL')) {
      return { color: 'text-red-600', bg: 'bg-red-100', border: 'border-red-500', icon: '📉' };
    } else if (upperResult.includes('GIỮ') || upperResult.includes('HOLD')) {
      return { color: 'text-yellow-600', bg: 'bg-yellow-100', border: 'border-yellow-500', icon: '⏸️' };
    }
    return { color: 'text-gray-600', bg: 'bg-gray-100', border: 'border-gray-500', icon: '📊' };
  };

  const recommendationStyle = analysisResult ? getRecommendationStyle(analysisResult) : null;

  return (
    <div className="w-full bg-white rounded-lg shadow-md flex flex-col h-[500px]">
      <div className="p-4 border-b">
        <h2 className="text-lg font-semibold">Phân tích với Agent</h2>
      </div>
      <div className="flex-1 overflow-y-auto p-4">
        {analysisResult && recommendationStyle && (
          <div className={`${recommendationStyle.bg} border-l-4 ${recommendationStyle.border} p-6 rounded-r-lg`}>
            <div className="flex items-center mb-3">
              <span className="text-3xl mr-3">{recommendationStyle.icon}</span>
              <h3 className={`font-bold text-xl ${recommendationStyle.color}`}>
                Kết luận từ AI Agent
              </h3>
            </div>
            <div className="bg-white bg-opacity-70 p-4 rounded-lg shadow-sm">
              <div className="text-gray-800 whitespace-pre-wrap leading-relaxed text-lg space-y-2">
                {analysisResult.split('\n').map((line, index) => {
                  // Format headings (lines starting with **)
                  if (line.trim().startsWith('**') && line.trim().endsWith('**')) {
                    const headingText = line.trim().replace(/\*\*/g, '');
                    return (
                      <div key={index} className="font-bold text-gray-900 mt-3 mb-1">
                        {headingText}
                      </div>
                    );
                  }
                  // Format bullet points
                  if (line.trim().startsWith('-')) {
                    return (
                      <div key={index} className="ml-4 text-gray-700">
                        {line.trim()}
                      </div>
                    );
                  }
                  // Regular text
                  return (
                    <div key={index} className="text-gray-700">
                      {line}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
        {!analysisResult && !isLoading && (
          <div className="text-center text-gray-500 py-8">
            <div className="text-4xl mb-2">🤖</div>
            <p>Nhấn nút "Phân tích" hoặc "Test (1%)" để nhận kết luận từ AI Agent</p>
          </div>
        )}
        {isLoading && (
          <div className="text-center text-gray-500 py-8">
            <div className="animate-spin text-4xl mb-2">⏳</div>
            <p>Đang phân tích...</p>
          </div>
        )}
      </div>
      <div className="p-4 border-t flex justify-center gap-4">
        <button
          onClick={handleAnalyze}
          disabled={isLoading}
          className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center gap-2"
        >
          <span>🔍</span>
          <span>{isLoading ? 'Đang phân tích...' : 'Phân tích'}</span>
        </button>
        <button
          onClick={handleTest}
          disabled={isLoading}
          className="px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center gap-2"
        >
          <span>🧪</span>
          <span>{isLoading ? 'Đang test...' : 'Test (1%)'}</span>
        </button>
      </div>
    </div>
  );
}

export default AnalysisBox;