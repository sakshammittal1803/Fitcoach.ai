import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navigation from './Navigation';

// Helper functions to extract plan content from chat messages
const extractWorkoutFromContent = (content) => {
  if (!content) return "No workout plan available";

  // First try to extract bullet points with workout keywords (same as Chat component)
  const lines = content.split('\n').filter(line => line.trim());
  const workoutLines = lines.filter(line => {
    const lowerLine = line.toLowerCase();
    return (line.includes('•') || line.includes('-') || line.includes('*')) &&
      (lowerLine.includes('reps') ||
        lowerLine.includes('sets') ||
        lowerLine.includes('minutes') ||
        lowerLine.includes('seconds') ||
        lowerLine.includes('push') ||
        lowerLine.includes('pull') ||
        lowerLine.includes('squat') ||
        lowerLine.includes('plank') ||
        lowerLine.includes('cardio') ||
        lowerLine.includes('strength') ||
        lowerLine.includes('exercise'));
  });

  if (workoutLines.length > 0) {
    return workoutLines.slice(0, 8).join('\n');
  }

  // Fallback: extract workout section from content
  const workoutSectionLines = [];
  let inWorkoutSection = false;

  for (const line of lines) {
    const lowerLine = line.toLowerCase();

    if (lowerLine.includes('workout plan') || lowerLine.includes('exercise routine') || lowerLine.includes('training plan')) {
      inWorkoutSection = true;
      continue;
    }

    if (lowerLine.includes('diet plan') || lowerLine.includes('nutrition plan') || lowerLine.includes('meal plan')) {
      inWorkoutSection = false;
      continue;
    }

    if (inWorkoutSection && line.trim() &&
      !lowerLine.includes('congratulations') &&
      !lowerLine.includes('points earned') &&
      !lowerLine.includes('progress photo')) {
      workoutSectionLines.push(line.trim());
    }
  }

  return workoutSectionLines.length > 0 ? workoutSectionLines.slice(0, 10).join('\n') :
    "Ask your AI coach for a detailed workout plan in the chat.";
};

const extractDietFromContent = (content) => {
  if (!content) return "No diet plan available";

  // First try to extract bullet points with diet keywords (same as Chat component)
  const lines = content.split('\n').filter(line => line.trim());
  const dietLines = lines.filter(line => {
    const lowerLine = line.toLowerCase();
    return (line.includes('•') || line.includes('-') || line.includes('*')) &&
      (lowerLine.includes('breakfast') ||
        lowerLine.includes('lunch') ||
        lowerLine.includes('dinner') ||
        lowerLine.includes('snack') ||
        lowerLine.includes('calories') ||
        lowerLine.includes('protein') ||
        lowerLine.includes('carbs') ||
        lowerLine.includes('fat') ||
        lowerLine.includes('meal') ||
        lowerLine.includes('eat') ||
        lowerLine.includes('drink') ||
        lowerLine.includes('grams'));
  });

  if (dietLines.length > 0) {
    return dietLines.slice(0, 8).join('\n');
  }

  // Fallback: extract diet section from content
  const dietSectionLines = [];
  let inDietSection = false;

  for (const line of lines) {
    const lowerLine = line.toLowerCase();

    if (lowerLine.includes('diet plan') || lowerLine.includes('nutrition plan') || lowerLine.includes('meal plan')) {
      inDietSection = true;
      continue;
    }

    if (lowerLine.includes('workout plan') || lowerLine.includes('exercise routine') || lowerLine.includes('training plan')) {
      inDietSection = false;
      continue;
    }

    if (inDietSection && line.trim() &&
      !lowerLine.includes('congratulations') &&
      !lowerLine.includes('points earned') &&
      !lowerLine.includes('progress photo')) {
      dietSectionLines.push(line.trim());
    }
  }

  return dietSectionLines.length > 0 ? dietSectionLines.slice(0, 10).join('\n') :
    "Ask your AI coach for a detailed nutrition plan in the chat.";
};

