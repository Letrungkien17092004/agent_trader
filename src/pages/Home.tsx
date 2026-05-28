import { useState } from 'react';
import Sidebar from '../components/Sidebar';
import CryptoChart from '../components/CryptoChart';
import AnalysisBox from '../components/ChatBox';
import ModelData from '../components/ModelData';

function Home() {
  const [activeTab, setActiveTab] = useState<string>('analysis');

  return (
    <div className="min-h-screen bg-gray-100 flex">
      {/* Sidebar */}
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Main Content */}
      <div className="flex-1 ml-64 p-6">
        {/* Header */}
        <header className="mb-6">
          <h1 className="text-3xl font-bold text-gray-800">
            {activeTab === 'analysis' ? 'Phân tích' : 'Dữ liệu từ mô hình'}
          </h1>
          <p className="text-gray-600 mt-1">
            {activeTab === 'analysis'
              ? 'Phân tích giá cryptocurrency và khuyến nghị giao dịch'
              : 'Dữ liệu dự đoán từ mô hình machine learning'}
          </p>
        </header>

        {/* Tab Content */}
        {activeTab === 'analysis' ? (
          <div className="space-y-4">
            <CryptoChart />
            <AnalysisBox />
          </div>
        ) : (
          <ModelData />
        )}
      </div>
    </div>
  );
}

export default Home;