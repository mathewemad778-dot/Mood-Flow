

const moodData = [
    {
        id: "happy",
        label: "Happy",
        emoji: "😄",
        icon: "fas fa-smile-beam",
        message: "That's wonderful! Happiness is contagious. Keep spreading those positive vibes!",
        color: "#f59e0b",
        audio: "nastelbom-happy-mood-463426.mp3"
    },
    {
        id: "sad",
        label: "Sad",
        emoji: "😔",
        icon: "fas fa-sad-tear",
        message: "It's okay to feel sad sometimes. Remember, every storm eventually passes.",
        color: "#60a5fa",
        audio: "the_mountain-sad-sad-music-512361.mp3"
    },
    {
        id: "angry",
        label: "Angry",
        emoji: "😡",
        icon: "fas fa-angry",
        message: "Take a deep breath. Anger is temporary, but peace of mind is priceless.",
        color: "#ef4444",
        audio: "poorartistt-fast-paced-rap-metal-music-no-copyright-415163.mp3"
    },
    {
        id: "tired",
        label: "Tired",
        emoji: "😴",
        icon: "fas fa-bed",
        message: "Your body is telling you to rest. Listen to it. You deserve a break.",
        color: "#8b5cf6",
        audio: "sergequadrado-tired-239098.mp3"
    },
    {
        id: "confused",
        label: "Confused",
        emoji: "🤯",
        icon: "fas fa-question-circle",
        message: "Confusion is often the first step toward understanding. Take your time.",
        color: "#ec4899",
        audio: "musicn-inner-conflict-by-musiconaut-193966.mp3"
    }
];

// App state
let currentMood = null;
let moodHistory = {};
let isAudioEnabled = false;
let isDarkMode = false;
let audioVolume = 0.5;

// DOM elements
const moodOptionsEl = document.getElementById('moodOptions');
const messageDisplayEl = document.getElementById('messageDisplay');
const statsGridEl = document.getElementById('statsGrid');
const resetBtn = document.getElementById('resetBtn');
const audioToggle = document.getElementById('audioToggle');
const themeToggle = document.getElementById('themeToggle');
const audioControl = document.getElementById('audioControl');
const volumeSlider = document.getElementById('volumeSlider');
const volumeText = document.getElementById('volumeText');
const backgroundAudio = document.getElementById('backgroundAudio');

// Initialize from localStorage
function initFromStorage() {
    const savedMood = localStorage.getItem('moodflow_currentMood');
    const savedHistory = localStorage.getItem('moodflow_history');
    const savedAudio = localStorage.getItem('moodflow_audioEnabled');
    const savedDarkMode = localStorage.getItem('moodflow_darkMode');
    const savedVolume = localStorage.getItem('moodflow_volume');

    if (savedMood) {
        currentMood = savedMood;
        document.body.classList.add(savedMood);
    }

    if (savedHistory) {
        moodHistory = JSON.parse(savedHistory);
    } else {
        // Initialize empty history
        moodData.forEach(mood => {
            moodHistory[mood.id] = 0;
        });
    }

    if (savedAudio === 'true') {
        isAudioEnabled = true;
        audioToggle.innerHTML = '<i class="fas fa-volume-mute"></i> Mute Audio';
        audioControl.style.display = 'flex';
    }

    if (savedDarkMode === 'true') {
        isDarkMode = true;
        document.body.classList.add('dark-mode');
        themeToggle.innerHTML = '<i class="fas fa-sun"></i> Light Mode';
    }

    if (savedVolume) {
        audioVolume = parseFloat(savedVolume);
        backgroundAudio.volume = audioVolume;
        volumeSlider.value = audioVolume * 100;
        volumeText.textContent = `Volume: ${Math.round(audioVolume * 100)}%`;
    }

    // Auto dark mode based on time (6 PM to 6 AM)
    const hour = new Date().getHours();
    if (hour >= 18 || hour < 6) {
        if (!savedDarkMode) {
            toggleDarkMode();
        }
    }
}

// Render functions
function renderMoodButtons() {
    moodOptionsEl.innerHTML = moodData.map(mood => `
        <button class="mood-btn" data-mood="${mood.id}" style="color: ${mood.color}; border-color: ${mood.color}20;">
            <i class="${mood.icon}" style="color: ${mood.color};"></i>
            <span>${mood.label} ${mood.emoji}</span>
        </button>
    `).join('');
}

function renderStats() {
    statsGridEl.innerHTML = moodData.map(mood => `
        <div class="stat-card" style="border-left: 4px solid ${mood.color};">
            <div class="stat-count" style="color: ${mood.color};">${moodHistory[mood.id]}</div>
            <div class="stat-label">${mood.label} ${mood.emoji}</div>
        </div>
    `).join('');
}