const Progress = () => {
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState({
    workoutPlan: null,
    dietPlan: null,
    weightData: [],
    progressPhotos: [],
    lastMonthPhoto: null,
    latestPhoto: null
  });
  const [showWeightInput, setShowWeightInput] = useState(false);
  const [newWeight, setNewWeight] = useState('');
  const [notification, setNotification] = useState(null);
  const [showFullPlanModal, setShowFullPlanModal] = useState(null); // 'workout' or 'diet' or null

  // Load saved workout and diet plans from localStorage
  useEffect(() => {
    const loadSavedPlans = () => {
      try {
        // Load latest workout plan
        const savedWorkoutPlan = localStorage.getItem('latestWorkoutPlan');
        const workoutPlan = savedWorkoutPlan ? JSON.parse(savedWorkoutPlan) : null;

        // Load latest diet plan
        const savedDietPlan = localStorage.getItem('latestDietPlan');
        const dietPlan = savedDietPlan ? JSON.parse(savedDietPlan) : null;

        setDashboardData(prev => ({
          ...prev,
          workoutPlan: workoutPlan,
          dietPlan: dietPlan
        }));
      } catch (error) {
        console.error('Error loading saved plans:', error);
      }
    };

    const loadProgressData = () => {
      // Load weight data
      const weightHistory = JSON.parse(localStorage.getItem('weightHistory') || '[]');

      // Load progress photos
      const progressHistory = JSON.parse(localStorage.getItem('progressHistory') || '[]');

      // Find last month and latest photos
      const now = new Date();
      const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());

      const sortedPhotos = progressHistory.sort((a, b) => new Date(b.date) - new Date(a.date));
      const latestPhoto = sortedPhotos[0] || null;

      const lastMonthPhoto = sortedPhotos.find(photo => {
        const photoDate = new Date(photo.date);
        return photoDate <= lastMonth;
      }) || null;

      setDashboardData(prev => ({
        ...prev,
        weightData: weightHistory,
        progressPhotos: progressHistory,
        lastMonthPhoto,
        latestPhoto
      }));
    };

    loadSavedPlans();
    loadProgressData();

    // Check for new plans and show notification
    const checkForNewPlans = () => {
      const lastWorkoutCheck = localStorage.getItem('lastWorkoutCheck');
      const lastDietCheck = localStorage.getItem('lastDietCheck');

      const savedWorkoutPlan = localStorage.getItem('latestWorkoutPlan');
      const savedDietPlan = localStorage.getItem('latestDietPlan');

      if (savedWorkoutPlan) {
        const workoutPlan = JSON.parse(savedWorkoutPlan);
        if (!lastWorkoutCheck || new Date(workoutPlan.timestamp) > new Date(lastWorkoutCheck)) {
          setNotification({ type: 'workout', message: 'New workout plan available!' });
          localStorage.setItem('lastWorkoutCheck', workoutPlan.timestamp);
        }
      }

      if (savedDietPlan) {
        const dietPlan = JSON.parse(savedDietPlan);
        if (!lastDietCheck || new Date(dietPlan.timestamp) > new Date(lastDietCheck)) {
          setNotification({ type: 'diet', message: 'New diet plan available!' });
          localStorage.setItem('lastDietCheck', dietPlan.timestamp);
        }
      }
    };

    checkForNewPlans();
  }, []);

  // Auto-dismiss notification after 5 seconds
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        setNotification(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [notification]);



  const generateWeightChart = () => {
    const { weightData } = dashboardData;
    if (!weightData || weightData.length === 0) {
      return generateDummyWeightData();
    }

    // Process real weight data for chart
    return weightData.slice(-6).map((entry, index) => ({
      month: new Date(entry.date).toLocaleDateString('en', { month: 'short' }),
      weight: entry.weight,
      x: (index / 5) * 100,
      y: 150 - ((entry.weight - 60) * 2) // Scale for visualization
    }));
  };

  const generateDummyWeightData = () => {
    // Generate dummy data for demonstration
    const months = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const weights = [75, 73, 71, 70, 68, 67];

    return months.map((month, index) => ({
      month,
      weight: weights[index],
      x: (index / 5) * 100,
      y: 150 - ((weights[index] - 60) * 2)
    }));
  };

  const addWeightEntry = () => {
    if (newWeight && !isNaN(newWeight)) {
      const weightEntry = {
        weight: parseFloat(newWeight),
        date: new Date().toISOString()
      };

      const updatedWeightData = [...dashboardData.weightData, weightEntry];
      localStorage.setItem('weightHistory', JSON.stringify(updatedWeightData));

      setDashboardData(prev => ({
        ...prev,
        weightData: updatedWeightData
      }));

      setNewWeight('');
      setShowWeightInput(false);
    }
  };

  const chartData = generateWeightChart();
  const currentWeight = chartData[chartData.length - 1]?.weight || 67;
  const previousWeight = chartData[chartData.length - 2]?.weight || 68;
  const weightChange = ((currentWeight - previousWeight) / previousWeight * 100).toFixed(1);

  return (
    <div className="flex h-auto min-h-screen w-full flex-col bg-gray-50 dark:bg-gray-900 pb-20 custom-scrollbar">
      <div className="flex-grow">
        <header className="flex items-center bg-white dark:bg-gray-800 p-4 pb-2 shadow-sm">
          <button
            onClick={() => navigate('/chat')}
            className="text-gray-600 dark:text-gray-300 flex size-10 shrink-0 items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            <svg fill="currentColor" height="24" viewBox="0 0 256 256" width="24">
              <path d="M224,128a8,8,0,0,1-8,8H59.31l58.35,58.34a8,8,0,0,1-11.32,11.32l-72-72a8,8,0,0,1,0-11.32l72-72a8,8,0,0,1,11.32,11.32L59.31,120H216A8,8,0,0,1,224,128Z"></path>
            </svg>
          </button>
          <h1 className="text-lg font-bold flex-1 text-center text-gray-800 dark:text-white">Dashboard</h1>
          <button
            onClick={() => {
              // Reload dashboard data
              const loadSavedPlans = () => {
                try {
                  const savedWorkoutPlan = localStorage.getItem('latestWorkoutPlan');
                  const workoutPlan = savedWorkoutPlan ? JSON.parse(savedWorkoutPlan) : null;

                  const savedDietPlan = localStorage.getItem('latestDietPlan');
                  const dietPlan = savedDietPlan ? JSON.parse(savedDietPlan) : null;

                  const weightHistory = JSON.parse(localStorage.getItem('weightHistory') || '[]');
                  const progressHistory = JSON.parse(localStorage.getItem('progressHistory') || '[]');

                  const now = new Date();
                  const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());

                  const sortedPhotos = progressHistory.sort((a, b) => new Date(b.date) - new Date(a.date));
                  const latestPhoto = sortedPhotos[0] || null;
                  const lastMonthPhoto = sortedPhotos.find(photo => {
                    const photoDate = new Date(photo.date);
                    return photoDate <= lastMonth;
                  }) || null;

                  setDashboardData({
                    workoutPlan,
                    dietPlan,
                    weightData: weightHistory,
                    progressPhotos: progressHistory,
                    lastMonthPhoto,
                    latestPhoto
                  });
                } catch (error) {
                  console.error('Error reloading dashboard data:', error);
                }
              };
              loadSavedPlans();
            }}
            className="text-gray-600 dark:text-gray-300 flex size-10 shrink-0 items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            title="Refresh Dashboard"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
        </header>

        <main className="p-4 space-y-6">
          {/* Weight Tracking Chart */}
          <section>
            <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">📊 Weight Progress</h2>
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Current Weight</p>
                  <p className="text-3xl font-bold text-gray-800 dark:text-white">{currentWeight} kg</p>
                </div>
                <button
                  onClick={() => setShowWeightInput(true)}
                  className="bg-blue-500 text-white px-3 py-1.5 rounded-lg text-sm hover:bg-blue-600 transition-colors"
                >
                  + Add Weight
                </button>
                <div className={`flex items-center gap-1.5 rounded-full px-3 py-1 ${weightChange < 0 ? 'bg-green-100 dark:bg-green-900/50' : 'bg-red-100 dark:bg-red-900/50'
                  }`}>
                  <svg className={`${weightChange < 0 ? 'text-green-500 dark:text-green-400' : 'text-red-500 dark:text-red-400'}`}
                    fill="currentColor" height="16" viewBox="0 0 256 256" width="16">
                    <path d={weightChange < 0 ?
                      "M200,64V168a8,8,0,0,1-16,0V83.31L76.69,190.63a8,8,0,0,1-11.32-11.32L172.69,72H96a8,8,0,0,1,0-16H192A8,8,0,0,1,200,64Z" :
                      "M56,192V88a8,8,0,0,1,16,0V172.69l107.31-107.32a8,8,0,0,1,11.32,11.32L83.31,184H160a8,8,0,0,1,0,16H64A8,8,0,0,1,56,192Z"
                    }></path>
                  </svg>
                  <p className={`text-sm font-medium ${weightChange < 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                    }`}>
                    {Math.abs(weightChange)}%
                  </p>
                </div>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Last 6 Months</p>

              {/* Weight Chart */}
              <div className="h-48 relative">
                <svg className="w-full h-full" viewBox="0 0 400 150">
                  <defs>
                    <linearGradient id="weightGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.3" />
                      <stop offset="100%" stopColor="#3B82F6" stopOpacity="0" />
                    </linearGradient>
                  </defs>

                  {/* Chart area */}
                  <path
                    d={`M 0 ${chartData[0]?.y || 75} ${chartData.map((point, index) =>
                      `L ${(index / (chartData.length - 1)) * 400} ${point.y}`
                    ).join(' ')} L 400 150 L 0 150 Z`}
                    fill="url(#weightGradient)"
                  />

                  {/* Chart line */}
                  <path
                    d={`M 0 ${chartData[0]?.y || 75} ${chartData.map((point, index) =>
                      `L ${(index / (chartData.length - 1)) * 400} ${point.y}`
                    ).join(' ')}`}
                    stroke="#3B82F6"
                    strokeWidth="3"
                    fill="none"
                    strokeLinecap="round"
                  />

                  {/* Data points */}
                  {chartData.map((point, index) => (
                    <circle
                      key={index}
                      cx={(index / (chartData.length - 1)) * 400}
                      cy={point.y}
                      r="4"
                      fill="#3B82F6"
                      stroke="white"
                      strokeWidth="2"
                    />
                  ))}
                </svg>

                {/* Month labels */}
                <div className="flex justify-between mt-2">
                  {chartData.map((point, index) => (
                    <span key={index} className="text-xs text-gray-500 dark:text-gray-400">
                      {point.month}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Progress Photos Comparison */}
          <section>
            <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">📸 Progress Photos</h2>
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
              {dashboardData.lastMonthPhoto || dashboardData.latestPhoto ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Last Month Photo */}
                  <div className="space-y-3">
                    <div className="text-center">
                      <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Previous Month</p>
                      <p className="text-xs text-gray-500 dark:text-gray-500">
                        {dashboardData.lastMonthPhoto ?
                          new Date(dashboardData.lastMonthPhoto.date).toLocaleDateString() :
                          'No photo available'
                        }
                      </p>
                    </div>
                    <div className="aspect-[3/4] bg-gray-100 dark:bg-gray-700 rounded-lg overflow-hidden">
                      {dashboardData.lastMonthPhoto?.photo?.url ? (
                        <img
                          src={dashboardData.lastMonthPhoto.photo.url}
                          alt="Previous month progress"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <div className="text-center">
                            <svg className="w-12 h-12 text-gray-400 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            <p className="text-sm text-gray-500 dark:text-gray-400">No previous photo</p>
                          </div>
                        </div>
                      )}
                    </div>
                    {dashboardData.lastMonthPhoto && (
                      <div className="text-center space-y-1">
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          Weight: {dashboardData.lastMonthPhoto.weight || 'N/A'} kg
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          BMI: {dashboardData.lastMonthPhoto.bmi || 'N/A'}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Latest Photo */}
                  <div className="space-y-3">
                    <div className="text-center">
                      <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Current</p>
                      <p className="text-xs text-gray-500 dark:text-gray-500">
                        {dashboardData.latestPhoto ?
                          new Date(dashboardData.latestPhoto.date).toLocaleDateString() :
                          'No photo available'
                        }
                      </p>
                    </div>
                    <div className="aspect-[3/4] bg-gray-100 dark:bg-gray-700 rounded-lg overflow-hidden">
                      {dashboardData.latestPhoto?.photo?.url ? (
                        <img
                          src={dashboardData.latestPhoto.photo.url}
                          alt="Latest progress"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <div className="text-center">
                            <svg className="w-12 h-12 text-gray-400 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Upload your first photo</p>
                          </div>
                        </div>
                      )}
                    </div>
                    {dashboardData.latestPhoto && (
                      <div className="text-center space-y-1">
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          Weight: {dashboardData.latestPhoto.weight || 'N/A'} kg
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          BMI: {dashboardData.latestPhoto.bmi || 'N/A'}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <p className="text-gray-600 dark:text-gray-400 mb-2">No progress photos yet</p>
                  <p className="text-sm text-gray-500 dark:text-gray-500">Upload photos in the chat to track your progress</p>
                </div>
              )}
            </div>
          </section>

          {/* Latest Workout Plan */}
          <section>
            <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">💪 Latest Workout Plan</h2>
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
              {dashboardData.workoutPlan ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Updated: {new Date(dashboardData.workoutPlan.timestamp).toLocaleDateString()} at {new Date(dashboardData.workoutPlan.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setShowFullPlanModal('workout')}
                        className="text-blue-600 dark:text-blue-400 text-sm font-medium hover:underline"
                      >
                        View Full Details
                      </button>
                      <span className="bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 px-2 py-1 rounded-full text-xs font-medium">
                        💬 From AI Coach
                      </span>
                      <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" title="Recently updated"></span>
                    </div>
                  </div>

                  {/* Workout Plan Content */}
                  <div className="space-y-4">
                    {dashboardData.workoutPlan.extracted && dashboardData.workoutPlan.extracted.length > 0 ? (
                      <div className="space-y-2">
                        <h4 className="font-semibold text-gray-800 dark:text-white mb-3">🏋️ Workout Routine:</h4>
                        {dashboardData.workoutPlan.extracted.map((item, index) => (
                          <div key={index} className="flex items-start gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-700">
                            <div className="w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">
                              {index + 1}
                            </div>
                            <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{item.replace(/^[•\-*]\s*/, '')}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <h4 className="font-semibold text-gray-800 dark:text-white">📋 Workout Plan:</h4>
                        <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-700">
                          <div className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                            {extractWorkoutFromContent(dashboardData.workoutPlan.content)}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <svg className="w-12 h-12 text-gray-400 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  <p className="text-gray-600 dark:text-gray-400 mb-2">No workout plan found</p>
                  <p className="text-sm text-gray-500 dark:text-gray-500">Ask your AI coach for a personalized workout plan</p>
                  <button
                    onClick={() => navigate('/chat')}
                    className="mt-3 bg-blue-500 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-600 transition-colors"
                  >
                    Get Workout Plan
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* Latest Diet Plan */}
          <section>
            <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">🥗 Latest Diet Plan</h2>
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
              {dashboardData.dietPlan ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Updated: {new Date(dashboardData.dietPlan.timestamp).toLocaleDateString()} at {new Date(dashboardData.dietPlan.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setShowFullPlanModal('diet')}
                        className="text-green-600 dark:text-green-400 text-sm font-medium hover:underline"
                      >
                        View Full Details
                      </button>
                      <span className="bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 px-2 py-1 rounded-full text-xs font-medium">
                        💬 From AI Coach
                      </span>
                      <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" title="Recently updated"></span>
                    </div>
                  </div>

                  {dashboardData.dietPlan.extracted && dashboardData.dietPlan.extracted.length > 0 ? (
                    <div className="space-y-2">
                      <h4 className="font-semibold text-gray-800 dark:text-white mb-3">🥗 Nutrition Plan:</h4>
                      {dashboardData.dietPlan.extracted.map((item, index) => (
                        <div key={index} className="flex items-start gap-3 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-700">
                          <div className="w-6 h-6 bg-green-500 text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">
                            {index + 1}
                          </div>
                          <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{item.replace(/^[•\-*]\s*/, '')}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <h4 className="font-semibold text-gray-800 dark:text-white">🥗 Diet Plan:</h4>
                      <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-700">
                        <div className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                          {extractDietFromContent(dashboardData.dietPlan.content)}
                        </div>
                      </div>
                    </div>
                  )}


                </div>
              ) : (
                <div className="text-center py-8">
                  <svg className="w-12 h-12 text-gray-400 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17M17 13v6a2 2 0 01-2 2H9a2 2 0 01-2-2v-6m8 0V9a2 2 0 00-2-2H9a2 2 0 00-2 2v4.01" />
                  </svg>
                  <p className="text-gray-600 dark:text-gray-400 mb-2">No diet plan found</p>
                  <p className="text-sm text-gray-500 dark:text-gray-500">Ask your AI coach for a personalized nutrition plan</p>
                  <button
                    onClick={() => navigate('/chat')}
                    className="mt-3 bg-green-500 text-white px-4 py-2 rounded-lg text-sm hover:bg-green-600 transition-colors"
                  >
                    Get Diet Plan
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* Quick Stats */}
          <section>
            <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">📈 Quick Stats</h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-200 dark:border-gray-700">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                    <svg className="w-5 h-5 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Progress Photos</p>
                    <p className="text-lg font-bold text-gray-800 dark:text-white">{dashboardData.progressPhotos.length}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-200 dark:border-gray-700">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
                    <svg className="w-5 h-5 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Days Active</p>
                    <p className="text-lg font-bold text-gray-800 dark:text-white">
                      {dashboardData.progressPhotos.length > 0 ?
                        Math.floor((new Date() - new Date(dashboardData.progressPhotos[dashboardData.progressPhotos.length - 1]?.date)) / (1000 * 60 * 60 * 24)) || 1 :
                        0
                      }
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>

      {/* Weight Input Modal */}
      {showWeightInput && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl w-full max-w-sm">
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Add Weight Entry</h3>
              <button
                onClick={() => setShowWeightInput(false)}
                className="text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-6">
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Weight (kg)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={newWeight}
                  onChange={(e) => setNewWeight(e.target.value)}
                  placeholder="Enter your weight"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  autoFocus
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowWeightInput(false)}
                  className="flex-1 px-4 py-2 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={addWeightEntry}
                  disabled={!newWeight || isNaN(newWeight)}
                  className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Add Entry
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Notification Toast */}
      {notification && (
        <div className="fixed top-4 right-4 z-[9999] bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg p-4 max-w-sm">
          <div className="flex items-center gap-3">
            <div className={`w-3 h-3 rounded-full ${notification.type === 'workout' ? 'bg-blue-500' : 'bg-green-500'}`}></div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-800 dark:text-white">{notification.message}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Check your dashboard for updates</p>
            </div>
            <button
              onClick={() => setNotification(null)}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* Full Plan Details Modal */}
      {showFullPlanModal && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-xl font-semibold text-gray-800 dark:text-white flex items-center gap-2">
                {showFullPlanModal === 'workout' ? (
                  <>
                    <span>💪</span>
                    Complete Workout Plan
                  </>
                ) : (
                  <>
                    <span>🥗</span>
                    Complete Diet Plan
                  </>
                )}
              </h3>
              <button
                onClick={() => setShowFullPlanModal(null)}
                className="text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)] custom-scrollbar">
              {showFullPlanModal === 'workout' && dashboardData.workoutPlan && (
                <div className="space-y-4">
                  <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-700">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                      </div>
                      <div>
                        <h4 className="font-semibold text-blue-800 dark:text-blue-300">AI Coach Response</h4>
                        <p className="text-xs text-blue-600 dark:text-blue-400">
                          Generated on {new Date(dashboardData.workoutPlan.timestamp).toLocaleDateString()} at {new Date(dashboardData.workoutPlan.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                    <div
                      className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed"
                      dangerouslySetInnerHTML={{
                        __html: dashboardData.workoutPlan.content
                          .replace(/\*\*(.*?)\*\*/g, '<strong class="text-blue-600 dark:text-blue-400 font-semibold">$1</strong>')
                          .replace(/\n/g, '<br>')
                      }}
                    />
                  </div>
                </div>
              )}

              {showFullPlanModal === 'diet' && dashboardData.dietPlan && (
                <div className="space-y-4">
                  <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4 border border-green-200 dark:border-green-700">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17M17 13v6a2 2 0 01-2 2H9a2 2 0 01-2-2v-6m8 0V9a2 2 0 00-2-2H9a2 2 0 00-2 2v4.01" />
                        </svg>
                      </div>
                      <div>
                        <h4 className="font-semibold text-green-800 dark:text-green-300">AI Coach Response</h4>
                        <p className="text-xs text-green-600 dark:text-green-400">
                          Generated on {new Date(dashboardData.dietPlan.timestamp).toLocaleDateString()} at {new Date(dashboardData.dietPlan.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                    <div
                      className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed"
                      dangerouslySetInnerHTML={{
                        __html: dashboardData.dietPlan.content
                          .replace(/\*\*(.*?)\*\*/g, '<strong class="text-green-600 dark:text-green-400 font-semibold">$1</strong>')
                          .replace(/\n/g, '<br>')
                      }}
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50">
              <button
                onClick={() => setShowFullPlanModal(null)}
                className="px-4 py-2 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                Close
              </button>
              <button
                onClick={() => {
                  // Copy to clipboard functionality
                  const content = showFullPlanModal === 'workout' ?
                    dashboardData.workoutPlan.content :
                    dashboardData.dietPlan.content;
                  navigator.clipboard.writeText(content).then(() => {
                    alert('Plan copied to clipboard!');
                  }).catch(() => {
                    alert('Failed to copy to clipboard');
                  });
                }}
                className={`px-4 py-2 text-white rounded-lg transition-colors ${showFullPlanModal === 'workout'
                  ? 'bg-blue-500 hover:bg-blue-600'
                  : 'bg-green-500 hover:bg-green-600'
                  }`}
              >
                Copy to Clipboard
              </button>
            </div>
          </div>
        </div>
      )}

      <Navigation currentPage="progress" />
    </div>
  );
};

export default Progress;