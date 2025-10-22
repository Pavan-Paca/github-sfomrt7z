import React, { useState, useEffect } from 'react';
import { LineChart, TrendingUp, BarChart, Loader2, RefreshCw, PieChart, Target, Activity } from 'lucide-react';
import { Line, Pie, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  BarElement,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  BarElement
);

interface RealTimeETFDashboardProps {
  darkMode: boolean;
}

interface FundData {
  symbol: string;
  name: string;
  nav: number;
  change: number;
  changePercent: number;
  volume: number;
  totalAssets: string;
  expenseRatio: string;
  yield: string;
  category: string;
  timeSeries: {
    date: string;
    price: number;
  }[];
  historicalData: {
    date: string;
    open: number;
    close: number;
    high: number;
    low: number;
    volume: number;
    percentChange: number;
  }[];
  sectorAllocation: {
    sector: string;
    percentage: number;
    color: string;
  }[];
  topHoldings: {
    name: string;
    percentage: number;
    shares: number;
  }[];
  performance: {
    ytd: number;
    oneYear: number;
    threeYear: number;
    fiveYear: number;
  };
  riskMetrics: {
    beta: number;
    sharpeRatio: number;
    standardDeviation: number;
    maxDrawdown: number;
  };
}

const fundList = [
  { symbol: 'SPY', name: 'SPDR S&P 500 ETF Trust', category: 'Large Cap Blend' },
  { symbol: 'QQQ', name: 'Invesco QQQ Trust', category: 'Technology' },
  { symbol: 'VTI', name: 'Vanguard Total Stock Market ETF', category: 'Total Market' },
  { symbol: 'EEM', name: 'iShares MSCI Emerging Markets ETF', category: 'Emerging Markets' },
  { symbol: 'EFA', name: 'iShares MSCI EAFE ETF', category: 'International Developed' },
  { symbol: 'VOO', name: 'Vanguard S&P 500 ETF', category: 'Large Cap Blend' },
  { symbol: 'IVV', name: 'iShares Core S&P 500 ETF', category: 'Large Cap Blend' },
  { symbol: 'VIG', name: 'Vanguard Dividend Appreciation ETF', category: 'Dividend' },
  { symbol: 'AGG', name: 'iShares Core U.S. Aggregate Bond ETF', category: 'Bonds' },
  { symbol: 'ARKK', name: 'ARK Innovation ETF', category: 'Innovation' },
  { symbol: 'IWM', name: 'iShares Russell 2000 ETF', category: 'Small Cap' },
  { symbol: 'VUG', name: 'Vanguard Growth ETF', category: 'Large Cap Growth' },
  { symbol: 'VTV', name: 'Vanguard Value ETF', category: 'Large Cap Value' },
  { symbol: 'GLD', name: 'SPDR Gold Shares', category: 'Commodities' },
  { symbol: 'VEA', name: 'Vanguard FTSE Developed Markets ETF', category: 'International' },
  { symbol: 'VWO', name: 'Vanguard FTSE Emerging Markets ETF', category: 'Emerging Markets' },
  { symbol: 'IYR', name: 'iShares U.S. Real Estate ETF', category: 'Real Estate' },
  { symbol: 'XLF', name: 'Financial Select Sector SPDR Fund', category: 'Financial' },
  { symbol: 'XLK', name: 'Technology Select Sector SPDR Fund', category: 'Technology' },
  { symbol: 'XLE', name: 'Energy Select Sector SPDR Fund', category: 'Energy' }
];

