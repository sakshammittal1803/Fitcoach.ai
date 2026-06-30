import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navigation from './Navigation';

const Rewards = () => {
  const [userPoints, setUserPoints] = useState(0);
  const [userName, setUserName] = useState('');
  const [claimedRewards, setClaimedRewards] = useState([]);
  const [redemptionHistory, setRedemptionHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [showDiscountModal, setShowDiscountModal] = useState(false);
  const [generatedCode, setGeneratedCode] = useState(null);
  const [showMyCodes, setShowMyCodes] = useState(false);
  const [myCodes, setMyCodes] = useState([]);
  const [showShopItemModal, setShowShopItemModal] = useState(false);
  const [purchasedItem, setPurchasedItem] = useState(null);
  const navigate = useNavigate();

  // Handle Escape key to close modals
  useEffect(() => {
    const handleEscapeKey = (event) => {
      if (event.key === 'Escape') {
        if (showDiscountModal) setShowDiscountModal(false);
        if (showShopItemModal) setShowShopItemModal(false);
        if (showMyCodes) setShowMyCodes(false);
        if (showHistory) setShowHistory(false);
      }
    };

    document.addEventListener('keydown', handleEscapeKey);
    return () => document.removeEventListener('keydown', handleEscapeKey);
  }, [showDiscountModal, showShopItemModal, showMyCodes, showHistory]);

  // Initialize user data and check daily login
  useEffect(() => {
    const storedUserName = localStorage.getItem('userName') || 'User';
    const storedPoints = localStorage.getItem('userPoints') || '150';
    const storedClaimedRewards = JSON.parse(localStorage.getItem('claimedRewards') || '[]');
    const storedRedemptions = JSON.parse(localStorage.getItem('rewardRedemptions') || '[]');

    setUserName(storedUserName);
    setUserPoints(parseInt(storedPoints));
    setClaimedRewards(storedClaimedRewards);
    setRedemptionHistory(storedRedemptions);
    
    // Load discount codes
    const storedCodes = JSON.parse(localStorage.getItem('discountCodes') || '[]');
    setMyCodes(storedCodes);

    // Check and update login streak
    const today = new Date().toDateString();
    const lastLogin = localStorage.getItem('lastLoginDate');
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    if (lastLogin !== today) {
      // Check if login streak should continue or reset
      if (lastLogin === yesterday.toDateString()) {
        // Consecutive day, maintain streak
        const currentStreak = getLoginStreak();
        localStorage.setItem('loginStreak', (currentStreak + 1).toString());
      } else if (lastLogin && lastLogin !== yesterday.toDateString()) {
        // Missed a day, reset streak
        localStorage.setItem('loginStreak', '1');
      } else if (!lastLogin) {
        // First time login
        localStorage.setItem('loginStreak', '1');
      }

      // Update last login date
      localStorage.setItem('lastLoginDate', today);
    }
  }, []);

  // Check if user has logged in today
  const hasLoggedInToday = () => {
    const lastLogin = localStorage.getItem('lastLoginDate');
    const today = new Date().toDateString();
    return lastLogin === today;
  };

  // Check login streak
  const getLoginStreak = () => {
    return parseInt(localStorage.getItem('loginStreak') || '0');
  };

  // Check last monthly pic upload
  const getLastPicUpload = () => {
    const lastUpload = localStorage.getItem('lastPicUpload');
    return lastUpload ? new Date(lastUpload) : null;
  };

  // Check if monthly pic is due
  const isPicUploadDue = () => {
    const lastUpload = getLastPicUpload();
    if (!lastUpload) return true;

    const now = new Date();
    const daysSinceUpload = Math.floor((now - lastUpload) / (1000 * 60 * 60 * 24));
    return daysSinceUpload >= 30;
  };

  // Get referral count
  const getReferralCount = () => {
    return parseInt(localStorage.getItem('referralCount') || '0');
  };

  // Reward categories
  const rewardCategories = [
    {
      id: 'daily',
      title: 'Daily Login Rewards',
      icon: '📅',
      rewards: [
        {
          id: 1,
          title: 'Daily Login Bonus',
          points: 10,
          claimed: hasLoggedInToday(),
          type: 'daily',
          description: 'Login every day to earn points'
        },
        {
          id: 2,
          title: '7-Day Login Streak',
          points: 50,
          claimed: getLoginStreak() >= 7,
          type: 'streak',
          description: `Current streak: ${getLoginStreak()} days`
        },
        {
          id: 3,
          title: '30-Day Login Streak',
          points: 500,
          claimed: getLoginStreak() >= 30,
          type: 'streak',
          description: `Current streak: ${getLoginStreak()} days`
        }
      ]
    },
    {
      id: 'monthly',
      title: 'Monthly Progress Photos',
      icon: '📸',
      rewards: [
        {
          id: 4,
          title: 'Upload Monthly Progress Photo',
          points: 200,
          claimed: !isPicUploadDue(),
          type: 'monthly',
          description: 'Upload your monthly transformation photo',
          action: 'upload'
        },
        {
          id: 5,
          title: '3-Month Photo Consistency',
          points: 750,
          claimed: false,
          type: 'consistency',
          description: 'Upload photos for 3 consecutive months'
        },
      ]
    },
    {
      id: 'referral',
      title: 'Referral Program',
      icon: '👥',
      rewards: [
        {
          id: 7,
          title: 'Refer a Friend',
          points: 300,
          claimed: false,
          type: 'referral',
          description: 'Invite friends to join FitCoach AI',
          action: 'refer'
        },
        {
          id: 8,
          title: '5 Successful Referrals',
          points: 1000,
          claimed: getReferralCount() >= 5,
          type: 'referral_milestone',
          description: `Current referrals: ${getReferralCount()}/5`
        },
        {
          id: 9,
          title: '10 Referral Champion',
          points: 2000,
          claimed: getReferralCount() >= 10,
          type: 'referral_champion',
          description: `Current referrals: ${getReferralCount()}/10`
        }
      ]
    }
  ];

  // Discount codes that can be redeemed for official website
  const discountCodes = [
    { id: 'discount10', name: '10% Off Discount Code', cost: 1000, discount: 10, icon: '🎫', description: 'Get 10% off on official FitCoach products' },
    { id: 'discount15', name: '15% Off Discount Code', cost: 1500, discount: 15, icon: '🎟️', description: 'Get 15% off on official FitCoach products' },
    { id: 'discount20', name: '20% Off Discount Code', cost: 2000, discount: 20, icon: '🏷️', description: 'Get 20% off on official FitCoach products' },
    { id: 'discount25', name: '25% Off Discount Code', cost: 2500, discount: 25, icon: '💳', description: 'Get 25% off on official FitCoach products' },
    { id: 'discount30', name: '30% Off Discount Code', cost: 3000, discount: 30, icon: '🎁', description: 'Get 30% off on official FitCoach products' }
  ];

  // Shop items that can be purchased with points
  const shopCategories = [
    {
      id: 'supplements',
      title: 'Supplements & Nutrition',
      icon: '💊',
      items: [
        { id: 1, name: 'FitCoach Premium (1 Month)', cost: 2500, icon: '🎯', description: '1-month premium app access coupon' },
        { id: 2, name: 'Optimum Nutrition 20% Off', cost: 3000, icon: '🥤', description: 'Discount on whey protein & supplements' },
        { id: 3, name: 'Dymatize ISO100 Coupon', cost: 5050, icon: '💪', description: '15% off premium whey isolate' },
        { id: 4, name: 'BSN Supplements Deal', cost: 2000, icon: '⚡', description: '25% off pre-workout & creatine' },
        { id: 5, name: 'MuscleTech Bundle Offer', cost: 3500, icon: '🔥', description: '30% off protein + pre-workout combo' },
        { id: 6, name: 'Cellucor C4 Energy Discount', cost: 1500, icon: '⚡', description: '20% off C4 pre-workout series' },
        { id: 7, name: 'Quest Nutrition Bars', cost: 2000, icon: '🍫', description: '15% off protein bars & snacks' }
      ]
    },
    {
      id: 'fitness',
      title: 'Fitness & Equipment',
      icon: '🏋️',
      items: [
        { id: 8, name: 'Nike Training Gear 15% Off', cost: 4000, icon: '👟', description: 'Discount on Nike fitness apparel' },
        { id: 9, name: 'Adidas Workout Clothes', cost: 3500, icon: '👕', description: '20% off Adidas activewear' },
        { id: 10, name: 'Under Armour Gear Deal', cost: 3000, icon: '🎽', description: '25% off UA performance wear' },
        { id: 11, name: 'Bowflex Equipment Coupon', cost: 5000, icon: '🏋️', description: '$100 off home gym equipment' },
        { id: 12, name: 'Resistance Bands Set', cost: 1200, icon: '🔗', description: 'Free premium resistance band set' },
        { id: 13, name: 'Yoga Mat Premium', cost: 1000, icon: '🧘', description: 'High-quality eco-friendly yoga mat' }
      ]
    }
  ];

  const claimReward = (reward) => {
    if (!claimedRewards.includes(reward.id)) {
      const newPoints = userPoints + reward.points;
      const newClaimedRewards = [...claimedRewards, reward.id];

      setUserPoints(newPoints);
      setClaimedRewards(newClaimedRewards);

      // Save to localStorage
      localStorage.setItem('userPoints', newPoints.toString());
      localStorage.setItem('claimedRewards', JSON.stringify(newClaimedRewards));

      // Handle daily login
      if (reward.type === 'daily') {
        const today = new Date().toDateString();
        localStorage.setItem('lastLoginDate', today);

        // Update login streak
        const currentStreak = getLoginStreak();
        localStorage.setItem('loginStreak', (currentStreak + 1).toString());
      }
    }
  };

  const handlePhotoUpload = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (file) {
        // Save upload date
        const today = new Date().toISOString();
        localStorage.setItem('lastPicUpload', today);

        // Award points
        const newPoints = userPoints + 200;
        setUserPoints(newPoints);
        localStorage.setItem('userPoints', newPoints.toString());

        // Mark as claimed
        const newClaimedRewards = [...claimedRewards, 4];
        setClaimedRewards(newClaimedRewards);
        localStorage.setItem('claimedRewards', JSON.stringify(newClaimedRewards));

        alert('Photo uploaded successfully! +200 points earned!');
      }
    };
    input.click();
  };

  const handleReferral = () => {
    const referralCode = `FITCOACH${userName.toUpperCase()}${Math.random().toString(36).substr(2, 4)}`;
    const referralLink = `https://fitcoach.ai/join?ref=${referralCode}`;

    // Copy to clipboard
    navigator.clipboard.writeText(referralLink).then(() => {
      alert(`Referral link copied to clipboard!\n\nShare this link: ${referralLink}\n\nYou'll earn 300 points for each friend who joins!`);

      // For demo purposes, simulate a referral
      const currentReferrals = getReferralCount();
      localStorage.setItem('referralCount', (currentReferrals + 1).toString());

      // Award points
      const newPoints = userPoints + 300;
      setUserPoints(newPoints);
      localStorage.setItem('userPoints', newPoints.toString());
    }).catch(() => {
      alert(`Your referral link: ${referralLink}\n\nShare this with friends to earn 300 points each!`);
    });
  };

  const purchaseItem = (item) => {
    if (userPoints >= item.cost) {
      // Confirm purchase
      const confirmPurchase = window.confirm(
        `Are you sure you want to redeem ${item.name} for ${item.cost} points?\n\nYour current balance: ${userPoints} points\nAfter purchase: ${userPoints - item.cost} points`
      );

      if (confirmPurchase) {
        const newPoints = userPoints - item.cost;
        setUserPoints(newPoints);
        localStorage.setItem('userPoints', newPoints.toString());

        // Generate coupon code for the item
        const couponCode = `${item.name.replace(/\s+/g, '').toUpperCase().substring(0, 8)}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
        
        // Create purchased item with coupon
        const purchasedItemData = {
          ...item,
          couponCode: couponCode,
          purchaseDate: new Date().toISOString(),
          expiryDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString(), // 60 days from now
          pointsSpent: item.cost
        };

        // Add to purchase history
        const purchase = {
          id: Date.now(),
          item: purchasedItemData,
          cost: item.cost,
          date: new Date().toISOString(),
          type: 'redemption'
        };

        const existingHistory = JSON.parse(localStorage.getItem('rewardRedemptions') || '[]');
        const newHistory = [purchase, ...existingHistory];
        localStorage.setItem('rewardRedemptions', JSON.stringify(newHistory));
        setRedemptionHistory(newHistory);

        // Show the purchased item modal
        setPurchasedItem(purchasedItemData);
        setShowShopItemModal(true);
      }
    } else {
      alert(`Insufficient points!\n\nYou need ${item.cost - userPoints} more points to redeem this item.\nCurrent balance: ${userPoints} points`);
    }
  };

  const generateDiscountCode = (discountItem) => {
    if (userPoints >= discountItem.cost) {
      // Confirm purchase
      const confirmPurchase = window.confirm(
        `Are you sure you want to redeem ${discountItem.name} for ${discountItem.cost} points?\n\nYour current balance: ${userPoints} points\nAfter purchase: ${userPoints - discountItem.cost} points`
      );

      if (confirmPurchase) {
        const newPoints = userPoints - discountItem.cost;
        setUserPoints(newPoints);
        localStorage.setItem('userPoints', newPoints.toString());

        // Generate unique discount code
        const codePrefix = `FITCOACH${discountItem.discount}`;
        const randomSuffix = Math.random().toString(36).substr(2, 6).toUpperCase();
        const discountCode = `${codePrefix}-${randomSuffix}`;

        // Create code object with details
        const codeData = {
          code: discountCode,
          discount: discountItem.discount,
          name: discountItem.name,
          generatedDate: new Date().toISOString(),
          expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days from now
          used: false
        };

        // Save to localStorage
        const existingCodes = JSON.parse(localStorage.getItem('discountCodes') || '[]');
        const newCodes = [codeData, ...existingCodes];
        localStorage.setItem('discountCodes', JSON.stringify(newCodes));
        setMyCodes(newCodes);

        // Add to purchase history
        const purchase = {
          id: Date.now(),
          item: { ...discountItem, code: discountCode },
          cost: discountItem.cost,
          date: new Date().toISOString(),
          type: 'discount_code'
        };

        const existingHistory = JSON.parse(localStorage.getItem('rewardRedemptions') || '[]');
        const newHistory = [purchase, ...existingHistory];
        localStorage.setItem('rewardRedemptions', JSON.stringify(newHistory));
        setRedemptionHistory(newHistory);

        // Show the generated code
        setGeneratedCode(codeData);
        setShowDiscountModal(true);
      }
    } else {
      alert(`Insufficient points!\n\nYou need ${discountItem.cost - userPoints} more points to redeem this discount code.\nCurrent balance: ${userPoints} points`);
    }
  };

  const copyCodeToClipboard = (code) => {
    navigator.clipboard.writeText(code).then(() => {
      alert('Discount code copied to clipboard!');
    }).catch(() => {
      // Fallback for browsers that don't support clipboard API
      const textArea = document.createElement('textarea');
      textArea.value = code;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      alert('Discount code copied to clipboard!');
    });
  };

  const getPointsColor = (points) => {
    if (points >= 1000) return 'text-purple-600';
    if (points >= 500) return 'text-blue-600';
    if (points >= 100) return 'text-green-600';
    return 'text-orange-600';
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-gray-900 pb-20 custom-scrollbar">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white dark:bg-gray-800 shadow-sm p-3 sm:p-4">
        <div className="flex items-center justify-between">
          <button
            onClick={() => navigate('/chat')}
            className="text-gray-600 dark:text-gray-300 p-2 hover:scale-105 hover:text-primary transition-all duration-200 ease-out active:scale-95"
          >
            <svg fill="currentColor" height="20px" viewBox="0 0 256 256" width="20px" className="sm:w-6 sm:h-6">
              <path d="M224,128a8,8,0,0,1-8,8H59.31l58.35,58.34a8,8,0,0,1-11.32,11.32l-72-72a8,8,0,0,1,0-11.32l72-72a8,8,0,0,1,11.32,11.32L59.31,120H216A8,8,0,0,1,224,128Z"></path>
            </svg>
          </button>
          <h1 className="text-lg sm:text-xl font-bold text-gray-800 dark:text-white">Rewards</h1>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowMyCodes(true)}
              className="text-gray-600 dark:text-gray-300 p-2 hover:scale-105 hover:text-primary transition-all duration-200 ease-out active:scale-95"
              title="My Discount Codes"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
              </svg>
            </button>
            <button
              onClick={() => setShowHistory(true)}
              className="text-gray-600 dark:text-gray-300 p-2 hover:scale-105 hover:text-primary transition-all duration-200 ease-out active:scale-95"
              title="Redemption History"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Points Display */}
      <div className="p-3 sm:p-4">
        <div className="bg-gradient-to-r from-primary to-purple-600 rounded-2xl p-4 sm:p-6 text-white shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base sm:text-lg font-medium opacity-90">Hey {userName}!</h2>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-2xl sm:text-3xl font-bold">{userPoints.toLocaleString()}</span>
                <span className="text-base sm:text-lg opacity-90">points</span>
              </div>
            </div>
            <div className="text-3xl sm:text-4xl">🏅</div>
          </div>

        </div>
      </div>

      {/* Daily Streak Display */}
      <div className="px-3 sm:px-4">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4 border border-orange-200 dark:border-orange-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="text-2xl">🔥</div>
              <div>
                <h3 className="text-base font-semibold text-gray-800 dark:text-white">Daily Streak</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">Keep it going!</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-orange-500">{getLoginStreak()}</div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {getLoginStreak() === 1 ? 'day' : 'days'}
              </p>
            </div>
          </div>



          {/* Streak Achievements */}
          <div className="mt-3 flex gap-2">
            {[7, 14, 30, 60, 100].map((milestone) => (
              <div
                key={milestone}
                className={`flex items-center justify-center w-8 h-8 rounded-full text-xs font-bold ${getLoginStreak() >= milestone
                  ? 'bg-orange-500 text-white'
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
                  }`}
                title={`${milestone} day milestone`}
              >
                {milestone >= 100 ? '💯' : milestone >= 60 ? '🏆' : milestone >= 30 ? '🥇' : milestone >= 14 ? '🥈' : '🥉'}
              </div>
            ))}
          </div>

          {getLoginStreak() > 0 && (
            <div className="mt-3 text-center">
              <p className="text-xs text-gray-600 dark:text-gray-400">
                {getLoginStreak() >= 100 ? '🎉 Incredible! You\'re a fitness legend!' :
                  getLoginStreak() >= 60 ? '🔥 Amazing streak! You\'re unstoppable!' :
                    getLoginStreak() >= 30 ? '💪 One month strong! Keep crushing it!' :
                      getLoginStreak() >= 14 ? '⭐ Two weeks in a row! You\'re on fire!' :
                        getLoginStreak() >= 7 ? '🚀 One week streak! Great momentum!' :
                          getLoginStreak() >= 3 ? '✨ Building a habit! Keep it up!' :
                            '🌟 Great start! Come back tomorrow!'}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 p-3 sm:p-4 space-y-4 sm:space-y-6">
        {/* Reward Categories */}
        {rewardCategories.map((category) => (
          <div key={category.id} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-3 sm:p-4">
            <div className="flex items-center gap-2 sm:gap-3 mb-3 sm:mb-4">
              <span className="text-xl sm:text-2xl">{category.icon}</span>
              <h3 className="text-base sm:text-lg font-semibold text-gray-800 dark:text-white">{category.title}</h3>
            </div>

            <div className="space-y-3">
              {category.rewards.map((reward) => {
                const isClaimed = claimedRewards.includes(reward.id);
                return (
                  <div
                    key={reward.id}
                    className={`flex items-center justify-between p-2 sm:p-3 rounded-lg border transition-all duration-200 ${isClaimed
                      ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-700'
                      : 'bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 hover:border-primary'
                      }`}
                  >
                    <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
                      <div className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center flex-shrink-0 ${isClaimed ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'
                        }`}>
                        {isClaimed && (
                          <svg className="w-3 h-3 sm:w-4 sm:h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`font-medium text-sm sm:text-base ${isClaimed ? 'text-green-700 dark:text-green-300' : 'text-gray-800 dark:text-white'}`}>
                          {reward.title}
                        </p>
                        <p className={`text-xs sm:text-sm ${getPointsColor(reward.points)} font-semibold`}>
                          +{reward.points} points
                        </p>
                        {reward.description && (
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            {reward.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex-shrink-0 ml-2">
                      {!isClaimed && reward.action === 'upload' && (
                        <button
                          onClick={handlePhotoUpload}
                          className="px-2 sm:px-4 py-1.5 sm:py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-medium flex items-center gap-1 sm:gap-2 text-xs sm:text-sm"
                        >
                          <svg className="w-3 h-3 sm:w-4 sm:h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
                          </svg>
                          <span className="hidden sm:inline">Upload Photo</span>
                          <span className="sm:hidden">Upload</span>
                        </button>
                      )}

                      {!isClaimed && reward.action === 'refer' && (
                        <button
                          onClick={handleReferral}
                          className="px-2 sm:px-4 py-1.5 sm:py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors font-medium flex items-center gap-1 sm:gap-2 text-xs sm:text-sm"
                        >
                          <svg className="w-3 h-3 sm:w-4 sm:h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M15 8a3 3 0 10-2.977-2.63l-4.94 2.47a3 3 0 100 4.319l4.94 2.47a3 3 0 10.895-1.789l-4.94-2.47a3.027 3.027 0 000-.74l4.94-2.47C13.456 7.68 14.19 8 15 8z" />
                          </svg>
                          <span className="hidden sm:inline">Share Link</span>
                          <span className="sm:hidden">Share</span>
                        </button>
                      )}

                      {!isClaimed && !reward.action && (
                        <button
                          onClick={() => claimReward(reward)}
                          className="px-2 sm:px-4 py-1.5 sm:py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors font-medium text-xs sm:text-sm"
                        >
                          Claim
                        </button>
                      )}

                      {isClaimed && (
                        <span className="text-green-600 dark:text-green-400 font-medium flex items-center gap-1 text-xs sm:text-sm">
                          <svg className="w-3 h-3 sm:w-4 sm:h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                          Claimed
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}

        {/* Discount Codes Section */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-3 sm:p-4">
          <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-6">
            <span className="text-xl sm:text-2xl">🎫</span>
            <h3 className="text-base sm:text-lg font-semibold text-gray-800 dark:text-white">Official Website Discount Codes</h3>
          </div>
          
          <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-700">
            <div className="flex items-start gap-2">
              <div className="text-blue-500 mt-0.5">ℹ️</div>
              <div>
                <p className="text-sm text-blue-800 dark:text-blue-200 font-medium">How it works:</p>
                <p className="text-xs text-blue-700 dark:text-blue-300 mt-1">
                  Redeem points for discount codes that can be used on our official website. Each code is valid for 30 days and can be used once.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {discountCodes.map((discountItem) => (
              <div
                key={discountItem.id}
                className="border border-gray-200 dark:border-gray-600 rounded-lg p-3 sm:p-4 hover:border-primary transition-all duration-200 hover:shadow-md"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
                    <span className="text-lg sm:text-2xl flex-shrink-0">{discountItem.icon}</span>
                    <div className="flex-1 min-w-0">
                      <h5 className="font-medium text-gray-800 dark:text-white text-xs sm:text-sm leading-tight">{discountItem.name}</h5>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">{discountItem.description}</p>
                      <div className="mt-2 inline-flex items-center px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 rounded-full text-xs font-medium">
                        {discountItem.discount}% OFF
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm sm:text-lg font-bold text-primary">{discountItem.cost} pts</span>
                  <button
                    onClick={() => generateDiscountCode(discountItem)}
                    disabled={userPoints < discountItem.cost}
                    className={`px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg font-medium transition-all duration-200 text-xs sm:text-sm ${userPoints >= discountItem.cost
                      ? 'bg-primary text-white hover:bg-primary/90 hover:scale-105 active:scale-95'
                      : 'bg-gray-300 dark:bg-gray-600 text-gray-500 dark:text-gray-400 cursor-not-allowed'
                      }`}
                  >
                    {userPoints >= discountItem.cost ? 'Redeem Code' : 'Need more pts'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Points Shop */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-3 sm:p-4">
          <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-6">
            <span className="text-xl sm:text-2xl">🛍️</span>
            <h3 className="text-base sm:text-lg font-semibold text-gray-800 dark:text-white">Points Shop</h3>
          </div>

          {shopCategories.map((category) => (
            <div key={category.id} className="mb-6 sm:mb-8 last:mb-0">
              <div className="flex items-center gap-2 sm:gap-3 mb-3 sm:mb-4">
                <span className="text-lg sm:text-xl">{category.icon}</span>
                <h4 className="text-sm sm:text-base font-semibold text-gray-700 dark:text-gray-200">{category.title}</h4>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                {category.items.map((item) => (
                  <div
                    key={item.id}
                    className="border border-gray-200 dark:border-gray-600 rounded-lg p-3 sm:p-4 hover:border-primary transition-all duration-200 hover:shadow-md"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
                        <span className="text-lg sm:text-2xl flex-shrink-0">{item.icon}</span>
                        <div className="flex-1 min-w-0">
                          <h5 className="font-medium text-gray-800 dark:text-white text-xs sm:text-sm leading-tight">{item.name}</h5>
                          <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">{item.description}</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm sm:text-lg font-bold text-primary">{item.cost} pts</span>
                      <button
                        onClick={() => purchaseItem(item)}
                        disabled={userPoints < item.cost}
                        className={`px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg font-medium transition-all duration-200 text-xs sm:text-sm ${userPoints >= item.cost
                          ? 'bg-primary text-white hover:bg-primary/90 hover:scale-105 active:scale-95'
                          : 'bg-gray-300 dark:bg-gray-600 text-gray-500 dark:text-gray-400 cursor-not-allowed'
                          }`}
                      >
                        {userPoints >= item.cost ? 'Purchase' : 'Need more pts'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Redemption History Modal */}
      {showHistory && (
        <div 
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowHistory(false);
          }}
        >
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl w-full max-w-md max-h-[80vh] flex flex-col">
            {/* History Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Redemption History</h3>
              <button
                onClick={() => setShowHistory(false)}
                className="text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full p-1 transition-colors"
                title="Close"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* History Items */}
            <div className="flex-1 overflow-y-auto p-4">
              {redemptionHistory.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-4xl mb-4">📋</div>
                  <p className="text-gray-600 dark:text-gray-400">No redemptions yet</p>
                  <p className="text-sm text-gray-500 dark:text-gray-500 mt-2">Start redeeming items to see your history here</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {redemptionHistory.map((redemption) => (
                    <div key={redemption.id} className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                      <div className="text-2xl">{redemption.item.icon}</div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-800 dark:text-white text-sm truncate">{redemption.item.name}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {new Date(redemption.date).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-red-600 dark:text-red-400 font-semibold text-sm">-{redemption.cost} pts</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* History Footer */}
            <div className="p-4 border-t border-gray-200 dark:border-gray-700">
              <div className="text-center">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Total Redeemed: <span className="font-semibold text-red-600 dark:text-red-400">
                    {redemptionHistory.reduce((total, item) => total + item.cost, 0)} points
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Discount Code Modal */}
      {showDiscountModal && generatedCode && (
        <div 
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowDiscountModal(false);
          }}
        >
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl w-full max-w-md">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white">🎉 Discount Code Generated!</h3>
              <button
                onClick={() => setShowDiscountModal(false)}
                className="text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full p-1 transition-colors"
                title="Close"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6">
              <div className="text-center mb-6">
                <div className="text-4xl mb-3">🎫</div>
                <h4 className="text-xl font-bold text-gray-800 dark:text-white mb-2">
                  {generatedCode.discount}% OFF Discount Code
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Use this code on our official website to get {generatedCode.discount}% off your purchase
                </p>
              </div>

              {/* Discount Code Display */}
              <div className="bg-gradient-to-r from-primary/10 to-purple-100 dark:from-primary/20 dark:to-purple-900/30 rounded-lg p-4 mb-6 border-2 border-dashed border-primary/30">
                <div className="text-center">
                  <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">Your Discount Code:</p>
                  <div className="bg-white dark:bg-gray-700 rounded-lg p-3 mb-3 border">
                    <code className="text-lg font-mono font-bold text-primary break-all">
                      {generatedCode.code}
                    </code>
                  </div>
                  <button
                    onClick={() => copyCodeToClipboard(generatedCode.code)}
                    className="w-full bg-primary text-white py-2 px-4 rounded-lg hover:bg-primary/90 transition-colors font-medium flex items-center justify-center gap-2"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    Copy Code
                  </button>
                </div>
              </div>

              {/* Code Details */}
              <div className="space-y-3 mb-6">
                <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-600">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Discount:</span>
                  <span className="font-semibold text-green-600 dark:text-green-400">{generatedCode.discount}% OFF</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-600">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Valid Until:</span>
                  <span className="font-semibold text-gray-800 dark:text-white">
                    {new Date(generatedCode.expiryDate).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-600">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Usage:</span>
                  <span className="font-semibold text-gray-800 dark:text-white">One-time use</span>
                </div>
              </div>

              {/* Instructions */}
              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 mb-6">
                <h5 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">How to use:</h5>
                <ol className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
                  <li>1. Visit our official website: <strong>fitcoach.ai/shop</strong></li>
                  <li>2. Add items to your cart</li>
                  <li>3. Enter this code at checkout</li>
                  <li>4. Enjoy your {generatedCode.discount}% discount!</li>
                </ol>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    window.open('https://fitcoach.ai/shop', '_blank');
                  }}
                  className="flex-1 bg-green-500 text-white py-2 px-4 rounded-lg hover:bg-green-600 transition-colors font-medium flex items-center justify-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                  Shop Now
                </button>
                <button
                  onClick={() => setShowDiscountModal(false)}
                  className="flex-1 bg-gray-500 text-white py-2 px-4 rounded-lg hover:bg-gray-600 transition-colors font-medium"
                >
                  Close
                </button>
              </div>

              {/* Save Code Notice */}
              <div className="mt-4 text-center">
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  💡 Your code is automatically saved and can be viewed in your redemption history
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Shop Item Coupon Modal */}
      {showShopItemModal && purchasedItem && (
        <div 
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowShopItemModal(false);
          }}
        >
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl w-full max-w-md">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white">🎉 Coupon Redeemed!</h3>
              <button
                onClick={() => setShowShopItemModal(false)}
                className="text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full p-1 transition-colors"
                title="Close"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6">
              <div className="text-center mb-6">
                <div className="text-4xl mb-3">{purchasedItem.icon}</div>
                <h4 className="text-xl font-bold text-gray-800 dark:text-white mb-2">
                  {purchasedItem.name}
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {purchasedItem.description}
                </p>
              </div>

              {/* Coupon Code Display */}
              <div className="bg-gradient-to-r from-primary/10 to-purple-100 dark:from-primary/20 dark:to-purple-900/30 rounded-lg p-4 mb-6 border-2 border-dashed border-primary/30">
                <div className="text-center">
                  <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">Your Coupon Code:</p>
                  <div className="bg-white dark:bg-gray-700 rounded-lg p-3 mb-3 border">
                    <code className="text-lg font-mono font-bold text-primary break-all">
                      {purchasedItem.couponCode}
                    </code>
                  </div>
                  <button
                    onClick={() => copyCodeToClipboard(purchasedItem.couponCode)}
                    className="w-full bg-primary text-white py-2 px-4 rounded-lg hover:bg-primary/90 transition-colors font-medium flex items-center justify-center gap-2"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    Copy Coupon Code
                  </button>
                </div>
              </div>

              {/* Coupon Details */}
              <div className="space-y-3 mb-6">
                <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-600">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Points Spent:</span>
                  <span className="font-semibold text-red-600 dark:text-red-400">{purchasedItem.pointsSpent} pts</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-600">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Valid Until:</span>
                  <span className="font-semibold text-gray-800 dark:text-white">
                    {new Date(purchasedItem.expiryDate).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-600">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Usage:</span>
                  <span className="font-semibold text-gray-800 dark:text-white">One-time use</span>
                </div>
              </div>

              {/* Instructions */}
              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 mb-6">
                <h5 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">How to use:</h5>
                <ol className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
                  <li>1. Visit the partner website or store</li>
                  <li>2. Add items to your cart</li>
                  <li>3. Enter this coupon code at checkout</li>
                  <li>4. Enjoy your discount!</li>
                </ol>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    // You can customize this URL based on the item type
                    const partnerUrl = purchasedItem.name.toLowerCase().includes('nike') ? 'https://nike.com' :
                                     purchasedItem.name.toLowerCase().includes('adidas') ? 'https://adidas.com' :
                                     purchasedItem.name.toLowerCase().includes('optimum') ? 'https://optimumnutrition.com' :
                                     'https://google.com/search?q=' + encodeURIComponent(purchasedItem.name);
                    window.open(partnerUrl, '_blank');
                  }}
                  className="flex-1 bg-green-500 text-white py-2 px-4 rounded-lg hover:bg-green-600 transition-colors font-medium flex items-center justify-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                  Use Now
                </button>
                <button
                  onClick={() => setShowShopItemModal(false)}
                  className="flex-1 bg-gray-500 text-white py-2 px-4 rounded-lg hover:bg-gray-600 transition-colors font-medium"
                >
                  Close
                </button>
              </div>

              {/* Save Notice */}
              <div className="mt-4 text-center">
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  💡 Your coupon is automatically saved in your redemption history
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* My Codes Modal */}
      {showMyCodes && (
        <div 
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowMyCodes(false);
          }}
        >
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl w-full max-w-md max-h-[80vh] flex flex-col">
            {/* My Codes Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white">🎫 My Discount Codes</h3>
              <button
                onClick={() => setShowMyCodes(false)}
                className="text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full p-1 transition-colors"
                title="Close"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* My Codes Content */}
            <div className="flex-1 overflow-y-auto p-4">
              {myCodes.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-4xl mb-4">🎫</div>
                  <p className="text-gray-600 dark:text-gray-400">No discount codes yet</p>
                  <p className="text-sm text-gray-500 dark:text-gray-500 mt-2">Redeem points for discount codes to see them here</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {myCodes.map((code, index) => {
                    const isExpired = new Date(code.expiryDate) < new Date();
                    return (
                      <div key={index} className={`p-4 rounded-lg border ${isExpired ? 'bg-gray-50 dark:bg-gray-700 border-gray-300 dark:border-gray-600' : 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-700'}`}>
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-semibold text-gray-800 dark:text-white">{code.discount}% OFF</span>
                              {isExpired && (
                                <span className="text-xs bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300 px-2 py-1 rounded-full">
                                  Expired
                                </span>
                              )}
                              {!isExpired && !code.used && (
                                <span className="text-xs bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 px-2 py-1 rounded-full">
                                  Active
                                </span>
                              )}
                              {code.used && (
                                <span className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300 px-2 py-1 rounded-full">
                                  Used
                                </span>
                              )}
                            </div>
                            <div className="bg-white dark:bg-gray-600 rounded p-2 mb-2 border">
                              <code className="text-sm font-mono text-primary break-all">
                                {code.code}
                              </code>
                            </div>
                            <div className="text-xs text-gray-500 dark:text-gray-400 space-y-1">
                              <p>Generated: {new Date(code.generatedDate).toLocaleDateString()}</p>
                              <p>Expires: {new Date(code.expiryDate).toLocaleDateString()}</p>
                            </div>
                          </div>
                        </div>
                        
                        {!isExpired && !code.used && (
                          <div className="flex gap-2 mt-3">
                            <button
                              onClick={() => copyCodeToClipboard(code.code)}
                              className="flex-1 bg-primary text-white py-1.5 px-3 rounded text-xs hover:bg-primary/90 transition-colors flex items-center justify-center gap-1"
                            >
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                              </svg>
                              Copy
                            </button>
                            <button
                              onClick={() => {
                                window.open('https://fitcoach.ai/shop', '_blank');
                              }}
                              className="flex-1 bg-green-500 text-white py-1.5 px-3 rounded text-xs hover:bg-green-600 transition-colors flex items-center justify-center gap-1"
                            >
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                              </svg>
                              Use Now
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* My Codes Footer */}
            <div className="p-4 border-t border-gray-200 dark:border-gray-700">
              <div className="text-center">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Active Codes: <span className="font-semibold text-green-600 dark:text-green-400">
                    {myCodes.filter(code => !code.used && new Date(code.expiryDate) > new Date()).length}
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <Navigation currentPage="rewards" />
    </div>
  );
};

export default Rewards;