// Mood selection handler
function selectMood(moodId) {
    const mood = moodData.find(m => m.id === moodId);
    if (!mood) return;

    // Update current mood
    currentMood = moodId;
    
    // Update body classes
    document.body.classList.remove('happy', 'sad', 'angry', 'tired', 'confused');
    document.body.classList.add(moodId);
    
    // Update message
    messageDisplayEl.textContent = mood.message;
    messageDisplayEl.style.borderLeft = `4px solid ${mood.color}`;
    messageDisplayEl.style.animation = 'none';
    setTimeout(() => {
        messageDisplayEl.style.animation = 'fadeIn 0.6s ease';
    }, 10);
    
    // Update history
    moodHistory[moodId]++;
    
    // Update audio if enabled
    if (isAudioEnabled && mood.audio) {
        backgroundAudio.src = mood.audio;
        backgroundAudio.play().catch(e => console.log("Audio play failed:", e));
    }
    
    // Save to localStorage
    localStorage.setItem('moodflow_currentMood', moodId);
    localStorage.setItem('moodflow_history', JSON.stringify(moodHistory));
    
    // Re-render stats
    renderStats();
    
    // Add pulse animation to selected mood button
    document.querySelectorAll('.mood-btn').forEach(btn => {
        btn.classList.remove('pulse');
        if (btn.dataset.mood === moodId) {
            btn.classList.add('pulse');
        }
    });
}

// Toggle audio
function toggleAudio() {
    isAudioEnabled = !isAudioEnabled;
    
    if (isAudioEnabled) {
        audioToggle.innerHTML = '<i class="fas fa-volume-mute"></i> Mute Audio';
        audioControl.style.display = 'flex';
        
        if (currentMood) {
            const mood = moodData.find(m => m.id === currentMood);
            if (mood && mood.audio) {
                backgroundAudio.src = mood.audio;
                backgroundAudio.volume = audioVolume;
                backgroundAudio.play().catch(e => console.log("Audio play failed:", e));
            }
        }
    } else {
        audioToggle.innerHTML = '<i class="fas fa-volume-up"></i> Enable Audio';
        audioControl.style.display = 'none';
        backgroundAudio.pause();
    }
    
    localStorage.setItem('moodflow_audioEnabled', isAudioEnabled);
}

// Toggle dark mode
function toggleDarkMode() {
    isDarkMode = !isDarkMode;
    
    if (isDarkMode) {
        document.body.classList.add('dark-mode');
        themeToggle.innerHTML = '<i class="fas fa-sun"></i> Light Mode';
    } else {
        document.body.classList.remove('dark-mode');
        themeToggle.innerHTML = '<i class="fas fa-moon"></i> Dark Mode';
    }
    
    localStorage.setItem('moodflow_darkMode', isDarkMode);
}

// Reset mood
function resetMood() {
    currentMood = null;
    document.body.classList.remove('happy', 'sad', 'angry', 'tired', 'confused', 'dark-mode');
    messageDisplayEl.textContent = 'Select a mood to see a personalized message';
    messageDisplayEl.style.borderLeft = 'none';
    
    // Remove pulse animation
    document.querySelectorAll('.mood-btn').forEach(btn => {
        btn.classList.remove('pulse');
    });
    
    localStorage.removeItem('moodflow_currentMood');
    
    // Reset dark mode to auto
    const hour = new Date().getHours();
    if (hour >= 18 || hour < 6) {
        if (!isDarkMode) toggleDarkMode();
    } else {
        if (isDarkMode) toggleDarkMode();
    }
}

// Update volume
function updateVolume(value) {
    audioVolume = value / 100;
    backgroundAudio.volume = audioVolume;
    volumeText.textContent = `Volume: ${value}%`;
    localStorage.setItem('moodflow_volume', audioVolume);
}

// Event delegation for mood buttons
moodOptionsEl.addEventListener('click', (e) => {
    const moodBtn = e.target.closest('.mood-btn');
    if (moodBtn) {
        selectMood(moodBtn.dataset.mood);
    }
});

// Event listeners
resetBtn.addEventListener('click', resetMood);
audioToggle.addEventListener('click', toggleAudio);
themeToggle.addEventListener('click', toggleDarkMode);
volumeSlider.addEventListener('input', (e) => {
    updateVolume(e.target.value);
});

// Initialize
initFromStorage();
renderMoodButtons();
renderStats();

// Set initial pulse animation if mood is selected
if (currentMood) {
    const moodBtn = document.querySelector(`.mood-btn[data-mood="${currentMood}"]`);
    if (moodBtn) {
        moodBtn.classList.add('pulse');
    }
    
    // Show message for current mood
    const mood = moodData.find(m => m.id === currentMood);
    if (mood) {
        messageDisplayEl.textContent = mood.message;
        messageDisplayEl.style.borderLeft = `4px solid ${mood.color}`;
    }
}