const generateMockFundData = (symbol: string): FundData => {
  const fund = fundList.find(f => f.symbol === symbol) || fundList[0];
  const basePrice = 100 + Math.random() * 300;
  const changePercent = (Math.random() - 0.5) * 6;
  const change = basePrice * (changePercent / 100);

  // Generate time series data
  const timeSeries = Array.from({ length: 252 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (252 - i));
    const price = basePrice + Math.sin(i * 0.1) * 20 + (Math.random() - 0.5) * 10;
    return {
      date: date.toISOString().split('T')[0],
      price: Math.max(price, 10)
    };
  });

  // Generate historical data
  const historicalData = timeSeries.slice(-30).map((item, i, arr) => {
    const prevPrice = i > 0 ? arr[i - 1].price : item.price;
    const percentChange = ((item.price - prevPrice) / prevPrice) * 100;
    return {
      date: item.date,
      open: item.price * (0.99 + Math.random() * 0.02),
      close: item.price,
      high: item.price * (1 + Math.random() * 0.03),
      low: item.price * (1 - Math.random() * 0.03),
      volume: Math.floor(Math.random() * 50000000) + 1000000,
      percentChange: i > 0 ? percentChange : 0
    };
  });

  // Generate sector allocation
  const sectors = [
    'Technology', 'Healthcare', 'Financial Services', 'Consumer Cyclical',
    'Communication Services', 'Industrials', 'Consumer Defensive', 'Energy',
    'Utilities', 'Real Estate', 'Basic Materials'
  ];
  
  const sectorAllocation = sectors.slice(0, 8).map((sector, i) => ({
    sector,
    percentage: Math.random() * 25 + 2,
    color: `hsl(${i * 45}, 70%, 50%)`
  })).sort((a, b) => b.percentage - a.percentage);

  // Normalize percentages to 100%
  const total = sectorAllocation.reduce((sum, item) => sum + item.percentage, 0);
  sectorAllocation.forEach(item => {
    item.percentage = (item.percentage / total) * 100;
  });

  // Generate top holdings
  const companies = [
    'Apple Inc.', 'Microsoft Corp.', 'Amazon.com Inc.', 'Alphabet Inc.',
    'Tesla Inc.', 'Meta Platforms Inc.', 'NVIDIA Corp.', 'Berkshire Hathaway',
    'Johnson & Johnson', 'JPMorgan Chase & Co.'
  ];

  const topHoldings = companies.slice(0, 5).map(name => ({
    name,
    percentage: Math.random() * 8 + 1,
    shares: Math.floor(Math.random() * 10000000) + 100000
  })).sort((a, b) => b.percentage - a.percentage);

  return {
    symbol,
    name: fund.name,
    nav: basePrice,
    change,
    changePercent,
    volume: Math.floor(Math.random() * 100000000) + 5000000,
    totalAssets: `$${(Math.random() * 500 + 50).toFixed(1)}B`,
    expenseRatio: `${(Math.random() * 0.8 + 0.03).toFixed(2)}%`,
    yield: `${(Math.random() * 4 + 0.5).toFixed(2)}%`,
    category: fund.category,
    timeSeries,
    historicalData,
    sectorAllocation,
    topHoldings,
    performance: {
      ytd: (Math.random() - 0.3) * 30,
      oneYear: (Math.random() - 0.2) * 40,
      threeYear: (Math.random() + 0.2) * 25,
      fiveYear: (Math.random() + 0.5) * 20
    },
    riskMetrics: {
      beta: 0.8 + Math.random() * 0.4,
      sharpeRatio: Math.random() * 2,
      standardDeviation: Math.random() * 20 + 5,
      maxDrawdown: -(Math.random() * 30 + 5)
    }
  };
};

