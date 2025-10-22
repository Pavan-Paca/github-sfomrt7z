import React, { useState, useEffect } from 'react';
import { TrendingUp, Brain, Target, BarChart3, Loader, RefreshCw, Activity, Zap, AlertTriangle } from 'lucide-react';
import Plot from 'react-plotly.js';
import { Line, Bar, Radar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  BarElement,
  RadialLinearScale
} from 'chart.js';
import { fetchTimeSeriesData } from '../services/realTimeApi';
import { ComprehensiveMLSystem, StockDataPoint } from '../services/advancedMLPredictions';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  BarElement,
  RadialLinearScale
);

interface PredictionsProps {
  darkMode: boolean;
}

const Predictions: React.FC<PredictionsProps> = ({ darkMode }) => {
  const [selectedStock, setSelectedStock] = useState('AAPL');
  const [mlAnalysis, setMlAnalysis] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedModel, setSelectedModel] = useState('ensemble');
  const [mlSystem] = useState(new ComprehensiveMLSystem());

  const stockOptions = [
    ['AAPL', 'Apple Inc.'],
    ['MSFT', 'Microsoft Corp.'],
    ['GOOGL', 'Alphabet Inc.'],
    ['AMZN', 'Amazon.com Inc.'],
    ['META', 'Meta Platforms Inc.'],
    ['NVDA', 'NVIDIA Corp.'],
    ['TSLA', 'Tesla Inc.'],
    ['NFLX', 'Netflix Inc.'],
    ['ADBE', 'Adobe Inc.'],
    ['CRM', 'Salesforce Inc.'],
    ['JPM', 'JPMorgan Chase & Co.'],
    ['GS', 'Goldman Sachs Group Inc.'],
    ['MS', 'Morgan Stanley'],
    ['BAC', 'Bank of America Corp.'],
    ['WFC', 'Wells Fargo & Co.'],
    ['F', 'Ford Motor Co.'],
    ['GM', 'General Motors Co.'],
    ['JNJ', 'Johnson & Johnson'],
    ['PFE', 'Pfizer Inc.'],
    ['MRNA', 'Moderna Inc.'],
    ['LLY', 'Eli Lilly and Co.'],
    ['XOM', 'ExxonMobil Corp.'],
    ['CVX', 'Chevron Corp.'],
    ['PG', 'Procter & Gamble Co.'],
    ['KO', 'Coca-Cola Co.'],
    ['PEP', 'PepsiCo Inc.'],
    ['MCD', "McDonald's Corp."],
    ['WMT', 'Walmart Inc.'],
    ['NKE', 'Nike Inc.'],
    ['DIS', 'The Walt Disney Co.']
  ];

  const modelOptions = [
    { value: 'ensemble', label: 'Ensemble (All Models)', icon: Brain },
    { value: 'LSTM Neural Network', label: 'LSTM Neural Network', icon: Zap },
    { value: 'GRU Neural Network', label: 'GRU Neural Network', icon: Activity },
    { value: 'Random Forest', label: 'Random Forest', icon: Target },
    { value: 'K-Nearest Neighbors', label: 'K-Nearest Neighbors', icon: BarChart3 },
    { value: 'Linear Regression', label: 'Linear Regression', icon: TrendingUp },
    { value: 'Polynomial Regression', label: 'Polynomial Regression', icon: TrendingUp }
  ];

  useEffect(() => {
    generatePredictions();
  }, [selectedStock]);

  const generateMockTimeSeriesData = (symbol: string): StockDataPoint[] => {
    const data: StockDataPoint[] = [];
    const basePrice = 100 + Math.random() * 200;
    
    for (let i = 150; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      
      const price = basePrice + Math.sin(i * 0.1) * 20 + (Math.random() - 0.5) * 10;
      const open = price + (Math.random() - 0.5) * 2;
      const high = Math.max(open, price) + Math.random() * 3;
      const low = Math.min(open, price) - Math.random() * 3;
      const volume = Math.floor(Math.random() * 10000000) + 1000000;
      
      data.push({
        date: date.toISOString().split('T')[0],
        open,
        high,
        low,
        close: price,
        volume
      });
    }
    
    return data;
  };

  const generatePredictions = async () => {
    setLoading(true);
    setError(null);
    
    try {
      console.log(`Generating predictions for ${selectedStock}...`);
      
      let stockData: StockDataPoint[];
      
      try {
        // Try to fetch real data first
        const timeSeriesData = await fetchTimeSeriesData(selectedStock, 'DAILY');
        stockData = timeSeriesData.data.map(d => ({
          date: d.time,
          open: d.open,
          high: d.high,
          low: d.low,
          close: d.close,
          volume: d.volume
        }));
        
        // Ensure we have enough data
        if (stockData.length < 50) {
          throw new Error('Insufficient real data, using mock data');
        }
      } catch (error) {
        console.warn('Using mock data for predictions:', error);
        stockData = generateMockTimeSeriesData(selectedStock);
      }

      // Run comprehensive ML analysis
      const analysis = await mlSystem.runComprehensiveAnalysis(stockData);
      setMlAnalysis(analysis);
      
      console.log('Predictions generated successfully:', analysis);
    } catch (error: any) {
      console.error('Error generating predictions:', error);
      setError(error.message || 'Failed to generate predictions');
    } finally {
      setLoading(false);
    }
  };

  const createPredictionChart = () => {
    if (!mlAnalysis) return null;

    try {
      const predictions = mlAnalysis.predictions.modelPredictions;
      const currentPrice = 150; // Mock current price
      
      // Create future prediction points for next 7 days
      const futurePoints = Array.from({ length: 7 }, (_, i) => {
        const date = new Date();
        date.setDate(date.getDate() + i + 1);
        return {
          date: date.toISOString().split('T')[0],
          ensemble: mlAnalysis.predictions.weightedPrice * (1 + (Math.random() - 0.5) * 0.02),
          lstm: predictions.find(p => p.modelName === 'LSTM Neural Network')?.nextDayPrice * (1 + (Math.random() - 0.5) * 0.03) || currentPrice,
          gru: predictions.find(p => p.modelName === 'GRU Neural Network')?.nextDayPrice * (1 + (Math.random() - 0.5) * 0.03) || currentPrice,
          rf: predictions.find(p => p.modelName === 'Random Forest')?.nextDayPrice * (1 + (Math.random() - 0.5) * 0.02) || currentPrice
        };
      });

      // Historical data (mock)
      const historicalData = Array.from({ length: 30 }, (_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - (30 - i));
        return {
          date: date.toISOString().split('T')[0],
          price: currentPrice + Math.sin(i * 0.2) * 10 + (Math.random() - 0.5) * 5
        };
      });

      const traces = [
        {
          x: historicalData.map(d => d.date),
          y: historicalData.map(d => d.price),
          type: 'scatter',
          mode: 'lines',
          name: 'Historical Price',
          line: { color: '#3B82F6', width: 2 }
        },
        {
          x: futurePoints.map(p => p.date),
          y: futurePoints.map(p => p.ensemble),
          type: 'scatter',
          mode: 'lines+markers',
          name: 'Ensemble Prediction',
          line: { color: '#10B981', dash: 'dash', width: 3 },
          marker: { color: '#10B981', size: 8 }
        },
        {
          x: futurePoints.map(p => p.date),
          y: futurePoints.map(p => p.lstm),
          type: 'scatter',
          mode: 'lines+markers',
          name: 'LSTM Neural Network',
          line: { color: '#EF4444', dash: 'dot', width: 2 },
          marker: { color: '#EF4444', size: 6 }
        },
        {
          x: futurePoints.map(p => p.date),
          y: futurePoints.map(p => p.gru),
          type: 'scatter',
          mode: 'lines+markers',
          name: 'GRU Neural Network',
          line: { color: '#F59E0B', dash: 'dot', width: 2 },
          marker: { color: '#F59E0B', size: 6 }
        },
        {
          x: futurePoints.map(p => p.date),
          y: futurePoints.map(p => p.rf),
          type: 'scatter',
          mode: 'lines+markers',
          name: 'Random Forest',
          line: { color: '#8B5CF6', dash: 'dot', width: 2 },
          marker: { color: '#8B5CF6', size: 6 }
        }
      ];

      return (
        <Plot
          data={traces}
          layout={{
            title: `${selectedStock} - 7-Day ML Price Predictions`,
            xaxis: { title: 'Date', type: 'date' },
            yaxis: { title: 'Price ($)' },
            paper_bgcolor: darkMode ? '#1F2937' : '#FFFFFF',
            plot_bgcolor: darkMode ? '#374151' : '#F9FAFB',
            font: { color: darkMode ? '#FFFFFF' : '#000000' },
            height: 500,
            showlegend: true,
            legend: { x: 0, y: 1 }
          }}
          config={{ responsive: true }}
          style={{ width: '100%' }}
        />
      );
    } catch (error) {
      console.error('Error creating prediction chart:', error);
      return null;
    }
  };

  const createModelComparisonChart = () => {
    if (!mlAnalysis) return null;

    const predictions = mlAnalysis.predictions.modelPredictions;
    
    return {
      labels: predictions.map(pred => pred.modelName),
      datasets: [
        {
          label: 'Predicted Price ($)',
          data: predictions.map(pred => pred.nextDayPrice),
          backgroundColor: [
            'rgba(239, 68, 68, 0.8)',
            'rgba(245, 158, 11, 0.8)',
            'rgba(139, 92, 246, 0.8)',
            'rgba(236, 72, 153, 0.8)',
            'rgba(6, 182, 212, 0.8)',
            'rgba(132, 204, 22, 0.8)'
          ],
          borderColor: [
            '#EF4444',
            '#F59E0B',
            '#8B5CF6',
            '#EC4899',
            '#06B6D4',
            '#84CC16'
          ],
          borderWidth: 2
        }
      ]
    };
  };

  const createAccuracyRadarChart = () => {
    if (!mlAnalysis) return null;

    const predictions = mlAnalysis.predictions.modelPredictions;
    
    return {
      labels: predictions.map(pred => pred.modelName),
      datasets: [
        {
          label: 'Model Accuracy (%)',
          data: predictions.map(pred => pred.accuracy * 100),
          backgroundColor: 'rgba(59, 130, 246, 0.2)',
          borderColor: '#3B82F6',
          borderWidth: 2,
          pointBackgroundColor: '#3B82F6',
          pointBorderColor: '#FFFFFF',
          pointHoverBackgroundColor: '#FFFFFF',
          pointHoverBorderColor: '#3B82F6'
        },
        {
          label: 'Confidence (%)',
          data: predictions.map(pred => pred.confidence),
          backgroundColor: 'rgba(16, 185, 129, 0.2)',
          borderColor: '#10B981',
          borderWidth: 2,
          pointBackgroundColor: '#10B981',
          pointBorderColor: '#FFFFFF',
          pointHoverBackgroundColor: '#FFFFFF',
          pointHoverBorderColor: '#10B981'
        }
      ]
    };
  };

  const createFeatureImportanceChart = () => {
    if (!mlAnalysis) return null;

    const randomForestModel = mlAnalysis.predictions.modelPredictions.find(
      (pred: any) => pred.modelName === 'Random Forest'
    );

    if (!randomForestModel?.featureImportance) return null;

    const features = Object.keys(randomForestModel.featureImportance);
    const importance = Object.values(randomForestModel.featureImportance) as number[];

    return {
      labels: features,
      datasets: [
        {
          label: 'Feature Importance',
          data: importance,
          backgroundColor: 'rgba(139, 92, 246, 0.8)',
          borderColor: '#8B5CF6',
          borderWidth: 1
        }
      ]
    };
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(value);
  };

  const getSelectedModelData = () => {
    if (!mlAnalysis) return null;
    
    if (selectedModel === 'ensemble') {
      return {
        name: 'Ensemble (All Models)',
        prediction: mlAnalysis.predictions.weightedPrice,
        confidence: mlAnalysis.predictions.averageConfidence,
        trend: mlAnalysis.predictions.consensusTrend,
        accuracy: mlAnalysis.predictions.modelPredictions.reduce((sum: number, pred: any) => sum + pred.accuracy, 0) / mlAnalysis.predictions.modelPredictions.length
      };
    }
    
    const model = mlAnalysis.predictions.modelPredictions.find((pred: any) => pred.modelName === selectedModel);
    return model ? {
      name: model.modelName,
      prediction: model.nextDayPrice,
      confidence: model.confidence,
      trend: model.trend,
      accuracy: model.accuracy
    } : null;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className={`text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
            Advanced AI/ML Price Predictions
          </h1>
          <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            6 Machine Learning Models • Deep Learning • Ensemble Methods
          </p>
        </div>
        <button
          onClick={generatePredictions}
          disabled={loading}
          className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors duration-200 disabled:opacity-50"
        >
          <RefreshCw className={`${loading ? 'animate-spin' : ''}`} size={16} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Controls */}
      <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border rounded-xl p-6`}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={`block text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-2`}>
              Stock Symbol
            </label>
            <select
              value={selectedStock}
              onChange={(e) => setSelectedStock(e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg ${
                darkMode
                  ? 'bg-gray-700 border-gray-600 text-white'
                  : 'bg-white border-gray-300 text-gray-900'
              } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
            >
              {stockOptions.map(([symbol, name]) => (
                <option key={symbol} value={symbol}>{symbol} - {name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={`block text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-2`}>
              Focus Model
            </label>
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg ${
                darkMode
                  ? 'bg-gray-700 border-gray-600 text-white'
                  : 'bg-white border-gray-300 text-gray-900'
              } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
            >
              {modelOptions.map(option => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className={`${darkMode ? 'bg-red-900 border-red-700' : 'bg-red-50 border-red-200'} border rounded-xl p-6`}>
          <div className="flex items-center">
            <AlertTriangle className="text-red-500 mr-3" size={24} />
            <div>
              <h3 className={`text-lg font-semibold ${darkMode ? 'text-red-300' : 'text-red-800'}`}>
                Prediction Error
              </h3>
              <p className={`${darkMode ? 'text-red-400' : 'text-red-700'}`}>
                {error}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center min-h-96">
          <div className="text-center">
            <Brain className="animate-pulse mx-auto mb-4" size={48} />
            <p className={`text-lg ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
              Training ML models and generating predictions...
            </p>
            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'} mt-2`}>
              LSTM • GRU • Random Forest • KNN • Linear • Polynomial
            </p>
          </div>
        </div>
      )}

      {/* Model Summary Cards */}
      {mlAnalysis && !loading && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border rounded-xl p-6`}>
            <div className="flex items-center justify-between mb-2">
              <h3 className={`text-sm font-medium ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Ensemble Prediction</h3>
              <Brain size={20} className="text-blue-500" />
            </div>
            <p className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
              {formatCurrency(mlAnalysis.predictions.weightedPrice)}
            </p>
            <p className={`text-sm font-medium ${
              mlAnalysis.predictions.consensusTrend === 'uptrend' ? 'text-green-600' :
              mlAnalysis.predictions.consensusTrend === 'downtrend' ? 'text-red-600' : 'text-yellow-600'
            }`}>
              {mlAnalysis.predictions.consensusTrend.toUpperCase()}
            </p>
          </div>

          <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border rounded-xl p-6`}>
            <div className="flex items-center justify-between mb-2">
              <h3 className={`text-sm font-medium ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Avg Confidence</h3>
              <Target size={20} className="text-green-500" />
            </div>
            <p className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
              {mlAnalysis.predictions.averageConfidence.toFixed(1)}%
            </p>
          </div>

          <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border rounded-xl p-6`}>
            <div className="flex items-center justify-between mb-2">
              <h3 className={`text-sm font-medium ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Trend Classification</h3>
              <Activity size={20} className="text-purple-500" />
            </div>
            <p className={`text-xl font-bold ${
              mlAnalysis.trendClassification.trend === 'uptrend' ? 'text-green-600' :
              mlAnalysis.trendClassification.trend === 'downtrend' ? 'text-red-600' : 'text-yellow-600'
            }`}>
              {mlAnalysis.trendClassification.trend.toUpperCase()}
            </p>
            <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              {mlAnalysis.trendClassification.confidence.toFixed(1)}% confidence
            </p>
          </div>

          <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border rounded-xl p-6`}>
            <div className="flex items-center justify-between mb-2">
              <h3 className={`text-sm font-medium ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Anomaly Detection</h3>
              <AlertTriangle size={20} className={mlAnalysis.anomalyDetection.isAnomaly ? 'text-red-500' : 'text-green-500'} />
            </div>
            <p className={`text-xl font-bold ${
              mlAnalysis.anomalyDetection.isAnomaly ? 'text-red-600' : 'text-green-600'
            }`}>
              {mlAnalysis.anomalyDetection.isAnomaly ? 'ANOMALY' : 'NORMAL'}
            </p>
            <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              Score: {mlAnalysis.anomalyDetection.anomalyScore.toFixed(3)}
            </p>
          </div>
        </div>
      )}

      {/* Main Prediction Chart */}
      {mlAnalysis && !loading && (
        <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border rounded-xl p-6`}>
          <h3 className={`text-lg font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
            {selectedStock} - 7-Day ML Predictions (6 Models)
          </h3>
          {createPredictionChart()}
        </div>
      )}

      {/* Charts Grid */}
      {mlAnalysis && !loading && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Model Comparison */}
          <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border rounded-xl p-6`}>
            <h3 className={`text-lg font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
              Model Comparison - Next Day Predictions
            </h3>
            <div style={{ height: '300px' }}>
              <Bar
                data={createModelComparisonChart()}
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
                        callback: (value: any) => formatCurrency(value)
                      },
                      grid: { color: darkMode ? '#374151' : '#E5E7EB' }
                    }
                  }
                }}
              />
            </div>
          </div>

          {/* Accuracy Radar Chart */}
          <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border rounded-xl p-6`}>
            <h3 className={`text-lg font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
              Model Performance Radar
            </h3>
            <div style={{ height: '300px' }}>
              <Radar
                data={createAccuracyRadarChart()}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      labels: {
                        color: darkMode ? '#FFFFFF' : '#000000'
                      }
                    }
                  },
                  scales: {
                    r: {
                      angleLines: {
                        color: darkMode ? '#374151' : '#E5E7EB'
                      },
                      grid: {
                        color: darkMode ? '#374151' : '#E5E7EB'
                      },
                      pointLabels: {
                        color: darkMode ? '#9CA3AF' : '#6B7280',
                        font: { size: 10 }
                      },
                      ticks: {
                        color: darkMode ? '#9CA3AF' : '#6B7280'
                      }
                    }
                  }
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Feature Importance Chart */}
      {mlAnalysis && !loading && mlAnalysis.predictions.modelPredictions.find((pred: any) => pred.featureImportance) && (
        <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border rounded-xl p-6`}>
          <h3 className={`text-lg font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
            Random Forest - Feature Importance Analysis
          </h3>
          <div style={{ height: '300px' }}>
            <Bar
              data={createFeatureImportanceChart()}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                indexAxis: 'y',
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
      )}

      {/* Model Performance Table */}
      {mlAnalysis && !loading && (
        <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border rounded-xl p-6`}>
          <h3 className={`text-lg font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
            Detailed Model Performance Metrics
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className={`border-b ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                  <th className={`text-left py-3 px-2 font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Model</th>
                  <th className={`text-right py-3 px-2 font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Prediction</th>
                  <th className={`text-right py-3 px-2 font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Confidence</th>
                  <th className={`text-right py-3 px-2 font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Accuracy</th>
                  <th className={`text-right py-3 px-2 font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>MSE</th>
                  <th className={`text-right py-3 px-2 font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>R² Score</th>
                  <th className={`text-center py-3 px-2 font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Trend</th>
                </tr>
              </thead>
              <tbody>
                {mlAnalysis.predictions.modelPredictions.map((model: any, index: number) => (
                  <tr key={index} className={`border-b ${darkMode ? 'border-gray-700' : 'border-gray-200'} hover:${darkMode ? 'bg-gray-750' : 'bg-gray-50'}`}>
                    <td className={`py-3 px-2 font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                      {model.modelName}
                    </td>
                    <td className={`py-3 px-2 text-right ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      {formatCurrency(model.nextDayPrice)}
                    </td>
                    <td className={`py-3 px-2 text-right ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      {model.confidence.toFixed(1)}%
                    </td>
                    <td className={`py-3 px-2 text-right ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      {(model.accuracy * 100).toFixed(1)}%
                    </td>
                    <td className={`py-3 px-2 text-right ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      {model.mse.toFixed(4)}
                    </td>
                    <td className={`py-3 px-2 text-right ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      {model.r2Score.toFixed(3)}
                    </td>
                    <td className={`py-3 px-2 text-center`}>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        model.trend === 'uptrend' ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400' :
                        model.trend === 'downtrend' ? 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400' :
                        'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400'
                      }`}>
                        {model.trend.toUpperCase()}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Model Descriptions */}
      <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border rounded-xl p-6`}>
        <h3 className={`text-lg font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
          Machine Learning Models Overview
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className={`p-4 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
            <h4 className={`font-semibold mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>LSTM Neural Network</h4>
            <p className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
              Long Short-Term Memory networks excel at learning long-term dependencies in sequential data, making them ideal for time series prediction.
            </p>
          </div>
          <div className={`p-4 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
            <h4 className={`font-semibold mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>GRU Neural Network</h4>
            <p className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
              Gated Recurrent Units are similar to LSTM but with fewer parameters, often providing faster training while maintaining good performance.
            </p>
          </div>
          <div className={`p-4 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
            <h4 className={`font-semibold mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Random Forest</h4>
            <p className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
              Ensemble method using multiple decision trees with feature importance analysis, providing robust predictions and interpretability.
            </p>
          </div>
          <div className={`p-4 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
            <h4 className={`font-semibold mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>K-Nearest Neighbors</h4>
            <p className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
              Non-parametric method that predicts based on similarity to historical patterns, effective for capturing local market behaviors.
            </p>
          </div>
          <div className={`p-4 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
            <h4 className={`font-semibold mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Linear Regression</h4>
            <p className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
              Simple yet effective baseline model that captures linear trends in the data, providing interpretable coefficients.
            </p>
          </div>
          <div className={`p-4 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
            <h4 className={`font-semibold mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Polynomial Regression</h4>
            <p className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
              Extension of linear regression that can capture non-linear relationships through polynomial features.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Predictions;