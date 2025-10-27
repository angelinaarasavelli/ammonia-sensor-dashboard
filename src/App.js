import React, { useState, useEffect } from 'react';

// Mock data for sensors
const initialSensors = [
  { id: 1, name: 'Sensor 1', barn: 'Barn 1', ammonia: 12, temperature: 22, humidity: 65, timestamp: new Date() },
  { id: 2, name: 'Sensor 2', barn: 'Barn 1', ammonia: 8, temperature: 21, humidity: 68, timestamp: new Date() },
  { id: 3, name: 'Sensor 3', barn: 'Barn 1', ammonia: 25, temperature: 24, humidity: 72, timestamp: new Date() },
  { id: 4, name: 'Sensor 4', barn: 'Barn 2', ammonia: 5, temperature: 20, humidity: 62, timestamp: new Date() },
  { id: 5, name: 'Sensor 5', barn: 'Barn 2', ammonia: 15, temperature: 23, humidity: 70, timestamp: new Date() },
  { id: 6, name: 'Sensor 6', barn: 'Barn 2', ammonia: 30, temperature: 25, humidity: 75, timestamp: new Date() },
  { id: 7, name: 'Sensor 7', barn: 'Barn 3', ammonia: 7, temperature: 19, humidity: 60, timestamp: new Date() },
  { id: 8, name: 'Sensor 8', barn: 'Barn 3', ammonia: 18, temperature: 22, humidity: 65, timestamp: new Date() },
  { id: 9, name: 'Sensor 9', barn: 'Barn 3', ammonia: 22, temperature: 26, humidity: 78, timestamp: new Date() },
  { id: 10, name: 'Sensor 10', barn: 'Barn 3', ammonia: 3, temperature: 18, humidity: 58, timestamp: new Date() },
];

// Barn images
const barnImages = {
  'Barn 1': 'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?w=400&h=300&fit=crop',
  'Barn 2': 'https://images.unsplash.com/photo-1592417817098-8fd3d9eb14a5?w=400&h=300&fit=crop',
  'Barn 3': 'https://images.unsplash.com/photo-1500595046743-cd271d694d30?w=400&h=300&fit=crop'
};

const backgroundImage = 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1920&h=1080&fit=crop';

// Historical data for graphs
const generateHistoricalData = (sensorId, baseValue, hours = 24) => {
  const data = [];
  for (let i = hours - 1; i >= 0; i--) {
    const time = new Date();
    time.setHours(time.getHours() - i);
    data.push({
      time: time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      ammonia: Math.max(0, baseValue + (Math.random() * 10 - 5)),
      temperature: 20 + Math.random() * 10,
      humidity: 60 + Math.random() * 20
    });
  }
  return data;
};

