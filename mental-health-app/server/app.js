require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const fs = require('fs');
const fetch = require('node-fetch');

// Initialize Express
const app = express();

// Enhanced CORS configuration
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Cookie']
}));

// Handle preflight requests
app.options('*', cors());

app.use(express.json());

// Session configuration
app.use(session({
  secret: process.env.SESSION_SECRET || 'mental-health-app-secret',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false,
    maxAge: 24 * 60 * 60 * 1000,
    httpOnly: true,
    sameSite: 'lax'
  }
}));

// Connect to MongoDB
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/mentalhealth';
mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
  .then(() => console.log('✅ MongoDB connected successfully'))
  .catch(err => {
    console.error('❌ MongoDB connection failed:', err);
    process.exit(1);
  });

// ====== SCHEMAS ======
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  age: { type: Number, required: true },
  fullName: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const journalSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  mood: { type: String, default: 'neutral' },
  tags: { type: [String], default: [] },
  createdAt: { type: Date, default: Date.now }
});

const exerciseSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  exerciseType: { type: String, required: true },
  duration: { type: Number, required: true }, // in minutes
  intensity: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  caloriesBurned: { type: Number },
  notes: { type: String },
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);
const Journal = mongoose.model('Journal', journalSchema);
const Exercise = mongoose.model('Exercise', exerciseSchema);

// ====== AUTHENTICATION MIDDLEWARE ======
const requireAuth = (req, res, next) => {
  if (req.session.userId) {
    console.log('🔐 User authenticated:', req.session.userId);
    next();
  } else {
    console.log('❌ User not authenticated');
    res.status(401).json({ error: 'Not authenticated' });
  }
};

// ====== ROUTES ======

// Health check - Add detailed info
app.get('/', (req, res) => {
  res.json({ 
    message: '🧠 Mental Health App Server running', 
    timestamp: new Date(),
    status: 'active',
    endpoints: {
      auth: ['/auth/register', '/auth/login', '/auth/status', '/auth/logout'],
      exercises: ['/api/exercises/recommendations', '/api/exercises/log', '/api/exercises/history'],
      journal: ['/api/journal'],
      mood: ['/api/mood'],
      chat: ['/api/chat']
    }
  });
});

// Test endpoint for exercises
app.get('/api/test', (req, res) => {
  res.json({ 
    message: 'Exercise API is working!',
    timestamp: new Date()
  });
});

// ====== AUTHENTICATION ENDPOINTS ======

