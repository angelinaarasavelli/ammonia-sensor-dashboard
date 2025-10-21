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

// Historical data for graphs
const generateHistoricalData = (sensorId, baseValue) => {
  const data = [];
  for (let i = 23; i >= 0; i--) {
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
  const [notifications, setNotifications] = useState([]);
  const [view, setView] = useState('dashboard'); // 'dashboard' or 'detail'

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

  // Simulate live sensor updates
  useEffect(() => {
    const interval = setInterval(() => {
      setSensors(prev => prev.map(sensor => {
        const newAmmonia = Math.max(0, sensor.ammonia + (Math.random() * 4 - 2));
        const newTemp = sensor.temperature + (Math.random() * 2 - 1);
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
  }, []);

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
        setView('detail');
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
    const historicalData = generateHistoricalData(sensor.id, sensor.ammonia);
    
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <button 
          onClick={() => setView('dashboard')}
          className="mb-4 text-blue-600 hover:text-blue-800 font-medium"
        >
          ← Back to Dashboard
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

        {/* Historical Graph */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-4">24-Hour Ammonia Trend</h3>
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="flex items-end h-32 gap-1">
              {historicalData.map((data, index) => (
                <div key={index} className="flex-1 flex flex-col items-center">
                  <div 
                    className={`w-full rounded-t transition-all ${
                      data.ammonia > thresholds.ammonia.high ? 'bg-red-400' : 
                      data.ammonia > thresholds.ammonia.moderate ? 'bg-yellow-400' : 
                      'bg-green-400'
                    }`}
                    style={{ height: `${(data.ammonia / 40) * 100}%` }}
                  ></div>
                  {index % 4 === 0 && (
                    <div className="text-xs text-gray-500 mt-1 rotate-45 origin-left">
                      {data.time}
                    </div>
                  )}
                </div>
              ))}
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

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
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

        {view === 'dashboard' ? (
          /* Dashboard View */
          <div>
            <div className="mb-8">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Barn Overview</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {Object.entries(barnGroups).map(([barnName, barnSensors]) => (
                  <div key={barnName} className="bg-white rounded-lg shadow-md p-6">
                    <h3 className="text-lg font-semibold mb-4 text-gray-800">{barnName}</h3>
                    <div className="space-y-3">
                      {barnSensors.map(sensor => (
                        <SensorCard key={sensor.id} sensor={sensor} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Summary Stats */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold mb-4">Farm Summary</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">
                    {sensors.filter(s => getStatusColor(s) === 'green').length}
                  </div>
                  <div className="text-sm text-green-700">Safe Sensors</div>
                </div>
                <div className="text-center p-4 bg-yellow-50 rounded-lg">
                  <div className="text-2xl font-bold text-yellow-600">
                    {sensors.filter(s => getStatusColor(s) === 'yellow' || getStatusColor(s) === 'orange').length}
                  </div>
                  <div className="text-sm text-yellow-700">Warning Sensors</div>
                </div>
                <div className="text-center p-4 bg-red-50 rounded-lg">
                  <div className="text-2xl font-bold text-red-600">
                    {sensors.filter(s => getStatusColor(s) === 'red').length}
                  </div>
                  <div className="text-sm text-red-700">Critical Sensors</div>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">
                    {sensors.length}
                  </div>
                  <div className="text-sm text-blue-700">Total Sensors</div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Detail View */
          <SensorDetail sensor={selectedSensor} />
        )}
      </div>
    </div>
  );
}

export default App;