function App() {
  const [sensors, setSensors] = useState(initialSensors);
  const [selectedSensor, setSelectedSensor] = useState(null);
  const [selectedBarn, setSelectedBarn] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [view, setView] = useState('barns'); // 'barns', 'barn-detail', 'sensor-detail'
  const [barnAdjustments, setBarnAdjustments] = useState({
    'Barn 1': { ammonia: 0, temperature: 0 },
    'Barn 2': { ammonia: 0, temperature: 0 },
    'Barn 3': { ammonia: 0, temperature: 0 }
  });

  // Safety thresholds
  const thresholds = {
    ammonia: { safe: 10, moderate: 20, high: 25 },
    temperature: { min: 18, max: 26 },
    humidity: { min: 55, max: 75 }
  };

  // Get status color based on readings
  const getStatusColor = (sensor) => {
    if (sensor.ammonia > thresholds.ammonia.high) return 'red';
    if (sensor.ammonia > thresholds.ammonia.moderate) return 'yellow';
    if (sensor.ammonia > thresholds.ammonia.safe) return 'orange';
    return 'green';
  };

  // Check for alerts
  const checkAlerts = (sensor) => {
    const alerts = [];
    if (sensor.ammonia > thresholds.ammonia.high) {
      alerts.push(`🚨 HIGH AMMONIA: ${sensor.name} reading ${sensor.ammonia}ppm`);
    }
    if (sensor.temperature > thresholds.temperature.max) {
      alerts.push(`🌡️ HIGH TEMP: ${sensor.name} at ${sensor.temperature}°C`);
    }
    if (sensor.temperature < thresholds.temperature.min) {
      alerts.push(`❄️ LOW TEMP: ${sensor.name} at ${sensor.temperature}°C`);
    }
    return alerts;
  };

  // Handle barn adjustments
  const handleBarnAdjustment = (barnName, type, value) => {
    setBarnAdjustments(prev => ({
      ...prev,
      [barnName]: {
        ...prev[barnName],
        [type]: parseFloat(value)
      }
    }));

    // Apply adjustments to sensors in this barn
    setSensors(prev => prev.map(sensor => {
      if (sensor.barn === barnName) {
        const adjustment = barnAdjustments[barnName][type];
        const newValue = type === 'ammonia' 
          ? Math.max(0, sensor.ammonia + parseFloat(value) - adjustment)
          : sensor.temperature + parseFloat(value) - adjustment;
        
        return {
          ...sensor,
          [type]: Math.round(newValue * 10) / 10,
          timestamp: new Date()
        };
      }
      return sensor;
    }));
  };

  // Simulate live sensor updates
  useEffect(() => {
    const interval = setInterval(() => {
      setSensors(prev => prev.map(sensor => {
        const adjustment = barnAdjustments[sensor.barn];
        const baseAmmonia = sensor.ammonia - adjustment.ammonia;
        const baseTemp = sensor.temperature - adjustment.temperature;
        
        const newAmmonia = Math.max(0, baseAmmonia + (Math.random() * 4 - 2) + adjustment.ammonia);
        const newTemp = baseTemp + (Math.random() * 2 - 1) + adjustment.temperature;
        const newHumidity = sensor.humidity + (Math.random() * 4 - 2);
        
        const updatedSensor = {
          ...sensor,
          ammonia: Math.round(newAmmonia * 10) / 10,
          temperature: Math.round(newTemp * 10) / 10,
          humidity: Math.round(newHumidity * 10) / 10,
          timestamp: new Date()
        };

        // Check for new alerts
        const newAlerts = checkAlerts(updatedSensor);
        if (newAlerts.length > 0) {
          setNotifications(prev => [...newAlerts.map(alert => ({
            id: Date.now() + Math.random(),
            message: alert,
            sensor: sensor.name,
            timestamp: new Date(),
            read: false
          })), ...prev]);
        }

        return updatedSensor;
      }));
    }, 3000);

    return () => clearInterval(interval);
  }, [barnAdjustments]);

  // Group sensors by barn
  const barnGroups = sensors.reduce((groups, sensor) => {
    if (!groups[sensor.barn]) {
      groups[sensor.barn] = [];
    }
    groups[sensor.barn].push(sensor);
    return groups;
  }, {});

  const SensorCard = ({ sensor }) => (
    <div 
      className={`bg-white rounded-lg shadow-md p-4 border-l-4 cursor-pointer transition-all hover:shadow-lg
        ${getStatusColor(sensor) === 'red' ? 'border-red-500 bg-red-50' : 
          getStatusColor(sensor) === 'yellow' ? 'border-yellow-500 bg-yellow-50' :
          getStatusColor(sensor) === 'orange' ? 'border-orange-500 bg-orange-50' : 
          'border-green-500 bg-green-50'}`}
      onClick={() => {
        setSelectedSensor(sensor);
        setView('sensor-detail');
      }}
    >
      <div className="flex justify-between items-start mb-2">
        <h3 className="font-semibold text-gray-800">{sensor.name}</h3>
        <span className={`px-2 py-1 rounded-full text-xs font-medium
          ${getStatusColor(sensor) === 'red' ? 'bg-red-100 text-red-800' : 
            getStatusColor(sensor) === 'yellow' ? 'bg-yellow-100 text-yellow-800' :
            getStatusColor(sensor) === 'orange' ? 'bg-orange-100 text-orange-800' : 
            'bg-green-100 text-green-800'}`}>
          {getStatusColor(sensor) === 'red' ? 'Critical' : 
           getStatusColor(sensor) === 'yellow' ? 'Warning' :
           getStatusColor(sensor) === 'orange' ? 'Moderate' : 'Safe'}
        </span>
      </div>
      
      <div className="grid grid-cols-3 gap-2 text-sm">
        <div className="text-center">
          <div className="text-xs text-gray-500">Ammonia</div>
          <div className={`font-bold ${sensor.ammonia > thresholds.ammonia.high ? 'text-red-600' : 
            sensor.ammonia > thresholds.ammonia.moderate ? 'text-yellow-600' : 'text-green-600'}`}>
            {sensor.ammonia}ppm
          </div>
        </div>
        <div className="text-center">
          <div className="text-xs text-gray-500">Temp</div>
          <div className={`font-bold ${sensor.temperature > thresholds.temperature.max || sensor.temperature < thresholds.temperature.min ? 'text-red-600' : 'text-gray-700'}`}>
            {sensor.temperature}°C
          </div>
        </div>
        <div className="text-center">
          <div className="text-xs text-gray-500">Humidity</div>
          <div className={`font-bold ${sensor.humidity > thresholds.humidity.max || sensor.humidity < thresholds.humidity.min ? 'text-red-600' : 'text-gray-700'}`}>
            {sensor.humidity}%
          </div>
        </div>
      </div>
      
      <div className="text-xs text-gray-400 mt-2">
        Updated: {sensor.timestamp.toLocaleTimeString()}
      </div>
    </div>
  );

  const SensorDetail = ({ sensor }) => {
    const [timeRange, setTimeRange] = useState('24h'); // 24h, 7d, 30d
    const historicalData = generateHistoricalData(
      sensor.id, 
      sensor.ammonia, 
      timeRange === '24h' ? 24 : timeRange === '7d' ? 168 : 720
    );
    
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <button 
          onClick={() => {
            setSelectedBarn(sensor.barn);
            setView('barn-detail');
          }}
          className="mb-4 text-blue-600 hover:text-blue-800 font-medium"
        >
          ← Back to {sensor?.barn}
        </button>
        
        <div className="flex justify-between items-start mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">{sensor.name}</h2>
            <p className="text-gray-600">{sensor.barn}</p>
          </div>
          <span className={`px-3 py-1 rounded-full text-sm font-medium
            ${getStatusColor(sensor) === 'red' ? 'bg-red-100 text-red-800' : 
              getStatusColor(sensor) === 'yellow' ? 'bg-yellow-100 text-yellow-800' :
              getStatusColor(sensor) === 'orange' ? 'bg-orange-100 text-orange-800' : 
              'bg-green-100 text-green-800'}`}>
            {getStatusColor(sensor).toUpperCase()} STATUS
          </span>
        </div>

        {/* Current Readings */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <div className="text-sm text-gray-500 mb-1">Ammonia Level</div>
            <div className={`text-2xl font-bold ${sensor.ammonia > thresholds.ammonia.high ? 'text-red-600' : 
              sensor.ammonia > thresholds.ammonia.moderate ? 'text-yellow-600' : 'text-green-600'}`}>
              {sensor.ammonia}ppm
            </div>
            <div className="text-xs text-gray-400 mt-1">
              Safe: &lt;{thresholds.ammonia.safe}ppm
            </div>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <div className="text-sm text-gray-500 mb-1">Temperature</div>
            <div className="text-2xl font-bold text-gray-800">{sensor.temperature}°C</div>
            <div className="text-xs text-gray-400 mt-1">
              Ideal: {thresholds.temperature.min}-{thresholds.temperature.max}°C
            </div>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <div className="text-sm text-gray-500 mb-1">Humidity</div>
            <div className="text-2xl font-bold text-gray-800">{sensor.humidity}%</div>
            <div className="text-xs text-gray-400 mt-1">
              Ideal: {thresholds.humidity.min}-{thresholds.humidity.max}%
            </div>
          </div>
        </div>

        {/* Historical Graph with Time Range Selector */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Ammonia Trend</h3>
            <div className="flex space-x-2">
              {['24h', '7d', '30d'].map(range => (
                <button
                  key={range}
                  onClick={() => setTimeRange(range)}
                  className={`px-3 py-1 rounded text-sm ${
                    timeRange === range
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {range}
                </button>
              ))}
            </div>
          </div>
          
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="flex items-end h-48 gap-1">
              {historicalData.map((data, index) => (
                <div key={index} className="flex-1 flex flex-col items-center">
                  <div 
                    className={`w-full rounded-t transition-all relative group ${
                      data.ammonia > thresholds.ammonia.high ? 'bg-red-400' : 
                      data.ammonia > thresholds.ammonia.moderate ? 'bg-yellow-400' : 
                      'bg-green-400'
                    }`}
                    style={{ height: `${(data.ammonia / 40) * 100}%` }}
                  >
                    <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-black text-white text-xs rounded px-2 py-1 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                      {data.ammonia.toFixed(1)}ppm
                    </div>
                  </div>
                  {index % (timeRange === '24h' ? 4 : timeRange === '7d' ? 24 : 72) === 0 && (
                    <div className="text-xs text-gray-500 mt-1">
                      {timeRange === '24h' ? data.time : data.time.split(':')[0] + 'h'}
                    </div>
                  )}
                </div>
              ))}
            </div>
            <div className="flex justify-between text-xs text-gray-500 mt-2">
              <span>Start</span>
              <span>End</span>
            </div>
          </div>
          
          {/* Graph Legend */}
          <div className="flex justify-center space-x-4 mt-4 text-sm">
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-green-400 rounded"></div>
              <span>Safe (&lt;{thresholds.ammonia.safe}ppm)</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-yellow-400 rounded"></div>
              <span>Warning ({thresholds.ammonia.safe}-{thresholds.ammonia.moderate}ppm)</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-red-400 rounded"></div>
              <span>Critical (&gt;{thresholds.ammonia.moderate}ppm)</span>
            </div>
          </div>
        </div>

        {/* Recommendations */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="font-semibold text-blue-800 mb-2">Recommendations</h4>
          {sensor.ammonia > thresholds.ammonia.high ? (
            <p className="text-blue-700 text-sm">
              🚨 Critical ammonia levels detected! Increase ventilation immediately and check for manure buildup.
              Consider reducing animal density in this area.
            </p>
          ) : sensor.ammonia > thresholds.ammonia.moderate ? (
            <p className="text-blue-700 text-sm">
              ⚠️ Elevated ammonia levels. Monitor closely and ensure proper ventilation is maintained.
            </p>
          ) : (
            <p className="text-blue-700 text-sm">
              ✅ Conditions are optimal. Maintain current ventilation and monitoring practices.
            </p>
          )}
        </div>
      </div>
    );
  };

  const BarnControls = ({ barnName }) => {
    const adjustment = barnAdjustments[barnName];
    
    return (
      <div className="bg-white rounded-lg p-6 mb-6 shadow-md">
        <h3 className="text-lg font-semibold mb-4">Environmental Controls</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Ammonia Control */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm font-medium text-gray-700">Ammonia Adjustment</label>
              <span className={`text-sm font-bold ${
                adjustment.ammonia > 0 ? 'text-green-600' : 
                adjustment.ammonia < 0 ? 'text-red-600' : 'text-gray-600'
              }`}>
                {adjustment.ammonia > 0 ? '+' : ''}{adjustment.ammonia.toFixed(1)}ppm
              </span>
            </div>
            <input
              type="range"
              min="-10"
              max="10"
              step="0.5"
              value={adjustment.ammonia}
              onChange={(e) => handleBarnAdjustment(barnName, 'ammonia', e.target.value)}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>-10ppm</span>
              <span>0ppm</span>
              <span>+10ppm</span>
            </div>
            <p className="text-xs text-gray-600 mt-2">
              Adjust ammonia levels by improving ventilation (positive) or reducing ventilation (negative)
            </p>
          </div>

          {/* Temperature Control */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm font-medium text-gray-700">Temperature Adjustment</label>
              <span className={`text-sm font-bold ${
                adjustment.temperature > 0 ? 'text-orange-600' : 
                adjustment.temperature < 0 ? 'text-blue-600' : 'text-gray-600'
              }`}>
                {adjustment.temperature > 0 ? '+' : ''}{adjustment.temperature.toFixed(1)}°C
              </span>
            </div>
            <input
              type="range"
              min="-5"
              max="5"
              step="0.5"
              value={adjustment.temperature}
              onChange={(e) => handleBarnAdjustment(barnName, 'temperature', e.target.value)}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>-5°C</span>
              <span>0°C</span>
              <span>+5°C</span>
            </div>
            <p className="text-xs text-gray-600 mt-2">
              Adjust temperature using heating/cooling systems. Affects all sensors in this barn.
            </p>
          </div>
        </div>

        {/* Reset Button */}
        <div className="mt-4">
          <button
            onClick={() => {
              handleBarnAdjustment(barnName, 'ammonia', 0);
              handleBarnAdjustment(barnName, 'temperature', 0);
            }}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 text-sm"
          >
            Reset to Default
          </button>
        </div>
      </div>
    );
  };

  return (
    <div 
      className="min-h-screen bg-gray-50 bg-cover bg-center bg-fixed"
      style={{ backgroundImage: `url(${backgroundImage})` }}
    >
      {/* Overlay for better readability */}
      <div className="min-h-screen bg-black bg-opacity-20">
        
        {/* Header */}
        <header className="bg-white bg-opacity-90 shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Barn Monitoring System</h1>
                <p className="text-gray-600">Real-time environmental monitoring for livestock safety</p>
              </div>
              <div className="flex items-center space-x-4">
                <div className="relative">
                  <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
                    Live View
                  </button>
                  {notifications.filter(n => !n.read).length > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center">
                      {notifications.filter(n => !n.read).length}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Notifications */}
          {notifications.filter(n => !n.read).length > 0 && (
            <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
              <h3 className="font-semibold text-red-800 mb-2">Active Alerts</h3>
              {notifications.filter(n => !n.read).slice(0, 3).map(notification => (
                <div key={notification.id} className="text-red-700 text-sm mb-1">
                  {notification.message}
                </div>
              ))}
              <button 
                onClick={() => setNotifications(prev => prev.map(n => ({ ...n, read: true })))}
                className="text-red-600 text-sm hover:text-red-800 mt-2"
              >
                Mark all as read
              </button>
            </div>
          )}

          {view === 'barns' ? (
            /* Barns Overview */
            <div>
              <div className="mb-8">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Barn Overview</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {Object.entries(barnGroups).map(([barnName, barnSensors]) => {
                    const avgAmmonia = barnSensors.reduce((a, s) => a + s.ammonia, 0) / barnSensors.length;
                    const avgTemp = barnSensors.reduce((a, s) => a + s.temperature, 0) / barnSensors.length;
                    const avgHumidity = barnSensors.reduce((a, s) => a + s.humidity, 0) / barnSensors.length;

                    const barnStatus =
                      avgAmmonia > thresholds.ammonia.high || avgTemp > thresholds.temperature.max || avgHumidity > thresholds.humidity.max
                        ? 'red'
                        : avgAmmonia > thresholds.ammonia.moderate || avgTemp > thresholds.temperature.max - 1
                        ? 'yellow'
                        : 'green';

                    return (
                      <div
                        key={barnName}
                        className={`rounded-xl shadow-lg p-6 border-l-8 cursor-pointer transition-all hover:shadow-xl bg-white bg-opacity-95 backdrop-blur-sm ${
                          barnStatus === 'red'
                            ? 'border-red-500'
                            : barnStatus === 'yellow'
                            ? 'border-yellow-500'
                            : 'border-green-500'
                        }`}
                        onClick={() => {
                          setSelectedBarn(barnName);
                          setView('barn-detail');
                        }}
                      >
                        <div className="flex items-start space-x-4 mb-4">
                          <img 
                            src={barnImages[barnName]} 
                            alt={barnName}
                            className="w-20 h-20 object-cover rounded-lg shadow-md"
                          />
                          <div className="flex-1">
                            <div className="flex justify-between items-start mb-2">
                              <h3 className="text-lg font-semibold text-gray-800">{barnName}</h3>
                              <span
                                className={`px-3 py-1 rounded-full text-sm font-medium ${
                                  barnStatus === 'red'
                                    ? 'bg-red-100 text-red-800'
                                    : barnStatus === 'yellow'
                                    ? 'bg-yellow-100 text-yellow-800'
                                    : 'bg-green-100 text-green-800'
                                }`}
                              >
                                {barnStatus === 'red'
                                  ? 'Critical'
                                  : barnStatus === 'yellow'
                                  ? 'Warning'
                                  : 'Safe'}
                              </span>
                            </div>

                            <div className="grid grid-cols-3 text-center text-sm">
                              <div>
                                <div className="text-xs text-gray-500">Ammonia</div>
                                <div
                                  className={`font-bold ${
                                    avgAmmonia > thresholds.ammonia.high
                                      ? 'text-red-600'
                                      : avgAmmonia > thresholds.ammonia.moderate
                                      ? 'text-yellow-600'
                                      : 'text-green-600'
                                  }`}
                                >
                                  {avgAmmonia.toFixed(1)} ppm
                                </div>
                              </div>
                              <div>
                                <div className="text-xs text-gray-500">Temperature</div>
                                <div
                                  className={`font-bold ${
                                    avgTemp > thresholds.temperature.max || avgTemp < thresholds.temperature.min
                                      ? 'text-red-600'
                                      : 'text-gray-800'
                                  }`}
                                >
                                  {avgTemp.toFixed(1)}°C
                                </div>
                              </div>
                              <div>
                                <div className="text-xs text-gray-500">Humidity</div>
                                <div
                                  className={`font-bold ${
                                    avgHumidity > thresholds.humidity.max || avgHumidity < thresholds.humidity.min
                                      ? 'text-red-600'
                                      : 'text-gray-800'
                                  }`}
                                >
                                  {avgHumidity.toFixed(1)}%
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="text-xs text-gray-400 mt-3">
                          {barnSensors.length} sensors reporting • Last update:{" "}
                          {barnSensors[0].timestamp.toLocaleTimeString()}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Summary Stats */}
              <div className="bg-white bg-opacity-95 backdrop-blur-sm rounded-lg shadow-lg p-6">
                <h3 className="text-lg font-semibold mb-4">Farm Summary</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">
                      {
                        Object.entries(barnGroups).filter(([_, s]) => {
                          const avgA = s.reduce((a, ss) => a + ss.ammonia, 0) / s.length;
                          const avgT = s.reduce((a, ss) => a + ss.temperature, 0) / s.length;
                          const avgH = s.reduce((a, ss) => a + ss.humidity, 0) / s.length;
                          return avgA <= thresholds.ammonia.safe && avgT <= thresholds.temperature.max && avgH <= thresholds.humidity.max;
                        }).length
                      }
                    </div>
                    <div className="text-sm text-green-700">Safe Barns</div>
                  </div>
                  <div className="text-center p-4 bg-yellow-50 rounded-lg">
                    <div className="text-2xl font-bold text-yellow-600">
                      {
                        Object.entries(barnGroups).filter(([_, s]) => {
                          const avgA = s.reduce((a, ss) => a + ss.ammonia, 0) / s.length;
                          const avgT = s.reduce((a, ss) => a + ss.temperature, 0) / s.length;
                          const avgH = s.reduce((a, ss) => a + ss.humidity, 0) / s.length;
                          return (
                            avgA > thresholds.ammonia.safe &&
                            avgA <= thresholds.ammonia.high &&
                            avgT <= thresholds.temperature.max &&
                            avgH <= thresholds.humidity.max
                          );
                        }).length
                      }
                    </div>
                    <div className="text-sm text-yellow-700">Warning Barns</div>
                  </div>
                  <div className="text-center p-4 bg-red-50 rounded-lg">
                    <div className="text-2xl font-bold text-red-600">
                      {
                        Object.entries(barnGroups).filter(([_, s]) => {
                          const avgA = s.reduce((a, ss) => a + ss.ammonia, 0) / s.length;
                          const avgT = s.reduce((a, ss) => a + ss.temperature, 0) / s.length;
                          const avgH = s.reduce((a, ss) => a + ss.humidity, 0) / s.length;
                          return avgA > thresholds.ammonia.high || avgT > thresholds.temperature.max || avgH > thresholds.humidity.max;
                        }).length
                      }
                    </div>
                    <div className="text-sm text-red-700">Critical Barns</div>
                  </div>
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">{Object.keys(barnGroups).length}</div>
                    <div className="text-sm text-blue-700">Total Barns</div>
                  </div>
                </div>
              </div>
            </div>
          ) : view === 'barn-detail' ? (
            /* Barn Detail View */
            <div className="bg-white bg-opacity-95 backdrop-blur-sm rounded-lg shadow-lg p-6">
              <button 
                onClick={() => setView('barns')}
                className="mb-4 text-blue-600 hover:text-blue-800 font-medium"
              >
                ← Back to All Barns
              </button>
              
              <div className="flex items-start space-x-6 mb-6">
                <img 
                  src={barnImages[selectedBarn]} 
                  alt={selectedBarn}
                  className="w-32 h-32 object-cover rounded-lg shadow-md"
                />
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <div>
                      <h2 className="text-2xl font-bold text-gray-800">{selectedBarn}</h2>
                      <p className="text-gray-600">{barnGroups[selectedBarn]?.length} sensors</p>
                    </div>
                  </div>

                  {/* Barn Overview Stats */}
                  <div className="grid grid-cols-3 gap-4 mt-4">
                    {(() => {
                      const barnSensors = barnGroups[selectedBarn] || [];
                      const avgAmmonia = barnSensors.reduce((a, s) => a + s.ammonia, 0) / barnSensors.length;
                      const avgTemp = barnSensors.reduce((a, s) => a + s.temperature, 0) / barnSensors.length;
                      const avgHumidity = barnSensors.reduce((a, s) => a + s.humidity, 0) / barnSensors.length;
                      
                      return (
                        <>
                          <div className="text-center p-4 bg-gray-50 rounded-lg">
                            <div className="text-sm text-gray-500 mb-1">Avg Ammonia</div>
                            <div className={`text-2xl font-bold ${avgAmmonia > thresholds.ammonia.high ? 'text-red-600' : 
                              avgAmmonia > thresholds.ammonia.moderate ? 'text-yellow-600' : 'text-green-600'}`}>
                              {avgAmmonia.toFixed(1)}ppm
                            </div>
                          </div>
                          <div className="text-center p-4 bg-gray-50 rounded-lg">
                            <div className="text-sm text-gray-500 mb-1">Avg Temperature</div>
                            <div className="text-2xl font-bold text-gray-800">{avgTemp.toFixed(1)}°C</div>
                          </div>
                          <div className="text-center p-4 bg-gray-50 rounded-lg">
                            <div className="text-sm text-gray-500 mb-1">Avg Humidity</div>
                            <div className="text-2xl font-bold text-gray-800">{avgHumidity.toFixed(1)}%</div>
                          </div>
                        </>
                      );
                    })()}
                  </div>
                </div>
              </div>

              {/* Barn Controls */}
              <BarnControls barnName={selectedBarn} />

              {/* All Sensors in this Barn */}
              <h3 className="text-lg font-semibold mb-4">Sensors</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {barnGroups[selectedBarn]?.map(sensor => (
                  <SensorCard 
                    key={sensor.id} 
                    sensor={sensor} 
                  />
                ))}
              </div>
            </div>
          ) : (
            /* Sensor Detail View */
            <SensorDetail sensor={selectedSensor} />
          )}
        </div>
      </div>

      {/* Custom slider styles */}
      <style jsx>{`
        .slider::-webkit-slider-thumb {
          appearance: none;
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: #3b82f6;
          cursor: pointer;
          border: 2px solid white;
          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
        }
        .slider::-moz-range-thumb {
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: #3b82f6;
          cursor: pointer;
          border: 2px solid white;
          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
        }
      `}</style>
    </div>
  );
}

export default App;