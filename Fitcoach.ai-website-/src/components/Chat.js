import { useState, useEffect, useRef, useCallback } from 'react';
import Navigation from './Navigation';
import { APP_CONFIG } from './config';

// Inject animations
const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes pulse { 0%, 100% { opacity: 0.6; } 50% { opacity: 1; } }
  .msg-in { animation: slideIn 0.3s ease-out; }
  .typing span { display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: #999; animation: pulse 1.4s infinite; }
  .typing span:nth-child(1) { animation-delay: 0s; }
  .typing span:nth-child(2) { animation-delay: 0.2s; }
  .typing span:nth-child(3) { animation-delay: 0.4s; }
`;
document.head.appendChild(style);

const {
  appName,
  aiName,
  avatars,
  messages: configMessages,
} = APP_CONFIG;



const API_KEY = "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";
const OPENROUTER_MODEL = "google/gemini-2.5-flash";
const SITE_URL = window.location.origin;
const SITE_NAME = "FitCoach AI";

const Chat = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [userGender, setUserGender] = useState('male');
  const [isListening, setIsListening] = useState(false);
  const [attachedFiles, setAttachedFiles] = useState([]);

  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const recognitionRef = useRef(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const scrollToTop = () => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = 0;
    }
  };

  // Only scroll to bottom when loading or when new messages are added (not on initial load)
  useEffect(() => {
    if (loading || messages.length > 1) {
      scrollToBottom();
    }
  }, [messages, loading, scrollToBottom]);

  // Save chat history whenever messages change
  useEffect(() => {
    if (messages.length > 0) {
      try {
        // Save messages to localStorage
        localStorage.setItem('chatHistory', JSON.stringify(messages));
        // Save timestamp of last save
        localStorage.setItem('chatHistoryLastSaved', new Date().toISOString());
      } catch (error) {
        console.error('Error saving chat history:', error);
      }
    }
  }, [messages]);

  // Load user info and chat history
  useEffect(() => {
    const name = localStorage.getItem('userName') || 'there';
    const profile = JSON.parse(localStorage.getItem('userProfile') || '{}');

    setUserGender(profile.gender || 'male');

    // Load saved chat history
    const savedChatHistory = localStorage.getItem('chatHistory');

    if (savedChatHistory) {
      try {
        const parsedHistory = JSON.parse(savedChatHistory);
        if (Array.isArray(parsedHistory) && parsedHistory.length > 0) {
          setMessages(parsedHistory);
          // Scroll to bottom to show latest messages
          setTimeout(() => {
            scrollToBottom();
          }, 100);
          return;
        }
      } catch (error) {
        console.error('Error loading chat history:', error);
        // Clear corrupted chat history
        localStorage.removeItem('chatHistory');
      }
    }

    // If no valid chat history, show welcome message
    if (messages.length === 0) {
      const welcomeMessage = buildWelcomeMessage(profile, name);
      setMessages([welcomeMessage]);
      // Save the welcome message to history
      localStorage.setItem('chatHistory', JSON.stringify([welcomeMessage]));
    }

    // Scroll to top on initial load
    setTimeout(() => {
      scrollToTop();
    }, 100);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Ensure chat starts at top when first message is loaded
  useEffect(() => {
    if (messages.length === 1) {
      setTimeout(() => {
        scrollToTop();
      }, 50);
    }
  }, [messages.length]);

  const showProgressPhotoReminder = useCallback((type) => {
    const reminderMessages = {
      'first-time': `
Hey! 👋 It's been a week since you started your fitness journey with me!

📸 **Time for your first progress photo!**

Progress photos are one of the best ways to track your transformation. Even if you don't see changes in the mirror yet, photos capture details you might miss.

**Tips for great progress photos:**
• Same lighting and location each time
• Wear similar fitted clothing
• Take front, side, and back views
• Same time of day (morning is best)

Ready to capture your starting point? Just upload your photo here and I'll help you track your amazing journey! 💪

*This helps me give you better, personalized advice too!*
      `.trim(),

      'monthly': `
🎉 **Monthly Progress Check-In Time!**

It's been 30 days since your last progress photo - time for an update! 📸

I'm excited to see how far you've come! Progress photos are incredibly motivating and help me provide better coaching tailored to your results.

**Remember to:**
• Use the same pose and location as before
• Take photos in good lighting
• Include front, side, and back views
• Stay consistent with timing

Upload your latest photos and let's celebrate your progress together! Even small changes are worth celebrating! 🌟

*Plus, you'll earn 200 points for uploading your progress photos!* 🏆
      `.trim()
    };

    const reminderMessage = {
      id: Date.now(),
      role: 'assistant',
      content: reminderMessages[type],
      avatar: avatars.ai,
      timestamp: new Date().toISOString(),
      isProgressReminder: true
    };

    setMessages(prev => [...prev, reminderMessage]);

    // Update last reminder timestamp
    localStorage.setItem('lastProgressPhotoReminder', new Date().toISOString());

    // Scroll to bottom to show the new reminder
    setTimeout(() => {
      scrollToBottom();
    }, 100);
  }, [setMessages, scrollToBottom]);

  // Check for monthly progress photo reminder
  useEffect(() => {
    const checkProgressPhotoReminder = () => {
      const lastUpload = localStorage.getItem('lastProgressPhotoUpload');
      const lastReminder = localStorage.getItem('lastProgressPhotoReminder');
      const now = new Date();

      if (!lastUpload) {
        // First time user - remind after 7 days
        const userProfile = localStorage.getItem('userProfile');
        if (userProfile) {
          const profileDate = new Date(JSON.parse(userProfile).createdAt || now);
          const daysSinceProfile = Math.floor((now - profileDate) / (1000 * 60 * 60 * 24));

          if (daysSinceProfile >= 7 && (!lastReminder || new Date(lastReminder) < new Date(now - 24 * 60 * 60 * 1000))) {
            showProgressPhotoReminder('first-time');
          }
        }
      } else {
        // Check if 30 days have passed since last upload
        const lastUploadDate = new Date(lastUpload);
        const daysSinceUpload = Math.floor((now - lastUploadDate) / (1000 * 60 * 60 * 24));

        if (daysSinceUpload >= 30 && (!lastReminder || new Date(lastReminder) < new Date(now - 7 * 24 * 60 * 60 * 1000))) {
          showProgressPhotoReminder('monthly');
        }
      }
    };

    // Check on component mount and then every hour
    checkProgressPhotoReminder();
    const interval = setInterval(checkProgressPhotoReminder, 60 * 60 * 1000);

    return () => clearInterval(interval);
  }, [messages.length, showProgressPhotoReminder]);



  const buildWelcomeMessage = (profile, name) => {
    let text = configMessages.welcome
      .replace('{{name}}', name)
      .replace('{{aiName}}', aiName);

    if (Object.keys(profile).length > 0) {
      const bmi = profile.weight && profile.height
        ? (profile.weight / ((profile.height / 100) ** 2)).toFixed(1)
        : null;

      let stats = '';
      if (profile.age) stats += `• Age: ${profile.age}\n`;
      if (profile.height && profile.weight) {
        stats += `• ${profile.height}cm, ${profile.weight}kg`;
        if (bmi) stats += ` (BMI: ${bmi})`;
        stats += `\n`;
      }
      if (profile.fitnessTrack) stats += `• Goal: ${profile.fitnessTrack}\n`;

      text = text.replace('{{profile}}', configMessages.profileSummary.replace('{{stats}}', stats.trim()));
    } else {
      text = text.replace('{{profile}}', '');
    }

    return {
      id: Date.now(),
      role: 'assistant',
      content: text,
      avatar: avatars.ai,
      timestamp: new Date().toISOString()
    };
  };

  const generateAIResponse = async (history) => {
    setLoading(true);
    setError(null);

    const profile = JSON.parse(localStorage.getItem('userProfile') || '{}');
    const lastMessage = history[history.length - 1];
    const isProgressPhoto = lastMessage?.isProgressPhoto;

    let SYSTEM_PROMPT = `You are ${aiName}, a friendly, expert personal trainer for the app ${appName}.
Your client is ${profile.name || 'User'}.
Their goal is: ${profile.fitnessTrack || 'General fitness'}.
Their stats are: ${profile.height || '?'}cm, ${profile.weight || '?'}kg.

Your job is to:
- Provide encouraging and helpful advice on fitness, diet, and health.
- Keep responses conversational, concise (under 200 words), and use emojis naturally.
- Never say you are just a bot or AI model. You are their personal trainer, Coach.
- Use markdown for formatting if needed.`;

    // Special handling for progress photos
    if (isProgressPhoto) {
      const progressAnalysis = analyzeProgressPhotos();
      SYSTEM_PROMPT += `

IMPORTANT: The user just uploaded progress photos! 

${progressAnalysis.analysisText}

Your response should include:
- Enthusiastic congratulations for taking progress photos
- Mention they earned 200 points for the upload
- ${progressAnalysis.isFirstPhoto ? 'Welcome them to their fitness journey and explain how you\'ll track their progress' : 'Provide specific analysis of their transformation based on the time elapsed'}
- ${progressAnalysis.shouldUpdatePlan ? 'Recommend updated workout and diet plans based on their progress' : 'Encourage them to continue with their current plan'}
- Ask about their current weight and any changes they've noticed
- Offer to create a detailed progress report and new recommendations
- Keep the tone very positive and motivating`;
    }

    try {
      const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${API_KEY}`,
          "HTTP-Referer": SITE_URL,
          "X-Title": SITE_NAME,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: OPENROUTER_MODEL,
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            ...history.map((m) => ({ role: m.role, content: m.content })),
          ],
        }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error?.message || "API error");
      }

      const data = await res.json();
      let reply = data.choices?.[0]?.message?.content || "(No response)";

      // Add points notification and progress analysis for progress photos
      if (isProgressPhoto) {
        const progressData = getProgressAnalysisData();
        reply += "\n\n🏆 **+200 points earned for uploading progress photos!**";

        if (progressData.showComparison) {
          reply += `\n\n📊 **Progress Analysis:**\n${progressData.analysisText}`;
        }

        if (progressData.bmiData) {
          reply += `\n\n📈 **Health Metrics:**\n${progressData.bmiData}`;
        }

        // Add personalized plan recommendations
        const planRecommendations = generatePersonalizedPlans();
        if (planRecommendations && progressData.shouldUpdatePlan) {
          reply += `\n\n💪 **Updated Workout Plan:**\n${planRecommendations.workout}`;
          reply += `\n\n🥗 **Updated Diet Plan:**\n${planRecommendations.diet}`;
          reply += `\n\n🎯 **Next Steps:**\nBased on your progress, I've customized your plan. Would you like me to create a detailed weekly schedule?`;
        }
      }

      const newMessage = {
        id: Date.now(),
        role: "assistant",
        content: reply,
        avatar: avatars.ai,
        timestamp: new Date().toISOString()
      };

      setMessages((msgs) => [...msgs, newMessage]);

      // Save workout and diet plans to localStorage for Dashboard
      savePlansToStorage(reply, newMessage.timestamp);

    } catch (err) {
      setError(`Failed to get response: ${err.message}`);
      setMessages((msgs) => [...msgs, {
        id: Date.now(),
        role: "system",
        content: `**AI Error**\n\n❌ ${err.message}`,
        avatar: avatars.ai,
        timestamp: new Date().toISOString()
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleSend = () => {
    if (!input.trim() && attachedFiles.length === 0) return;

    // Check if user is uploading progress photos
    const hasImages = attachedFiles.some(file => file.isImage);
    const isProgressPhoto = hasImages && (
      input.toLowerCase().includes('progress') ||
      input.toLowerCase().includes('photo') ||
      input.toLowerCase().includes('pic') ||
      input.toLowerCase().includes('transformation') ||
      input.toLowerCase().includes('update') ||
      attachedFiles.length > 0 // Any image upload could be progress
    );

    const userMsg = {
      id: Date.now(),
      role: 'user',
      content: input || "Sent attachments",
      avatar: userGender === 'female' ? avatars.female : avatars.male,
      timestamp: new Date().toISOString(),
      attachments: [...attachedFiles],
      isProgressPhoto: isProgressPhoto
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    const newHistory = newMessages.filter(m => m.role === 'user' || m.role === 'assistant');
    setInput('');
    setAttachedFiles([]);

    // Update progress photo tracking if images were uploaded
    if (isProgressPhoto) {
      localStorage.setItem('lastProgressPhotoUpload', new Date().toISOString());

      // Save progress data with photos
      const imageAttachments = attachedFiles.filter(file => file.isImage);
      if (imageAttachments.length > 0) {
        saveProgressData(imageAttachments[0]); // Save the first image as progress photo
      }

      // Award points for progress photo
      const currentPoints = parseInt(localStorage.getItem('userPoints') || '0');
      const newPoints = currentPoints + 200;
      localStorage.setItem('userPoints', newPoints.toString());
    }

    setTimeout(() => generateAIResponse(newHistory), 500);
  };

  const handleKeyDown = (e) => {
    // Stop speech recognition immediately when user starts typing
    if (isListening) {
      stopListening();
    }

    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Speech Recognition Functions
  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert('Speech recognition is not supported in your browser. Please use Chrome, Edge, or Safari.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsListening(true);
      setError(null);
    };

    recognition.onresult = (event) => {
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript + ' ';
        }
      }

      if (finalTranscript) {
        setInput(prev => prev + finalTranscript);
      }
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      setError(`Speech recognition error: ${event.error}`);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsListening(false);
  };

  // File Attachment Functions
  const handleFileUpload = (event) => {
    const files = Array.from(event.target.files);

    files.forEach(file => {
      if (file.size > 10 * 1024 * 1024) { // 10MB limit
        alert(`File ${file.name} is too large. Maximum size is 10MB.`);
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const newFile = {
          id: Date.now() + Math.random(),
          name: file.name,
          type: file.type,
          size: file.size,
          url: e.target.result,
          isImage: file.type.startsWith('image/')
        };

        setAttachedFiles(prev => [...prev, newFile]);
      };

      reader.readAsDataURL(file);
    });

    // Clear the input
    event.target.value = '';
  };

  const removeAttachment = (fileId) => {
    setAttachedFiles(prev => prev.filter(file => file.id !== fileId));
  };

  // Progress Analysis Functions
  const analyzeProgressPhotos = () => {
    const lastUpload = localStorage.getItem('lastProgressPhotoUpload');

    if (!lastUpload) {
      return {
        isFirstPhoto: true,
        analysisText: "This is the user's first progress photo - their baseline!",
        shouldUpdatePlan: false
      };
    }

    const lastUploadDate = new Date(lastUpload);
    const now = new Date();
    const daysSinceLastPhoto = Math.floor((now - lastUploadDate) / (1000 * 60 * 60 * 24));

    if (daysSinceLastPhoto >= 30) {
      return {
        isFirstPhoto: false,
        analysisText: `It's been ${daysSinceLastPhoto} days since their last progress photo. This is a monthly progress update that requires analysis and potentially updated plans.`,
        shouldUpdatePlan: true,
        daysSinceLastPhoto
      };
    }

    return {
      isFirstPhoto: false,
      analysisText: `Progress photo uploaded after ${daysSinceLastPhoto} days. Provide encouragement and track their consistency.`,
      shouldUpdatePlan: false,
      daysSinceLastPhoto
    };
  };

  const calculateBMI = (weight, height) => {
    if (!weight || !height) return null;
    const heightInMeters = height / 100;
    return (weight / (heightInMeters * heightInMeters)).toFixed(1);
  };

  const getBMICategory = (bmi) => {
    if (bmi < 18.5) return { category: 'Underweight', color: 'text-blue-600' };
    if (bmi < 25) return { category: 'Normal weight', color: 'text-green-600' };
    if (bmi < 30) return { category: 'Overweight', color: 'text-yellow-600' };
    return { category: 'Obese', color: 'text-red-600' };
  };

  const saveProgressData = (photoData) => {
    const progressHistory = JSON.parse(localStorage.getItem('progressHistory') || '[]');
    const profile = JSON.parse(localStorage.getItem('userProfile') || '{}');

    const progressEntry = {
      id: Date.now(),
      date: new Date().toISOString(),
      photo: photoData,
      weight: profile.weight,
      height: profile.height,
      bmi: calculateBMI(profile.weight, profile.height),
      daysSinceStart: Math.floor((new Date() - new Date(profile.createdAt || new Date())) / (1000 * 60 * 60 * 24))
    };

    const updatedHistory = [progressEntry, ...progressHistory];
    localStorage.setItem('progressHistory', JSON.stringify(updatedHistory));

    return progressEntry;
  };

  const getProgressAnalysisData = () => {
    const progressHistory = JSON.parse(localStorage.getItem('progressHistory') || '[]');
    const profile = JSON.parse(localStorage.getItem('userProfile') || '{}');

    if (progressHistory.length < 2) {
      return {
        showComparison: false,
        analysisText: "This is your baseline photo! I'll use this to track your amazing transformation journey.",
        bmiData: profile.weight && profile.height ?
          `Current BMI: ${calculateBMI(profile.weight, profile.height)} (${getBMICategory(calculateBMI(profile.weight, profile.height)).category})` : null
      };
    }

    const latest = progressHistory[0];
    const previous = progressHistory[1];
    const daysBetween = Math.floor((new Date(latest.date) - new Date(previous.date)) / (1000 * 60 * 60 * 24));

    let analysisText = `📸 **${daysBetween} Days Progress Comparison**\n\n`;

    // BMI comparison
    if (latest.bmi && previous.bmi) {
      const bmiChange = (latest.bmi - previous.bmi).toFixed(1);
      const bmiDirection = bmiChange > 0 ? 'increased' : bmiChange < 0 ? 'decreased' : 'remained stable';
      analysisText += `• BMI: ${previous.bmi} → ${latest.bmi} (${bmiDirection} by ${Math.abs(bmiChange)})\n`;
    }

    // Weight comparison (if available)
    if (latest.weight && previous.weight) {
      const weightChange = (latest.weight - previous.weight).toFixed(1);
      const weightDirection = weightChange > 0 ? 'gained' : weightChange < 0 ? 'lost' : 'maintained';
      analysisText += `• Weight: ${weightDirection} ${Math.abs(weightChange)}kg\n`;
    }

    analysisText += `• Days since start: ${latest.daysSinceStart} days\n`;
    analysisText += `• Total progress photos: ${progressHistory.length}\n\n`;

    // Recommendations based on progress
    if (daysBetween >= 30) {
      analysisText += `🎯 **Monthly Progress Milestone Reached!**\n`;
      analysisText += `Based on your ${daysBetween}-day progress, I recommend:\n`;
      analysisText += `• Updated workout plan tailored to your current fitness level\n`;
      analysisText += `• Adjusted nutrition plan based on your results\n`;
      analysisText += `• New goals for the next 30 days\n\n`;
      analysisText += `Would you like me to create your personalized updated plan?`;
    }

    return {
      showComparison: true,
      analysisText,
      bmiData: latest.bmi ?
        `Current BMI: ${latest.bmi} (${getBMICategory(latest.bmi).category})` : null
    };
  };

  const generatePersonalizedPlans = () => {
    const profile = JSON.parse(localStorage.getItem('userProfile') || '{}');
    const progressHistory = JSON.parse(localStorage.getItem('progressHistory') || '[]');

    if (progressHistory.length < 2) return null;

    const latest = progressHistory[0];
    const previous = progressHistory[1];
    const bmiChange = latest.bmi && previous.bmi ? (latest.bmi - previous.bmi) : 0;
    const weightChange = latest.weight && previous.weight ? (latest.weight - previous.weight) : 0;

    let planRecommendations = {
      workout: '',
      diet: '',
      goals: ''
    };

    // Workout plan based on progress
    if (profile.fitnessTrack === 'Fat loss') {
      if (weightChange < -2) {
        planRecommendations.workout = "Great fat loss progress! Continue with HIIT and strength training, but add more muscle-building exercises to maintain lean mass.";
      } else if (weightChange > 0) {
        planRecommendations.workout = "Let's intensify your cardio routine and add more metabolic workouts to boost fat burning.";
      } else {
        planRecommendations.workout = "Steady progress! Let's add variety with circuit training and increase workout intensity.";
      }
    } else if (profile.fitnessTrack === 'Muscle gain') {
      if (weightChange > 1) {
        planRecommendations.workout = "Excellent muscle building progress! Let's focus on progressive overload and compound movements.";
      } else {
        planRecommendations.workout = "Let's increase your training volume and focus on heavy compound lifts for better muscle growth.";
      }
    }

    // Diet plan based on progress
    if (bmiChange < -0.5) {
      planRecommendations.diet = "Your nutrition is working well! Let's maintain your current caloric intake with slight protein increase.";
    } else if (bmiChange > 0.5) {
      planRecommendations.diet = "Let's adjust your caloric intake and focus on nutrient-dense, lower-calorie foods.";
    } else {
      planRecommendations.diet = "Your diet is balanced! Let's optimize meal timing and add more variety to prevent plateaus.";
    }

    return planRecommendations;
  };

  // Export chat history function
  const exportChatHistory = () => {
    try {
      const chatData = {
        exportDate: new Date().toISOString(),
        userName: localStorage.getItem('userName') || 'User',
        totalMessages: messages.length,
        messages: messages.map(msg => ({
          role: msg.role,
          content: msg.content,
          timestamp: msg.timestamp,
          hasAttachments: msg.attachments && msg.attachments.length > 0
        }))
      };

      const dataStr = JSON.stringify(chatData, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);

      const link = document.createElement('a');
      link.href = url;
      link.download = `fitcoach-chat-history-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      alert('Chat history exported successfully!');
    } catch (error) {
      console.error('Error exporting chat history:', error);
      alert('Failed to export chat history. Please try again.');
    }
  };

  // Save workout and diet plans to localStorage for Dashboard
  const savePlansToStorage = (content, timestamp) => {
    const lowerContent = content.toLowerCase();

    // Check if content contains workout plan
    if (lowerContent.includes('workout plan') ||
      lowerContent.includes('exercise routine') ||
      lowerContent.includes('training plan') ||
      lowerContent.includes('updated workout plan') ||
      (lowerContent.includes('workout') && (lowerContent.includes('plan') || lowerContent.includes('routine')))) {

      const workoutPlan = {
        content: content,
        timestamp: timestamp,
        type: 'workout',
        extracted: extractWorkoutDetails(content)
      };

      localStorage.setItem('latestWorkoutPlan', JSON.stringify(workoutPlan));

      // Also save to workout history
      const workoutHistory = JSON.parse(localStorage.getItem('workoutHistory') || '[]');
      workoutHistory.unshift(workoutPlan);
      localStorage.setItem('workoutHistory', JSON.stringify(workoutHistory.slice(0, 10))); // Keep last 10
    }

    // Check if content contains diet plan
    if (lowerContent.includes('diet plan') ||
      lowerContent.includes('nutrition plan') ||
      lowerContent.includes('meal plan') ||
      lowerContent.includes('updated diet plan') ||
      (lowerContent.includes('diet') && (lowerContent.includes('plan') || lowerContent.includes('nutrition')))) {

      const dietPlan = {
        content: content,
        timestamp: timestamp,
        type: 'diet',
        extracted: extractDietDetails(content)
      };

      localStorage.setItem('latestDietPlan', JSON.stringify(dietPlan));

      // Also save to diet history
      const dietHistory = JSON.parse(localStorage.getItem('dietHistory') || '[]');
      dietHistory.unshift(dietPlan);
      localStorage.setItem('dietHistory', JSON.stringify(dietHistory.slice(0, 10))); // Keep last 10
    }
  };

  const extractWorkoutDetails = (content) => {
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
    return workoutLines.slice(0, 8); // Get first 8 workout items
  };

  const extractDietDetails = (content) => {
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
    return dietLines.slice(0, 8); // Get first 8 diet items
  };

  // Clear chat history function
  const clearChatHistory = () => {
    const confirmClear = window.confirm(
      'Are you sure you want to clear all chat history?\n\nThis action cannot be undone and will remove all your conversations with ' + aiName + '.'
    );

    if (confirmClear) {
      // Clear from localStorage
      localStorage.removeItem('chatHistory');

      // Reset to welcome message
      const name = localStorage.getItem('userName') || 'there';
      const profile = JSON.parse(localStorage.getItem('userProfile') || '{}');
      const welcomeMessage = buildWelcomeMessage(profile, name);

      setMessages([welcomeMessage]);

      // Save the new welcome message
      localStorage.setItem('chatHistory', JSON.stringify([welcomeMessage]));

      // Scroll to top
      setTimeout(() => {
        scrollToTop();
      }, 100);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 pb-20 page-no-scrollbar" >
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        <div className="bg-white rounded-xl shadow-sm p-4 mb-4 border">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold text-gray-800 flex items-center gap-2">
              {appName} Chat
              <span className="text-xs bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-2 py-1 rounded-full">
                {aiName}
              </span>
              <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                {messages.length} messages
              </span>
            </h1>
            <div className="flex items-center gap-2">
              <span className={`text-xs px-3 py-1 rounded-full font-medium ${API_KEY && API_KEY.includes('sk-or-v1') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {API_KEY && API_KEY.includes('sk-or-v1') ? configMessages.onlineStatus : configMessages.offlineStatus}
              </span>
              <button
                onClick={exportChatHistory}
                className="text-xs px-2 py-1 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded transition-colors"
                title="Export Chat History"
              >
                �️
              </button>
              <button
                onClick={clearChatHistory}
                className="text-xs px-2 py-1 text-red-600 hover:text-red-800 hover:bg-red-50 rounded transition-colors"
                title="Clear Chat History"
              >
                🗑️
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg overflow-hidden border">
          <div
            ref={messagesContainerRef}
            className="h-96 overflow-y-auto scrollbar-hide no-scrollbar p-4 space-y-4 chat-messages-container"
          >
            {messages.map(msg => (
              <div key={msg.id} className={`flex gap-3 msg-in ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {msg.role !== 'user' && <img src={msg.avatar} alt="" className="w-9 h-9 rounded-full" />}
                <div className={`max-w-xs md:max-w-md px-4 py-3 rounded-2xl shadow-sm ${msg.role === 'user'
                  ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white'
                  : msg.role === 'system'
                    ? 'bg-red-50 text-red-800 border border-red-200'
                    : 'bg-gray-100 text-gray-800'
                  }`}>
                  <div className="text-sm whitespace-pre-wrap" dangerouslySetInnerHTML={{
                    __html: msg.content.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                  }} />

                  {/* Display Attachments */}
                  {msg.attachments && msg.attachments.length > 0 && (
                    <div className="mt-2 space-y-2">
                      {msg.attachments.map(file => (
                        <div key={file.id} className="bg-white/20 rounded-lg p-2">
                          {file.isImage ? (
                            <img
                              src={file.url}
                              alt={file.name}
                              className="max-w-full h-32 object-cover rounded"
                            />
                          ) : (
                            <div className="flex items-center gap-2 text-xs">
                              <span>📎</span>
                              <span className="truncate">{file.name}</span>
                              <span className="text-xs opacity-70">({(file.size / 1024).toFixed(1)}KB)</span>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="text-xs opacity-70 mt-1">
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
                {msg.role === 'user' && <img src={msg.avatar} alt="" className="w-9 h-9 rounded-full" />}
              </div>
            ))}

            {loading && (
              <div className="flex gap-3">
                <img src={avatars.ai} alt="" className="w-9 h-9 rounded-full" />
                <div className="bg-gray-100 px-4 py-3 rounded-2xl typing">
                  <span></span><span></span><span></span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="border-t bg-gray-50 p-4">
            {error && <div className="text-red-500 text-xs pb-2">{error}</div>}



            {/* Attachment Preview */}
            {attachedFiles.length > 0 && (
              <div className="mb-3 flex flex-wrap gap-2">
                {attachedFiles.map(file => (
                  <div key={file.id} className="relative bg-white border rounded-lg p-2 flex items-center gap-2 max-w-xs">
                    {file.isImage ? (
                      <img src={file.url} alt={file.name} className="w-10 h-10 object-cover rounded" />
                    ) : (
                      <div className="w-10 h-10 bg-gray-200 rounded flex items-center justify-center">
                        <span className="text-sm">📎</span>
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium truncate">{file.name}</p>
                      <p className="text-xs text-gray-500">{(file.size / 1024).toFixed(1)}KB</p>
                    </div>
                    <button
                      onClick={() => removeAttachment(file.id)}
                      className="text-red-500 hover:text-red-700 text-sm"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex gap-2 items-end">
              <textarea
                rows="1"
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  // Stop speech recognition when user starts typing
                  if (isListening && e.target.value !== input) {
                    stopListening();
                  }
                }}
                onKeyDown={handleKeyDown}
                onFocus={() => {
                  // Stop speech recognition when user focuses on input field
                  if (isListening) {
                    stopListening();
                  }
                }}
                placeholder="Ask about fitness, diet, form..."
                disabled={loading}
                className="flex-1 resize-none px-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
              />

              {/* File Upload Button */}
              <label className="cursor-pointer p-2.5 border rounded-xl hover:bg-gray-100 transition-colors">
                <input
                  type="file"
                  multiple
                  accept="image/*,.pdf,.doc,.docx,.txt"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                </svg>
              </label>

              {/* Speech to Text Button */}
              <button
                onClick={isListening ? stopListening : startListening}
                disabled={loading}
                className={`p-2.5 border rounded-xl transition-colors ${isListening
                  ? 'bg-red-500 text-white hover:bg-red-600'
                  : 'hover:bg-gray-100 text-gray-600'
                  }`}
                title={isListening ? 'Stop listening' : 'Start voice input'}
              >
                {isListening ? (
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M6 6h12v12H6z" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 14c1.66 0 2.99-1.34 2.99-3L15 5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z" />
                  </svg>
                )}
              </button>

              <button
                onClick={handleSend}
                disabled={loading || (!input.trim() && attachedFiles.length === 0)}
                className="px-5 py-2.5 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl font-medium hover:shadow-md disabled:opacity-50 transition-all"
              >
                {loading ? 'Sending...' : 'Send'}
              </button>
            </div>

            {/* Voice Input Status */}
            {isListening && (
              <div className="mt-2 flex items-center gap-2 text-sm text-red-600">
                <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                Listening... Speak now
              </div>
            )}
          </div>
        </div>
      </div>

      <Navigation currentPage="chat" />
    </div >
  );
};

export default Chat;