const RealTimeETFDashboard: React.FC<RealTimeETFDashboardProps> = ({ darkMode }) => {
  const [selectedSymbol, setSelectedSymbol] = useState('SPY');
  const [fundData, setFundData] = useState<FundData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, [selectedSymbol]);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Simulate API loading
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const mockData = generateMockFundData(selectedSymbol);
      setFundData(mockData);
    } catch (err: any) {
      setError('Failed to fetch fund data');
      console.error('Fund data error:', err);
    } finally {
      setLoading(false);
    }
  };

  const createPriceChart = () => {
    if (!fundData) return null;

    return {
      labels: fundData.timeSeries.slice(-60).map(item => item.date),
      datasets: [
        {
          label: 'NAV',
          data: fundData.timeSeries.slice(-60).map(item => item.price),
          borderColor: '#3b82f6',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          tension: 0.3,
          fill: true,
          pointRadius: 0,
          pointHoverRadius: 4
        }
      ]
    };
  };

  const createSectorChart = () => {
    if (!fundData) return null;

    return {
      labels: fundData.sectorAllocation.map(item => item.sector),
      datasets: [
        {
          data: fundData.sectorAllocation.map(item => item.percentage),
          backgroundColor: fundData.sectorAllocation.map(item => item.color),
          borderWidth: 2,
          borderColor: darkMode ? '#1f2937' : '#ffffff'
        }
      ]
    };
  };

  const createPerformanceChart = () => {
    if (!fundData) return null;

    return {
      labels: ['YTD', '1 Year', '3 Year', '5 Year'],
      datasets: [
        {
          label: 'Performance (%)',
          data: [
            fundData.performance.ytd,
            fundData.performance.oneYear,
            fundData.performance.threeYear,
            fundData.performance.fiveYear
          ],
          backgroundColor: [
            fundData.performance.ytd >= 0 ? '#10b981' : '#ef4444',
            fundData.performance.oneYear >= 0 ? '#10b981' : '#ef4444',
            fundData.performance.threeYear >= 0 ? '#10b981' : '#ef4444',
            fundData.performance.fiveYear >= 0 ? '#10b981' : '#ef4444'
          ],
          borderWidth: 1
        }
      ]
    };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="animate-spin mx-auto mb-4" size={48} />
          <p className={`text-lg ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
            Loading fund data...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Target className="mx-auto mb-4 text-red-500" size={48} />
          <p className="text-lg text-red-600 mb-4">{error}</p>
          <button
            onClick={fetchData}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className={`text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
            ETF & Mutual Fund Dashboard
          </h1>
          <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            Real-time analysis of exchange-traded funds and mutual funds
          </p>
        </div>
        <button
          onClick={fetchData}
          disabled={loading}
          className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors duration-200 disabled:opacity-50"
        >
          <RefreshCw className={`${loading ? 'animate-spin' : ''}`} size={16} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Fund Selection */}
      <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border rounded-xl p-6`}>
        <label className={`block text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-2`}>
          Select ETF/Fund:
        </label>
        <select
          value={selectedSymbol}
          onChange={(e) => setSelectedSymbol(e.target.value)}
          className={`w-full p-3 border rounded-lg ${
            darkMode
              ? 'bg-gray-700 border-gray-600 text-white'
              : 'bg-white border-gray-300 text-gray-900'
          } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
          disabled={loading}
        >
          {fundList.map((fund) => (
            <option key={fund.symbol} value={fund.symbol}>
              {fund.symbol} - {fund.name}
            </option>
          ))}
        </select>
      </div>

      {fundData && (
        <>
          {/* Fund Overview */}
          <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border rounded-xl p-6`}>
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                  {fundData.name}
                </h2>
                <p className={`${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  {fundData.symbol} | {fundData.category}
                </p>
              </div>
              <div className="text-right">
                <p className={`text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                  ${fundData.nav.toFixed(2)}
                </p>
                <p className={`text-lg font-semibold ${
                  fundData.changePercent >= 0 ? 'text-green-600' : 'text-red-600'
                }`}>
                  {fundData.changePercent >= 0 ? '+' : ''}{fundData.change.toFixed(2)} ({fundData.changePercent.toFixed(2)}%)
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className={`${darkMode ? 'bg-gray-700' : 'bg-gray-50'} p-4 rounded-lg`}>
                <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Total Assets</p>
                <p className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                  {fundData.totalAssets}
                </p>
              </div>
              <div className={`${darkMode ? 'bg-gray-700' : 'bg-gray-50'} p-4 rounded-lg`}>
                <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Expense Ratio</p>
                <p className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                  {fundData.expenseRatio}
                </p>
              </div>
              <div className={`${darkMode ? 'bg-gray-700' : 'bg-gray-50'} p-4 rounded-lg`}>
                <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Dividend Yield</p>
                <p className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                  {fundData.yield}
                </p>
              </div>
              <div className={`${darkMode ? 'bg-gray-700' : 'bg-gray-50'} p-4 rounded-lg`}>
                <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Volume</p>
                <p className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                  {(fundData.volume / 1000000).toFixed(1)}M
                </p>
              </div>
            </div>
          </div>

          {/* Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Price Chart */}
            <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border rounded-xl p-6`}>
              <h3 className={`text-lg font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                Price History (60 Days)
              </h3>
              <div className="h-80">
                <Line
                  data={createPriceChart() || { labels: [], datasets: [] }}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: { display: false }
                    },
                    scales: {
                      x: {
                        ticks: { color: darkMode ? '#9CA3AF' : '#6B7280' },
                        grid: { color: darkMode ? '#374151' : '#E5E7EB' }
                      },
                      y: {
                        ticks: { color: darkMode ? '#9CA3AF' : '#6B7280' },
                        grid: { color: darkMode ? '#374151' : '#E5E7EB' }
                      }
                    }
                  }}
                />
              </div>
            </div>

            {/* Sector Allocation */}
            <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border rounded-xl p-6`}>
              <h3 className={`text-lg font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                Sector Allocation
              </h3>
              <div className="h-80">
                <Pie
                  data={createSectorChart() || { labels: [], datasets: [] }}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: {
                        position: 'right',
                        labels: {
                          color: darkMode ? '#FFFFFF' : '#000000',
                          usePointStyle: true,
                          padding: 15,
                          font: { size: 11 }
                        }
                      },
                      tooltip: {
                        callbacks: {
                          label: (context) => {
                            return `${context.label}: ${context.parsed.toFixed(1)}%`;
                          }
                        }
                      }
                    }
                  }}
                />
              </div>
            </div>
          </div>

          {/* Performance and Holdings */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Performance Chart */}
            <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border rounded-xl p-6`}>
              <h3 className={`text-lg font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                Performance Returns
              </h3>
              <div className="h-80">
                <Bar
                  data={createPerformanceChart() || { labels: [], datasets: [] }}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: { display: false }
                    },
                    scales: {
                      x: {
                        ticks: { color: darkMode ? '#9CA3AF' : '#6B7280' },
                        grid: { color: darkMode ? '#374151' : '#E5E7EB' }
                      },
                      y: {
                        ticks: { 
                          color: darkMode ? '#9CA3AF' : '#6B7280',
                          callback: (value: any) => `${value}%`
                        },
                        grid: { color: darkMode ? '#374151' : '#E5E7EB' }
                      }
                    }
                  }}
                />
              </div>
            </div>

            {/* Top Holdings */}
            <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border rounded-xl p-6`}>
              <h3 className={`text-lg font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                Top Holdings
              </h3>
              <div className="space-y-4">
                {fundData.topHoldings.map((holding, index) => (
                  <div key={index} className="flex justify-between items-center">
                    <div>
                      <p className={`font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                        {holding.name}
                      </p>
                      <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        {holding.shares.toLocaleString()} shares
                      </p>
                    </div>
                    <div className="text-right">
                      <p className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                        {holding.percentage.toFixed(2)}%
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Risk Metrics */}
          <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border rounded-xl p-6`}>
            <h3 className={`text-lg font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
              Risk Metrics
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="text-center">
                <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Beta</p>
                <p className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                  {fundData.riskMetrics.beta.toFixed(2)}
                </p>
              </div>
              <div className="text-center">
                <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Sharpe Ratio</p>
                <p className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                  {fundData.riskMetrics.sharpeRatio.toFixed(2)}
                </p>
              </div>
              <div className="text-center">
                <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Std Deviation</p>
                <p className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                  {fundData.riskMetrics.standardDeviation.toFixed(1)}%
                </p>
              </div>
              <div className="text-center">
                <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Max Drawdown</p>
                <p className={`text-2xl font-bold text-red-600`}>
                  {fundData.riskMetrics.maxDrawdown.toFixed(1)}%
                </p>
              </div>
            </div>
          </div>

          {/* Historical Data Table */}
          <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border rounded-xl p-6`}>
            <h3 className={`text-lg font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
              Recent Performance
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className={`border-b ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                    <th className={`text-left py-3 px-2 font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Date</th>
                    <th className={`text-right py-3 px-2 font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Open</th>
                    <th className={`text-right py-3 px-2 font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Close</th>
                    <th className={`text-right py-3 px-2 font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>High</th>
                    <th className={`text-right py-3 px-2 font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Low</th>
                    <th className={`text-right py-3 px-2 font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Change %</th>
                    <th className={`text-right py-3 px-2 font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Volume</th>
                  </tr>
                </thead>
                <tbody>
                  {fundData.historicalData.slice(-10).reverse().map((item, index) => (
                    <tr key={index} className={`border-b ${darkMode ? 'border-gray-700' : 'border-gray-200'} hover:${darkMode ? 'bg-gray-750' : 'bg-gray-50'}`}>
                      <td className={`py-3 px-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                        {item.date}
                      </td>
                      <td className={`py-3 px-2 text-right ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                        ${item.open.toFixed(2)}
                      </td>
                      <td className={`py-3 px-2 text-right ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                        ${item.close.toFixed(2)}
                      </td>
                      <td className={`py-3 px-2 text-right ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                        ${item.high.toFixed(2)}
                      </td>
                      <td className={`py-3 px-2 text-right ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                        ${item.low.toFixed(2)}
                      </td>
                      <td className={`py-3 px-2 text-right font-semibold ${
                        item.percentChange >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {item.percentChange >= 0 ? '+' : ''}{item.percentChange.toFixed(2)}%
                      </td>
                      <td className={`py-3 px-2 text-right ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                        {(item.volume / 1000000).toFixed(1)}M
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default RealTimeETFDashboard;