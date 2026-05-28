// Sidebar component for navigation

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

function Sidebar({ activeTab, onTabChange }: SidebarProps) {
  const tabs = [
    { id: 'analysis', label: 'Phân tích', icon: '📊' },
    { id: 'model', label: 'Dữ liệu từ mô hình', icon: '🤖' },
  ];

  return (
    <div className="w-64 bg-gray-800 text-white min-h-screen p-4 fixed left-0 top-0">
      <div className="mb-8">
        <h2 className="text-xl font-bold text-center">Agent Trader</h2>
      </div>
      <nav className="space-y-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`w-full text-left px-4 py-3 rounded-lg flex items-center space-x-3 transition-colors ${
              activeTab === tab.id
                ? 'bg-blue-600 text-white'
                : 'hover:bg-gray-700 text-gray-300'
            }`}
          >
            <span className="text-lg">{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

export default Sidebar;