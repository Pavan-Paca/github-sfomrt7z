import React, { useState, useEffect } from 'react';
import { Calendar, TrendingUp, AlertCircle, Clock, Globe, Filter, Search, RefreshCw } from 'lucide-react';

interface EnhancedEconomicCalendarProps {
  darkMode: boolean;
}

interface EconomicEvent {
  id: string;
  name: string;
  country: string;
  date: string;
  time: string;
  importance: 'high' | 'medium' | 'low';
  actual: number;
  forecast: number;
  previous: number;
  unit: string;
  impact: string;
  category: string;
}

// Mock economic events data
const generateMockEconomicEvents = (): EconomicEvent[] => {
  const events: EconomicEvent[] = [];
  const countries = ['US', 'EU', 'UK', 'JP', 'CA', 'AU', 'CH', 'DE', 'FR'];
  const eventTypes = [
    'GDP Growth Rate',
    'Unemployment Rate',
    'Inflation Rate',
    'Interest Rate Decision',
    'Non-Farm Payrolls',
    'Consumer Price Index',
    'Producer Price Index',
    'Retail Sales',
    'Industrial Production',
    'Consumer Confidence',
    'Manufacturing PMI',
    'Services PMI',
    'Trade Balance',
    'Current Account',
    'Housing Starts'
  ];
  
  const importanceLevels: ('high' | 'medium' | 'low')[] = ['high', 'medium', 'low'];
  const units = ['%', 'K', 'B', 'M', 'pts'];

  for (let i = 0; i < 50; i++) {
    const date = new Date();
    date.setDate(date.getDate() + Math.floor(Math.random() * 14) - 7); // Events from 7 days ago to 7 days ahead
    
    const country = countries[Math.floor(Math.random() * countries.length)];
    const eventName = eventTypes[Math.floor(Math.random() * eventTypes.length)];
    const importance = importanceLevels[Math.floor(Math.random() * importanceLevels.length)];
    const unit = units[Math.floor(Math.random() * units.length)];
    
    const forecast = Math.random() * 10;
    const actual = forecast + (Math.random() - 0.5) * 2;
    const previous = forecast + (Math.random() - 0.5) * 1.5;

    events.push({
      id: `event-${i}`,
      name: `${country} ${eventName}`,
      country,
      date: date.toISOString().split('T')[0],
      time: `${Math.floor(Math.random() * 24).toString().padStart(2, '0')}:${Math.floor(Math.random() * 60).toString().padStart(2, '0')}`,
      importance,
      actual,
      forecast,
      previous,
      unit,
      impact: importance,
      category: 'Economic'
    });
  }

  return events.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
};

