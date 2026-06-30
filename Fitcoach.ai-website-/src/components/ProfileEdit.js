import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProfileEdit = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    gender: '',
    weight: '',
    height: '',
    medicalConditions: '',
    foodAllergies: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    // Load existing profile data
    const storedProfile = localStorage.getItem('userProfile');
    if (storedProfile) {
      const profileData = JSON.parse(storedProfile);
      setFormData(profileData);
    } else if (user) {
      // If no profile but user exists, use Google data
      setFormData(prev => ({
        ...prev,
        name: user.name || ''
      }));
    }
  }, [user]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSave = () => {
    setIsLoading(true);

    // Save to localStorage
    localStorage.setItem('userProfile', JSON.stringify(formData));
    localStorage.setItem('userName', formData.name);

    setSuccessMessage('Profile updated successfully!');
    setIsLoading(false);

    // Clear success message after 3 seconds
    setTimeout(() => {
      setSuccessMessage('');
      navigate('/settings');
    }, 2000);
  };

  const FormField = ({ label, field, type = 'text', options = null, placeholder = '' }) => (
    <div className="mb-6">
      <label className="block text-sm font-medium text-background-dark dark:text-white mb-2">
        {label}
      </label>
      {type === 'select' ? (
        <div className="space-y-2">
          {options.map((option, index) => (
            <button
              key={index}
              onClick={() => handleInputChange(field, option)}
              className={`w-full p-3 text-left rounded-lg border transition-all duration-200 ${formData[field] === option
                ? 'border-primary bg-primary/10 text-primary dark:text-primary'
                : 'border-background-dark/20 dark:border-white/20 bg-background-light dark:bg-background-dark text-background-dark dark:text-white hover:border-primary/50'
                }`}
            >
              {option}
            </button>
          ))}
        </div>
      ) : type === 'textarea' ? (
        <textarea
          className="w-full h-24 px-4 py-3 rounded-lg border border-background-dark/20 dark:border-white/20 bg-background-light dark:bg-background-dark text-background-dark dark:text-white placeholder-background-dark/50 dark:placeholder-white/50 focus:ring-2 focus:ring-primary focus:border-primary resize-none"
          placeholder={placeholder}
          value={formData[field]}
          onChange={(e) => handleInputChange(field, e.target.value)}
        />
      ) : (
        <input
          type={type}
          className="w-full h-12 px-4 rounded-lg border border-background-dark/20 dark:border-white/20 bg-background-light dark:bg-background-dark text-background-dark dark:text-white placeholder-background-dark/50 dark:placeholder-white/50 focus:ring-2 focus:ring-primary focus:border-primary"
          placeholder={placeholder}
          value={formData[field]}
          onChange={(e) => handleInputChange(field, e.target.value)}
        />
      )}
    </div>
  );

  return (
    <div className="flex flex-col h-screen bg-background-light dark:bg-background-dark custom-scrollbar">
      <header className="flex items-center justify-between p-4 border-b border-background-dark/10 dark:border-white/10">
        <button
          onClick={() => navigate('/settings')}
          className="text-background-dark dark:text-white p-2"
        >
          <svg fill="currentColor" height="24" viewBox="0 0 256 256" width="24">
            <path d="M224,128a8,8,0,0,1-8,8H59.31l58.35,58.34a8,8,0,0,1-11.32,11.32l-72-72a8,8,0,0,1,0-11.32l72-72a8,8,0,0,1,11.32,11.32L59.31,120H216A8,8,0,0,1,224,128Z"></path>
          </svg>
        </button>
        <h1 className="text-lg font-bold text-background-dark dark:text-white">Edit Profile</h1>
        <div className="w-8"></div>
      </header>

      {successMessage && (
        <div className="mx-4 mt-4 p-3 bg-green-100 dark:bg-green-900 border border-green-300 dark:border-green-700 rounded-lg">
          <p className="text-green-800 dark:text-green-200 text-sm font-medium">{successMessage}</p>
        </div>
      )}

      <main className="flex-1 overflow-y-auto p-4">
        <div className="max-w-md mx-auto space-y-6">

          {/* Profile Picture Section */}
          {user && (
            <div className="text-center">
              <div className="relative inline-block">
                <div className="w-24 h-24 rounded-full bg-primary/20 flex items-center justify-center overflow-hidden mx-auto border-4 border-white dark:border-gray-700 shadow-lg">
                  {user.picture ? (
                    <img 
                      src={user.picture} 
                      alt={user.name || 'Profile'} 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-primary/30 to-primary/60 flex items-center justify-center">
                      <span className="text-2xl font-bold text-white">
                        {(user.name || formData.name || 'U').charAt(0).toUpperCase()}
                      </span>
                    </div>
                  )}
                </div>
                
                {/* Google Badge */}
                <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-white dark:bg-gray-800 rounded-full flex items-center justify-center shadow-lg border-2 border-gray-200 dark:border-gray-600">
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                </div>
              </div>
              
              <div className="mt-4">
                <h3 className="text-lg font-semibold text-background-dark dark:text-white">
                  {user.name || formData.name || 'User'}
                </h3>
                <p className="text-sm text-background-dark/60 dark:text-white/60">
                  {user.email}
                </p>
                <p className="text-xs text-background-dark/50 dark:text-white/50 mt-1">
                  Signed in with Google
                </p>
              </div>
            </div>
          )}

          {/* Health Information Section */}
          {(formData.medicalConditions && formData.medicalConditions.toLowerCase() !== 'none') ||
            (formData.foodAllergies && formData.foodAllergies.toLowerCase() !== 'none') ? (
            <div className="bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 rounded-xl p-4 border border-orange-200 dark:border-orange-700">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-xl">⚕️</span>
                <h2 className="text-lg font-semibold text-background-dark dark:text-white">Health Information</h2>
              </div>

              <div className="space-y-3">
                {formData.medicalConditions && formData.medicalConditions.toLowerCase() !== 'none' && (
                  <div className="p-3 bg-white/50 dark:bg-black/20 rounded-lg">
                    <div className="flex items-start gap-2 mb-1">
                      <span className="text-sm">🏥</span>
                      <span className="text-sm font-medium text-background-dark/80 dark:text-white/80">Medical Conditions</span>
                    </div>
                    <p className="text-sm text-background-dark/70 dark:text-white/70 ml-5">{formData.medicalConditions}</p>
                  </div>
                )}

                {formData.foodAllergies && formData.foodAllergies.toLowerCase() !== 'none' && (
                  <div className="p-3 bg-white/50 dark:bg-black/20 rounded-lg">
                    <div className="flex items-start gap-2 mb-1">
                      <span className="text-sm">🚫</span>
                      <span className="text-sm font-medium text-background-dark/80 dark:text-white/80">Food Allergies & Restrictions</span>
                    </div>
                    <p className="text-sm text-background-dark/70 dark:text-white/70 ml-5">{formData.foodAllergies}</p>
                  </div>
                )}
              </div>

              <div className="mt-3 p-2 bg-orange-100/50 dark:bg-orange-900/20 rounded-lg">
                <p className="text-xs text-background-dark/60 dark:text-white/60 text-center">
                  ⚠️ This information helps ensure safe and appropriate recommendations
                </p>
              </div>
            </div>
          ) : null}

          <FormField
            label="Name"
            field="name"
            placeholder="Enter your name"
          />

          <FormField
            label="Age"
            field="age"
            type="number"
            placeholder="Enter your age"
          />

          <FormField
            label="Gender"
            field="gender"
            type="select"
            options={['Male', 'Female', 'Other', 'Prefer not to say']}
          />

          <FormField
            label="Weight (kg)"
            field="weight"
            type="number"
            placeholder="Enter your weight"
          />

          <FormField
            label="Height (cm)"
            field="height"
            type="number"
            placeholder="Enter your height"
          />

          <FormField
            label="Medical Conditions"
            field="medicalConditions"
            type="textarea"
            placeholder="Enter any medical conditions or type 'None'"
          />

          <FormField
            label="Food Allergies & Restrictions"
            field="foodAllergies"
            type="textarea"
            placeholder="Enter any food allergies or restrictions, or type 'None'"
          />
        </div>
      </main>

      <footer className="p-4 border-t border-background-dark/10 dark:border-white/10">
        <div className="max-w-md mx-auto flex gap-4">
          <button
            onClick={() => navigate('/settings')}
            className="flex-1 py-3 px-4 rounded-lg border border-background-dark/20 dark:border-white/20 text-background-dark dark:text-white font-medium hover:bg-background-dark/5 dark:hover:bg-white/5 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={isLoading || !formData.name.trim()}
            className="flex-1 py-3 px-4 rounded-lg bg-primary text-white font-medium hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </footer>
    </div>
  );
};

export default ProfileEdit;