// User Registration
app.post('/auth/register', async (req, res) => {
  try {
    console.log('📝 Registration attempt:', req.body);
    const { username, email, password, age, fullName } = req.body;

    // Validation
    if (!username || !email || !password || !age || !fullName) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long' });
    }

    if (age < 13 || age > 120) {
      return res.status(400).json({ error: 'Age must be between 13 and 120' });
    }

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ email }, { username }]
    });

    if (existingUser) {
      return res.status(400).json({ 
        error: existingUser.email === email ? 'Email already registered' : 'Username already taken'
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user
    const user = new User({
      username,
      email,
      password: hashedPassword,
      age,
      fullName
    });

    await user.save();

    // Set session
    req.session.userId = user._id;
    req.session.userAge = user.age;

    console.log('👤 New user registered:', user.username);

    res.status(201).json({
      message: 'Registration successful',
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        age: user.age,
        fullName: user.fullName
      }
    });

  } catch (error) {
    console.error('❌ Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

// User Login
app.post('/auth/login', async (req, res) => {
  try {
    console.log('🔑 Login attempt:', req.body.username);
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }

    // Find user by username or email
    const user = await User.findOne({
      $or: [{ username }, { email: username }]
    });

    if (!user) {
      console.log('❌ User not found:', username);
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      console.log('❌ Invalid password for user:', username);
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Set session
    req.session.userId = user._id;
    req.session.userAge = user.age;

    console.log('👤 User logged in:', user.username);

    res.json({
      message: 'Login successful',
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        age: user.age,
        fullName: user.fullName
      }
    });

  } catch (error) {
    console.error('❌ Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

// Auth status
app.get('/auth/status', async (req, res) => {
  console.log('🔍 Auth status check - Session:', req.session);
  if (req.session.userId) {
    try {
      const user = await User.findById(req.session.userId).select('-password');
      if (user) {
        res.json({ 
          isAuthenticated: true,
          user: {
            id: user._id,
            username: user.username,
            email: user.email,
            age: user.age,
            fullName: user.fullName
          }
        });
      } else {
        req.session.destroy();
        res.json({ isAuthenticated: false });
      }
    } catch (error) {
      console.error('Auth status error:', error);
      req.session.destroy();
      res.json({ isAuthenticated: false });
    }
  } else {
    res.json({ isAuthenticated: false });
  }
});

// Logout
app.post('/auth/logout', (req, res) => {
  const userName = req.session.userId || 'User';
  req.session.destroy((err) => {
    if (err) {
      console.error('❌ Logout error:', err);
      return res.status(500).json({ error: 'Logout failed' });
    }
    console.log('👋 User logged out:', userName);
    res.json({ message: 'Logged out successfully' });
  });
});

// ====== MOOD ENDPOINTS ======
app.post('/api/mood', requireAuth, (req, res) => {
  const { mood } = req.body;
  if (!mood) {
    return res.status(400).json({ error: 'Mood is required' });
  }
  
  console.log('😊 Mood recorded for user:', req.session.userId, 'Mood:', mood);
  res.json({ 
    message: 'Mood recorded successfully', 
    mood,
    timestamp: new Date()
  });
});

// ====== JOURNAL ENDPOINTS ======

// Get all journal entries
app.get('/api/journal', requireAuth, async (req, res) => {
  try {
    const entries = await Journal.find({ userId: req.session.userId })
      .sort({ createdAt: -1 })
      .limit(50);
    
    console.log('📖 Retrieved journal entries for user:', req.session.userId);
    
    res.json(entries);
  } catch (err) {
    console.error('❌ Journal fetch error:', err);
    res.status(500).json({ error: 'Failed to fetch journal entries' });
  }
});

// Create new journal entry
app.post('/api/journal', requireAuth, async (req, res) => {
  const { title, description, mood, tags } = req.body;
  
  if (!title || !description) {
    return res.status(400).json({ error: 'Title and description are required' });
  }

  try {
    const entry = new Journal({
      userId: req.session.userId,
      title: title.trim(),
      description: description.trim(),
      mood: mood || 'neutral',
      tags: Array.isArray(tags) ? tags : 
            (typeof tags === 'string' ? 
             tags.split(',').map(t => t.trim()).filter(Boolean) : [])
    });
    
    const savedEntry = await entry.save();
    
    console.log('📝 New journal entry created by user:', req.session.userId);
    
    res.status(201).json(savedEntry);
  } catch (err) {
    console.error('❌ Journal save error:', err);
    res.status(500).json({ error: 'Failed to save journal entry' });
  }
});

// ====== EXERCISE ENDPOINTS ======

// Get age-based exercise recommendations
app.get('/api/exercises/recommendations', requireAuth, async (req, res) => {
  try {
    console.log('💡 Fetching exercise recommendations for user:', req.session.userId);
    const user = await User.findById(req.session.userId);
    const age = user.age;

    let recommendations = [];

    if (age < 18) {
      // Teenagers (13-17)
      recommendations = [
        {
          type: 'Outdoor Sports',
          description: 'Basketball, Soccer, Cycling',
          duration: '30-60 minutes',
          frequency: 'Daily',
          benefits: 'Builds coordination, social skills, and cardiovascular health',
          intensity: 'medium',
          steps: [
            'Warm up: 5 minutes of light jogging and dynamic stretches',
            'Skill practice: 15-20 minutes of sport-specific drills',
            'Game play: 20-30 minutes of actual gameplay',
            'Cool down: 5 minutes of walking and static stretching'
          ]
        },
        {
          type: 'Bodyweight Exercises',
          description: 'Push-ups, Squats, Jumping Jacks',
          duration: '20-30 minutes',
          frequency: '3-4 times/week',
          benefits: 'Builds strength and bone density',
          intensity: 'medium',
          steps: [
            'Warm up: 3 minutes of light cardio',
            'Circuit 1: Push-ups, bodyweight squats, planks',
            'Circuit 2: Lunges, jumping jacks, mountain climbers',
            'Circuit 3: Burpees, tricep dips, leg raises',
            'Cool down: 3 minutes of stretching'
          ]
        },
        {
          type: 'Yoga for Teens',
          description: 'Basic yoga poses and breathing',
          duration: '15-25 minutes',
          frequency: 'Daily',
          benefits: 'Improves flexibility and reduces stress',
          intensity: 'low',
          steps: [
            'Centering: 2 minutes of deep breathing',
            'Warm up: Gentle neck and shoulder rolls',
            'Sun salutations: 3-5 rounds',
            'Balance poses: Tree pose, warrior series',
            'Cool down: 5 minutes of relaxation'
          ]
        }
      ];
    } else if (age >= 18 && age <= 35) {
      // Young Adults (18-35)
      recommendations = [
        {
          type: 'High-Intensity Interval Training',
          description: 'Burpees, Mountain Climbers, Jump Squats',
          duration: '20-30 minutes',
          frequency: '3-4 times/week',
          benefits: 'Maximizes calorie burn and improves endurance',
          intensity: 'high',
          steps: [
            'Warm up: 3 minutes of light cardio',
            'Circuit 1: 45s work, 15s rest - Jump squats, push-ups, mountain climbers',
            'Circuit 2: 45s work, 15s rest - Burpees, plank jacks, lunges',
            'Circuit 3: 45s work, 15s rest - High knees, tricep dips, bicycle crunches',
            'Cool down: 3 minutes of stretching'
          ]
        },
        {
          type: 'Strength Training',
          description: 'Weight lifting, Resistance bands',
          duration: '45-60 minutes',
          frequency: '3-4 times/week',
          benefits: 'Builds muscle mass and boosts metabolism',
          intensity: 'medium',
          steps: [
            'Warm up: 5 minutes of dynamic stretching',
            'Compound movements: Squats, deadlifts, bench press',
            'Accessory work: Bicep curls, tricep extensions, shoulder press',
            'Core work: Planks, Russian twists, leg raises',
            'Cool down: 5 minutes of static stretching'
          ]
        },
        {
          type: 'Cardio',
          description: 'Running, Swimming, Cycling',
          duration: '30-45 minutes',
          frequency: '4-5 times/week',
          benefits: 'Improves heart health and stamina',
          intensity: 'medium',
          steps: [
            'Warm up: 5 minutes of light activity',
            'Main set: 20-30 minutes of steady pace cardio',
            'Intervals: Alternate between high and moderate intensity',
            'Cool down: 5 minutes of slow activity and stretching'
          ]
        }
      ];
    } else if (age >= 36 && age <= 55) {
      // Middle Age (36-55)
      recommendations = [
        {
          type: 'Moderate Cardio',
          description: 'Brisk Walking, Swimming, Elliptical',
          duration: '30-45 minutes',
          frequency: '5 times/week',
          benefits: 'Maintains heart health and manages weight',
          intensity: 'medium',
          steps: [
            'Warm up: 5 minutes of slow walking',
            'Main workout: 25-35 minutes of brisk pace',
            'Intervals: 1 minute fast, 2 minutes moderate',
            'Cool down: 5 minutes of slow walking and stretching'
          ]
        },
        {
          type: 'Strength Maintenance',
          description: 'Light weights, Bodyweight exercises',
          duration: '30-40 minutes',
          frequency: '2-3 times/week',
          benefits: 'Preserves muscle mass and bone density',
          intensity: 'medium',
          steps: [
            'Warm up: 5 minutes of dynamic stretching',
            'Upper body: Light dumbbell presses, rows, shoulder presses',
            'Lower body: Bodyweight squats, lunges, glute bridges',
            'Core: Modified planks, bird-dog, dead bugs',
            'Cool down: 5 minutes of stretching'
          ]
        },
        {
          type: 'Flexibility & Balance',
          description: 'Yoga, Pilates, Stretching',
          duration: '20-30 minutes',
          frequency: 'Daily',
          benefits: 'Improves mobility and prevents injuries',
          intensity: 'low',
          steps: [
            'Centering: 2 minutes of deep breathing',
            'Dynamic stretching: 5 minutes of flowing movements',
            'Balance work: Single-leg stands, heel-to-toe walk',
            'Static stretching: 10 minutes of held stretches',
            'Relaxation: 3 minutes of quiet rest'
          ]
        }
      ];
    } else {
      // Seniors (56+)
      recommendations = [
        {
          type: 'Low-Impact Cardio',
          description: 'Walking, Water aerobics, Stationary bike',
          duration: '20-40 minutes',
          frequency: 'Daily',
          benefits: 'Improves circulation and joint health',
          intensity: 'low',
          steps: [
            'Warm up: 5 minutes of very slow walking',
            'Main workout: 15-30 minutes of comfortable pace',
            'Balance intervals: Slow down and focus on stability',
            'Cool down: 5 minutes of slow walking and gentle stretching'
          ]
        },
        {
          type: 'Balance Exercises',
          description: 'Tai Chi, Heel-to-toe walk, Leg raises',
          duration: '15-25 minutes',
          frequency: 'Daily',
          benefits: 'Prevents falls and improves stability',
          intensity: 'low',
          steps: [
            'Warm up: 2 minutes of gentle marching in place',
            'Balance sequence: Heel-to-toe walk, single-leg stands',
            'Strength integration: Chair squats, wall push-ups',
            'Cool down: 3 minutes of seated stretching'
          ]
        },
        {
          type: 'Gentle Strength',
          description: 'Resistance bands, Light dumbbells',
          duration: '20-30 minutes',
          frequency: '2-3 times/week',
          benefits: 'Maintains muscle and supports bone health',
          intensity: 'low',
          steps: [
            'Warm up: 3 minutes of arm circles and leg swings',
            'Upper body: Band pulls, light shoulder presses',
            'Lower body: Seated leg lifts, ankle rotations',
            'Core: Modified crunches, seated twists',
            'Cool down: 4 minutes of gentle stretching'
          ]
        }
      ];
    }

    console.log('✅ Recommendations sent for age:', age);
    res.json({
      ageGroup: getAgeGroup(age),
      recommendations,
      message: `Based on your age (${age}), here are personalized exercise recommendations`
    });

  } catch (error) {
    console.error('❌ Exercise recommendations error:', error);
    res.status(500).json({ error: 'Failed to get exercise recommendations' });
  }
});

// Log exercise
app.post('/api/exercises/log', requireAuth, async (req, res) => {
  try {
    console.log('💪 Exercise log attempt by user:', req.session.userId, 'Data:', req.body);
    const { exerciseType, duration, intensity, notes } = req.body;

    if (!exerciseType || !duration) {
      return res.status(400).json({ error: 'Exercise type and duration are required' });
    }

    // Validate duration
    const durationNum = parseInt(duration);
    if (durationNum <= 0 || durationNum > 300) {
      return res.status(400).json({ error: 'Duration must be between 1 and 300 minutes' });
    }

    // Calculate calories burned (simplified calculation)
    const caloriesBurned = calculateCaloriesBurned(durationNum, intensity);

    const exercise = new Exercise({
      userId: req.session.userId,
      exerciseType: exerciseType.trim(),
      duration: durationNum,
      intensity: intensity || 'medium',
      caloriesBurned,
      notes: notes ? notes.trim() : ''
    });

    const savedExercise = await exercise.save();

    console.log('✅ Exercise logged by user:', req.session.userId, 'Type:', exerciseType);

    res.status(201).json({
      message: 'Exercise logged successfully',
      exercise: savedExercise
    });

  } catch (error) {
    console.error('❌ Exercise log error:', error);
    res.status(500).json({ error: 'Failed to log exercise' });
  }
});

// Get exercise history
app.get('/api/exercises/history', requireAuth, async (req, res) => {
  try {
    console.log('📊 Fetching exercise history for user:', req.session.userId);
    const exercises = await Exercise.find({ userId: req.session.userId })
      .sort({ createdAt: -1 })
      .limit(50);

    // Calculate stats
    const totalExercises = exercises.length;
    const totalDuration = exercises.reduce((sum, ex) => sum + ex.duration, 0);
    const totalCalories = exercises.reduce((sum, ex) => sum + (ex.caloriesBurned || 0), 0);
    const averageDuration = totalExercises > 0 ? Math.round(totalDuration / totalExercises) : 0;

    console.log('✅ Exercise history retrieved for user:', req.session.userId, 'Total exercises:', totalExercises);

    res.json({
      exercises,
      stats: {
        totalExercises,
        totalDuration,
        totalCalories,
        averageDuration
      }
    });

  } catch (error) {
    console.error('❌ Exercise history error:', error);
    res.status(500).json({ error: 'Failed to get exercise history' });
  }
});

// Delete exercise
app.delete('/api/exercises/:id', requireAuth, async (req, res) => {
  try {
    const exerciseId = req.params.id;
    
    const exercise = await Exercise.findOne({ 
      _id: exerciseId, 
      userId: req.session.userId 
    });

    if (!exercise) {
      return res.status(404).json({ error: 'Exercise not found' });
    }

    await Exercise.findByIdAndDelete(exerciseId);

    console.log('🗑️ Exercise deleted by user:', req.session.userId, 'Exercise ID:', exerciseId);

    res.json({ 
      message: 'Exercise deleted successfully',
      deletedExercise: exercise
    });

  } catch (error) {
    console.error('❌ Exercise delete error:', error);
    res.status(500).json({ error: 'Failed to delete exercise' });
  }
});

// Get exercise statistics
app.get('/api/exercises/stats', requireAuth, async (req, res) => {
  try {
    const exercises = await Exercise.find({ userId: req.session.userId });
    
    const totalExercises = exercises.length;
    const totalDuration = exercises.reduce((sum, ex) => sum + ex.duration, 0);
    const totalCalories = exercises.reduce((sum, ex) => sum + (ex.caloriesBurned || 0), 0);
    const averageDuration = totalExercises > 0 ? Math.round(totalDuration / totalExercises) : 0;

    // Calculate intensity distribution
    const intensityCount = exercises.reduce((acc, ex) => {
      acc[ex.intensity] = (acc[ex.intensity] || 0) + 1;
      return acc;
    }, {});

    // Calculate weekly activity
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    const recentExercises = exercises.filter(ex => new Date(ex.createdAt) > oneWeekAgo);
    const weeklyMinutes = recentExercises.reduce((sum, ex) => sum + ex.duration, 0);

    res.json({
      overview: {
        totalExercises,
        totalDuration,
        totalCalories,
        averageDuration,
        weeklyMinutes
      },
      intensityDistribution: intensityCount,
      recentActivity: recentExercises.length
    });

  } catch (error) {
    console.error('❌ Exercise stats error:', error);
    res.status(500).json({ error: 'Failed to get exercise statistics' });
  }
});

// ====== AI CHATBOT ENDPOINT ======
app.post('/api/chat', requireAuth, async (req, res) => {
  console.log('🤖 Chat endpoint called by user:', req.session.userId);
  
  const userMessage = req.body.message;
  console.log('📨 User message:', userMessage);
  
  if (!userMessage || userMessage.trim() === '') {
    return res.status(400).json({ error: 'Message is required' });
  }

  try {
    // USING OPENROUTER API WITH CHATGPT TURBO
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer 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', // Your OpenRouter API key
        'HTTP-Referer': 'http://localhost:3000', // Required by OpenRouter
        'X-Title': 'Mental Health App' // Required by OpenRouter
      },
      body: JSON.stringify({
        model: 'openai/gpt-3.5-turbo', // Using ChatGPT Turbo
        messages: [
          { 
            role: 'system', 
            content: `You are a compassionate mental health assistant. Provide empathetic, supportive, and helpful responses.
            Guidelines:
            - Be understanding and non-judgmental
            - Offer practical coping strategies
            - Validate their feelings
            - Keep responses under 200 words
            - Be conversational and warm
            - Suggest professional help if needed
            - Focus on mental wellbeing`
          },
          { role: 'user', content: userMessage }
        ],
        max_tokens: 500,
        temperature: 0.7,
        stream: false
      })
    });

    console.log('📥 OpenRouter API response status:', response.status);

    if (response.ok) {
      const data = await response.json();
      console.log('✅ AI response received successfully from OpenRouter');
      
      if (data.choices && data.choices[0] && data.choices[0].message) {
        const botReply = data.choices[0].message.content;
        console.log('💬 AI Reply length:', botReply.length);
        return res.json({ reply: botReply });
      }
    }

    // If API fails, use fallback
    throw new Error('AI service temporarily unavailable');

  } catch (error) {
    console.log('⚠️ Using smart fallback response:', error.message);
    
    // SMART FALLBACK - Comprehensive mental health responses
    const fallbackReply = getSmartFallbackResponse(userMessage);
    res.json({ reply: fallbackReply });
  }
});

// ====== HELPER FUNCTIONS ======

function getAgeGroup(age) {
  if (age < 18) return 'Teen (13-17)';
  if (age <= 35) return 'Young Adult (18-35)';
  if (age <= 55) return 'Middle Age (36-55)';
  return 'Senior (56+)';
}

function calculateCaloriesBurned(duration, intensity) {
  const baseCaloriesPerMinute = 5; // Base MET value
  let intensityMultiplier = 1;
  
  if (intensity === 'low') intensityMultiplier = 0.7;
  if (intensity === 'medium') intensityMultiplier = 1;
  if (intensity === 'high') intensityMultiplier = 1.5;
  
  return Math.round(duration * baseCaloriesPerMinute * intensityMultiplier);
}

// SMART FALLBACK RESPONSE FUNCTION
function getSmartFallbackResponse(message) {
  const lowerMessage = message.toLowerCase().trim();
  
  const responseMap = {
    'anxiety': "I understand anxiety can feel overwhelming. Try taking slow, deep breaths - inhale for 4 counts, hold for 4, exhale for 6. Remember, this feeling will pass. Would you like to talk more about what's triggering your anxiety?",
    'depress': "I'm really sorry you're feeling this way. Depression can make everything feel heavy. Even small steps like getting outside for 5 minutes or talking to someone you trust can help. You're not alone in this.",
    'stress': "Stress can really take a toll. Try breaking things down into smaller, manageable steps. Even 2 minutes of deep breathing or a short walk can help reset your nervous system. What's feeling most overwhelming right now?",
    'sad': "I hear that you're feeling sad. It's okay to feel this way - your emotions are valid. Sometimes letting ourselves feel sad without judgment can be healing. Is there something comforting you can do for yourself today?",
    'happy': "That's wonderful to hear! Celebrating positive moments is so important. What's bringing you joy right now? Savoring these good feelings can help build resilience for tougher times.",
    'angry': "Anger is a natural emotion that tells us something needs attention. Try expressing it constructively - writing it down, physical activity, or talking it out. What's beneath the anger?",
    'lonely': "Feeling lonely can be really tough. Remember that many people care about you. Even small connections like a quick message to a friend or joining an online community can help. You matter.",
    'sleep': "Sleep struggles are common with mental health. Try creating a relaxing bedtime routine - no screens an hour before bed, reading, or gentle stretching. Consistency really helps.",
    'panic': "During panic, remember the 5-4-3-2-1 grounding technique: name 5 things you see, 4 you can touch, 3 you hear, 2 you smell, 1 you taste. This can help bring you back to the present.",
    'exercise': "Great thinking! Exercise releases endorphins that naturally boost mood. Even 10 minutes of walking can help. What type of movement feels good to you right now?",
    'help': "I'm here to help you through this. You're showing strength by reaching out. Would it help to talk about what you're experiencing, or would you prefer some coping strategies?",
    'thank': "You're very welcome. I'm glad I could help. Remember I'm here whenever you need to talk - no concern is too small.",
    'suicide': "Please know your life is precious. If you're having thoughts of suicide, contact emergency services immediately or reach the Suicide Prevention Lifeline at 988. You deserve support and things can get better."
  };

  // Check for keyword matches
  for (const [keyword, response] of Object.entries(responseMap)) {
    if (lowerMessage.includes(keyword)) {
      return response;
    }
  }

  // Default empathetic responses
  const defaultResponses = [
    "Thank you for sharing that with me. I'm here to listen without judgment. Could you tell me more about what you're experiencing?",
    "I appreciate you opening up about this. Your feelings are important and valid. What would be most helpful for you right now?",
    "I'm listening carefully to what you're sharing. Sometimes just being heard can bring relief. How can I best support you with this?",
    "That sounds challenging. I'm here with you in this. Would you like to explore this feeling together?",
    "Thank you for trusting me with this. Whatever you're feeling is okay. What's coming up for you right now?"
  ];

  return defaultResponses[Math.floor(Math.random() * defaultResponses.length)];
}

// ====== ERROR HANDLING ======
app.use((err, req, res, next) => {
  console.error('💥 Server error:', err);
  res.status(500).json({ 
    error: 'Internal server error', 
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ 
    error: 'Route not found',
    availableEndpoints: [
      'POST /auth/register',
      'POST /auth/login',
      'GET /auth/status',
      'POST /auth/logout',
      'POST /api/mood',
      'POST /api/chat',
      'GET /api/journal',
      'POST /api/journal',
      'GET /api/exercises/recommendations',
      'POST /api/exercises/log',
      'GET /api/exercises/history',
      'DELETE /api/exercises/:id',
      'GET /api/exercises/stats'
    ]
  });
});

// ====== START SERVER ======
const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`🌐 Also accessible on http://127.0.0.1:${PORT}`);
  console.log(`📚 MongoDB: ${MONGODB_URI}`);
  console.log(`🔐 Session secret: ${process.env.SESSION_SECRET ? 'Set' : 'Using default'}`);
  console.log(`🤖 AI Chat: Enabled with OpenRouter ChatGPT Turbo`);
  console.log(`💪 Exercise System: Full MongoDB integration enabled`);
  console.log(`📊 Available endpoints:`);
  console.log(`   - GET  /api/exercises/recommendations (Age-based recommendations)`);
  console.log(`   - POST /api/exercises/log (Save exercises to MongoDB)`);
  console.log(`   - GET  /api/exercises/history (Get user's exercise history)`);
  console.log(`   - DELETE /api/exercises/:id (Delete specific exercise)`);
  console.log(`   - GET  /api/exercises/stats (Get detailed statistics)`);
  console.log(`\n🔧 TROUBLESHOOTING:`);
  console.log(`   - Make sure MongoDB is running: mongod or brew services start mongodb-community`);
  console.log(`   - Test backend: curl http://localhost:${PORT}/`);
  console.log(`   - Check React app is on http://localhost:3000`);
});