const EnhancedEconomicCalendar: React.FC<EnhancedEconomicCalendarProps> = ({ darkMode }) => {
  const [events, setEvents] = useState<EconomicEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCountry, setSelectedCountry] = useState('all');
  const [selectedImportance, setSelectedImportance] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'list' | 'chart'>('list');

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Simulate API loading time
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const mockEvents = generateMockEconomicEvents();
      setEvents(mockEvents);
    } catch (err: any) {
      setError('Failed to load economic calendar data');
      console.error('Economic calendar error:', err);
    } finally {
      setLoading(false);
    }
  };

  const getImpactColor = (importance: string) => {
    switch (importance.toLowerCase()) {
      case 'high':
        return 'text-red-600 bg-red-100 dark:bg-red-900/20 dark:text-red-400';
      case 'medium':
        return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'low':
        return 'text-green-600 bg-green-100 dark:bg-green-900/20 dark:text-green-400';
      default:
        return 'text-gray-600 bg-gray-100 dark:bg-gray-700 dark:text-gray-400';
    }
  };

  const getImpactIcon = (importance: string) => {
    switch (importance.toLowerCase()) {
      case 'high':
        return <AlertCircle size={16} />;
      case 'medium':
        return <TrendingUp size={16} />;
      case 'low':
        return <Clock size={16} />;
      default:
        return <Globe size={16} />;
    }
  };

  const countries = ['all', ...Array.from(new Set(events.map(event => event.country)))];
  const importanceLevels = ['all', 'high', 'medium', 'low'];

  const filteredEvents = events.filter(event => {
    const countryMatch = selectedCountry === 'all' || event.country === selectedCountry;
    const importanceMatch = selectedImportance === 'all' || event.importance === selectedImportance;
    const searchMatch = searchTerm === '' || 
      event.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.country.toLowerCase().includes(searchTerm.toLowerCase());
    
    return countryMatch && importanceMatch && searchMatch;
  });

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
  };

  const getVarianceIndicator = (actual: number, forecast: number) => {
    if (actual === 0 && forecast === 0) return null;
    
    const variance = ((actual - forecast) / forecast) * 100;
    if (Math.abs(variance) < 5) return null;
    
    return (
      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
        variance > 0 ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400' :
        'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'
      }`}>
        {variance > 0 ? '↑' : '↓'} {Math.abs(variance).toFixed(1)}%
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <RefreshCw className="animate-spin mx-auto mb-4" size={48} />
          <p className={`text-lg ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
            Loading economic events...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <AlertCircle className="mx-auto mb-4 text-red-500" size={48} />
          <p className="text-lg text-red-600 mb-4">{error}</p>
          <button
            onClick={fetchEvents}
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
            Economic Calendar
          </h1>
          <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            Track important economic events and market impact
          </p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={() => setViewMode(viewMode === 'list' ? 'chart' : 'list')}
            className={`px-4 py-2 rounded-lg ${
              darkMode
                ? 'bg-gray-700 hover:bg-gray-600 text-white'
                : 'bg-gray-200 hover:bg-gray-300 text-gray-900'
            }`}
          >
            {viewMode === 'list' ? 'Chart View' : 'List View'}
          </button>
          <button
            onClick={fetchEvents}
            className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors duration-200"
          >
            <RefreshCw size={16} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border rounded-xl p-6`}>
        <div className="flex items-center space-x-4 mb-4">
          <Filter size={20} className={darkMode ? 'text-gray-400' : 'text-gray-600'} />
          <h3 className={`text-lg font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
            Filters & Search
          </h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className={`block text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-2`}>
              Search Events
            </label>
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search events..."
                className={`w-full pl-10 pr-4 py-2 border rounded-lg ${
                  darkMode
                    ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400'
                    : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
              />
            </div>
          </div>

          <div>
            <label className={`block text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-2`}>
              Country
            </label>
            <select
              value={selectedCountry}
              onChange={(e) => setSelectedCountry(e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg ${
                darkMode
                  ? 'bg-gray-700 border-gray-600 text-white'
                  : 'bg-white border-gray-300 text-gray-900'
              } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
            >
              {countries.map(country => (
                <option key={country} value={country}>
                  {country === 'all' ? 'All Countries' : country}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={`block text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-2`}>
              Impact Level
            </label>
            <select
              value={selectedImportance}
              onChange={(e) => setSelectedImportance(e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg ${
                darkMode
                  ? 'bg-gray-700 border-gray-600 text-white'
                  : 'bg-white border-gray-300 text-gray-900'
              } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
            >
              {importanceLevels.map(level => (
                <option key={level} value={level}>
                  {level === 'all' ? 'All Impact Levels' : `${level.charAt(0).toUpperCase() + level.slice(1)} Impact`}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <div className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              Showing {filteredEvents.length} of {events.length} events
            </div>
          </div>
        </div>
      </div>

      {/* Events List */}
      <div className="grid gap-4">
        {filteredEvents.length === 0 ? (
          <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border rounded-xl p-12 text-center`}>
            <Calendar className={`mx-auto mb-4 ${darkMode ? 'text-gray-600' : 'text-gray-400'}`} size={48} />
            <p className={`text-lg font-medium ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              No events found
            </p>
            <p className={`text-sm ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
              Try adjusting your filters or check back later
            </p>
          </div>
        ) : (
          filteredEvents.map((event) => (
            <div
              key={event.id}
              className={`${darkMode ? 'bg-gray-800 border-gray-700 hover:bg-gray-750' : 'bg-white border-gray-200 hover:bg-gray-50'} border rounded-xl p-6 transition-all duration-200 hover:shadow-lg transform hover:-translate-y-1`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getImpactColor(event.importance)}`}>
                      <div className="flex items-center space-x-1">
                        {getImpactIcon(event.importance)}
                        <span>{event.importance.toUpperCase()}</span>
                      </div>
                    </span>
                    <span className={`px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs font-medium ${
                      darkMode ? 'bg-blue-900/20 text-blue-400' : ''
                    }`}>
                      {event.country}
                    </span>
                    {getVarianceIndicator(event.actual, event.forecast)}
                  </div>
                  
                  <h3 className={`text-lg font-semibold mb-3 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                    {event.name}
                  </h3>
                  
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
                    <div>
                      <span className={`font-medium ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        Previous:
                      </span>
                      <p className={`${darkMode ? 'text-gray-300' : 'text-gray-800'} font-semibold`}>
                        {event.previous.toFixed(1)}{event.unit}
                      </p>
                    </div>
                    <div>
                      <span className={`font-medium ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        Forecast:
                      </span>
                      <p className={`${darkMode ? 'text-gray-300' : 'text-gray-800'} font-semibold`}>
                        {event.forecast.toFixed(1)}{event.unit}
                      </p>
                    </div>
                    <div>
                      <span className={`font-medium ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        Actual:
                      </span>
                      <p className={`font-bold ${
                        event.actual > event.forecast
                          ? 'text-green-600'
                          : event.actual < event.forecast
                            ? 'text-red-600'
                            : darkMode ? 'text-gray-300' : 'text-gray-800'
                      }`}>
                        {event.actual.toFixed(1)}{event.unit}
                      </p>
                    </div>
                    <div>
                      <span className={`font-medium ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        Date:
                      </span>
                      <p className={`${darkMode ? 'text-gray-300' : 'text-gray-800'} font-semibold`}>
                        {formatDate(event.date)}
                      </p>
                    </div>
                    <div>
                      <span className={`font-medium ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        Time:
                      </span>
                      <p className={`${darkMode ? 'text-gray-300' : 'text-gray-800'} font-semibold`}>
                        {event.time}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Impact Legend */}
      <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border rounded-xl p-6`}>
        <h3 className={`text-lg font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
          Market Impact Guide
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-center space-x-3">
            <span className="px-3 py-1 rounded-full text-xs font-medium text-red-600 bg-red-100 dark:bg-red-900/20 dark:text-red-400 flex items-center space-x-1">
              <AlertCircle size={12} />
              <span>HIGH</span>
            </span>
            <span className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
              Significant market volatility expected. Major price movements likely.
            </span>
          </div>
          <div className="flex items-center space-x-3">
            <span className="px-3 py-1 rounded-full text-xs font-medium text-yellow-600 bg-yellow-100 dark:bg-yellow-900/20 dark:text-yellow-400 flex items-center space-x-1">
              <TrendingUp size={12} />
              <span>MEDIUM</span>
            </span>
            <span className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
              Moderate market reaction possible. Watch for trend changes.
            </span>
          </div>
          <div className="flex items-center space-x-3">
            <span className="px-3 py-1 rounded-full text-xs font-medium text-green-600 bg-green-100 dark:bg-green-900/20 dark:text-green-400 flex items-center space-x-1">
              <Clock size={12} />
              <span>LOW</span>
            </span>
            <span className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
              Minimal market impact expected. Background information.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnhancedEconomicCalendar;