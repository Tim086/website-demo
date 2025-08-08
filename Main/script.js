// Global Variables
let currentUser = null;
let loginTime = null;
let pageViews = 0;
let sessionTimer = null;
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let completedTasks = 0;

// Calculator Variables
let calcExpression = '';

// Initialize Application
document.addEventListener('DOMContentLoaded', function() {
    // Check for existing session
    const savedUser = localStorage.getItem('currentUser');
    const savedLoginTime = localStorage.getItem('loginTime');
    
    if (savedUser && savedLoginTime) {
        currentUser = savedUser;
        loginTime = new Date(savedLoginTime);
        showDashboard();
        startSessionTimer();
    }

    // Load tasks
    loadTasks();
    updateTaskCounter();
    
    // Setup event listeners
    setupEventListeners();
});

// Event Listeners Setup
function setupEventListeners() {
    // Login form
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    
    // Keyboard shortcuts
    document.addEventListener('keydown', handleKeyboardShortcuts);
    
    // Initialize weather widget after delay
    setTimeout(() => {
        if (document.getElementById('weatherResult')) {
            getWeather();
        }
    }, 1000);
}

// Authentication Functions
function handleLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const errorDiv = document.getElementById('loginError');
    
    // Simple authentication (in real app, this would be server-side)
    const validUsers = {
        'admin': 'password123',
        'user': 'password123',
        'demo': 'password123'
    };
    
    if (validUsers[username] && validUsers[username] === password) {
        currentUser = username;
        loginTime = new Date();
        
        // Save session
        localStorage.setItem('currentUser', currentUser);
        localStorage.setItem('loginTime', loginTime.toISOString());
        
        showDashboard();
        startSessionTimer();
        errorDiv.textContent = '';
    } else {
        errorDiv.textContent = 'Invalid username or password. Try: admin/password123';
    }
}

function logout() {
    localStorage.removeItem('currentUser');
    localStorage.removeItem('loginTime');
    currentUser = null;
    loginTime = null;
    
    if (sessionTimer) {
        clearInterval(sessionTimer);
    }
    
    showPage('login');
    document.querySelectorAll('.nav-links').forEach(nav => nav.style.display = 'none');
    document.getElementById('userInfo').style.display = 'none';
}

function showDashboard() {
    document.getElementById('loginPage').classList.remove('active');
    document.getElementById('homePage').classList.add('active');
    document.querySelectorAll('.nav-links').forEach(nav => nav.style.display = 'flex');
    
    const userInfo = document.getElementById('userInfo');
    userInfo.textContent = `Welcome, ${currentUser}!`;
    userInfo.style.display = 'block';
    
    updateDashboardStats();
}

// Page Navigation
function showPage(pageName) {
    document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));
    
    if (pageName === 'login') {
        document.getElementById('loginPage').classList.add('active');
    } else if (pageName === 'home') {
        document.getElementById('homePage').classList.add('active');
    } else if (pageName === 'dashboard') {
        document.getElementById('homePage').classList.add('active');
    } else if (pageName === 'tools') {
        document.getElementById('toolsPage').classList.add('active');
    }
    
    pageViews++;
    updateDashboardStats();
}

// Dashboard Stats Functions
function updateDashboardStats() {
    const pageViewsElement = document.getElementById('pageViews');
    const loginTimeElement = document.getElementById('loginTime');
    
    if (pageViewsElement) {
        pageViewsElement.textContent = pageViews;
    }
    
    if (loginTime && loginTimeElement) {
        loginTimeElement.textContent = loginTime.toLocaleTimeString();
    }
}

function startSessionTimer() {
    sessionTimer = setInterval(function() {
        if (loginTime) {
            const now = new Date();
            const duration = Math.floor((now - loginTime) / 1000);
            const sessionElement = document.getElementById('sessionDuration');
            if (sessionElement) {
                sessionElement.textContent = `${duration}s`;
            }
        }
    }, 1000);
}

// Calculator Functions
function appendToCalc(value) {
    calcExpression += value;
    document.getElementById('calcDisplay').value = calcExpression;
}

function clearCalc() {
    calcExpression = '';
    document.getElementById('calcDisplay').value = '';
}

function deleteLast() {
    calcExpression = calcExpression.slice(0, -1);
    document.getElementById('calcDisplay').value = calcExpression;
}

function calculate() {
    try {
        // Replace × with * for evaluation
        const expression = calcExpression.replace(/×/g, '*');
        const result = eval(expression);
        
        if (isFinite(result)) {
            document.getElementById('calcDisplay').value = result;
            calcExpression = result.toString();
        } else {
            throw new Error('Invalid calculation');
        }
    } catch (error) {
        document.getElementById('calcDisplay').value = 'Error';
        calcExpression = '';
    }
}

// Weather Widget Functions
function getWeather() {
    const cityInput = document.getElementById('cityInput');
    const city = cityInput ? cityInput.value || 'London' : 'London';
    const weatherResult = document.getElementById('weatherResult');
    
    if (!weatherResult) return;
    
    // Simulate weather data (in real app, would call weather API)
    const weatherData = {
        'london': { temp: 22, desc: 'Partly cloudy', humidity: 65, wind: 10 },
        'new york': { temp: 18, desc: 'Sunny', humidity: 45, wind: 15 },
        'tokyo': { temp: 25, desc: 'Light rain', humidity: 80, wind: 8 },
        'paris': { temp: 20, desc: 'Overcast', humidity: 70, wind: 12 },
        'sydney': { temp: 28, desc: 'Clear sky', humidity: 55, wind: 20 }
    };
    
    const cityKey = city.toLowerCase();
    const data = weatherData[cityKey] || {
        temp: Math.floor(Math.random() * 30) + 5,
        desc: ['Sunny', 'Cloudy', 'Partly cloudy', 'Light rain'][Math.floor(Math.random() * 4)],
        humidity: Math.floor(Math.random() * 40) + 40,
        wind: Math.floor(Math.random() * 20) + 5
    };
    
    // Update weather display
    const cityNameElement = document.getElementById('cityName');
    const temperatureElement = document.getElementById('temperature');
    const descriptionElement = document.getElementById('description');
    const humidityElement = document.getElementById('humidity');
    const windSpeedElement = document.getElementById('windSpeed');
    
    if (cityNameElement) cityNameElement.textContent = city.charAt(0).toUpperCase() + city.slice(1);
    if (temperatureElement) temperatureElement.textContent = `${data.temp}°`;
    if (descriptionElement) descriptionElement.textContent = data.desc;
    if (humidityElement) humidityElement.textContent = `Humidity: ${data.humidity}%`;
    if (windSpeedElement) windSpeedElement.textContent = `Wind: ${data.wind} km/h`;
    
    weatherResult.style.display = 'block';
}

// Task Manager Functions
function addTask() {
    const taskInput = document.getElementById('taskInput');
    const taskText = taskInput.value.trim();
    
    if (taskText) {
        const task = {
            id: Date.now(),
            text: taskText,
            completed: false,
            createdAt: new Date().toLocaleString()
        };
        
        tasks.push(task);
        saveTasks();
        renderTasks();
        taskInput.value = '';
        updateTaskCounter();
    }
}

function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
        updateTaskCounter();
    }
}

function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
    renderTasks();
    updateTaskCounter();
}

function renderTasks() {
    const taskList = document.getElementById('taskList');
    if (!taskList) return;
    
    taskList.innerHTML = '';
    
    tasks.forEach(task => {
        const taskItem = document.createElement('li');
        taskItem.className = `task-item ${task.completed ? 'completed' : ''}`;
        taskItem.innerHTML = `
            <span>${escapeHtml(task.text)}</span>
            <div class="task-actions">
                <button class="task-btn complete-btn" onclick="toggleTask(${task.id})">
                    ${task.completed ? 'Undo' : 'Complete'}
                </button>
                <button class="task-btn delete-btn" onclick="deleteTask(${task.id})">Delete</button>
            </div>
        `;
        taskList.appendChild(taskItem);
    });
}

function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

function loadTasks() {
    renderTasks();
}

function updateTaskCounter() {
    completedTasks = tasks.filter(t => t.completed).length;
    const counter = document.getElementById('taskCounter');
    if (counter) {
        counter.textContent = completedTasks;
    }
}

// Utility Functions
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function handleKeyboardShortcuts(e) {
    // Enter key shortcuts
    if (e.key === 'Enter') {
        const activeElement = document.activeElement;
        
        if (activeElement && activeElement.id === 'taskInput') {
            addTask();
        } else if (activeElement && activeElement.id === 'cityInput') {
            getWeather();
        }
    }
    
    // Calculator keyboard shortcuts
    if (document.activeElement && document.activeElement.id === 'calcDisplay') {
        e.preventDefault();
        
        if (e.key >= '0' && e.key <= '9') {
            appendToCalc(e.key);
        } else if (e.key === '+' || e.key === '-' || e.key === '*' || e.key === '/') {
            appendToCalc(e.key);
        } else if (e.key === '.') {
            appendToCalc('.');
        } else if (e.key === 'Enter' || e.key === '=') {
            calculate();
        } else if (e.key === 'Escape') {
            clearCalc();
        } else if (e.key === 'Backspace') {
            deleteLast();
        }
    }
}

// Advanced Calculator Functions
function calculateAdvanced(operation) {
    try {
        const currentValue = parseFloat(calcExpression) || 0;
        let result;
        
        switch (operation) {
            case 'sqrt':
                result = Math.sqrt(currentValue);
                break;
            case 'square':
                result = currentValue * currentValue;
                break;
            case 'sin':
                result = Math.sin(currentValue * Math.PI / 180);
                break;
            case 'cos':
                result = Math.cos(currentValue * Math.PI / 180);
                break;
            case 'tan':
                result = Math.tan(currentValue * Math.PI / 180);
                break;
            case 'log':
                result = Math.log10(currentValue);
                break;
            case 'ln':
                result = Math.log(currentValue);
                break;
            default:
                return;
        }
        
        if (isFinite(result)) {
            document.getElementById('calcDisplay').value = result;
            calcExpression = result.toString();
        } else {
            throw new Error('Invalid calculation');
        }
    } catch (error) {
        document.getElementById('calcDisplay').value = 'Error';
        calcExpression = '';
    }
}

// Weather API Simulation with More Cities
function getWeatherData(city) {
    const weatherDatabase = {
        'london': { temp: 22, desc: 'Partly cloudy', humidity: 65, wind: 10, icon: '⛅' },
        'new york': { temp: 18, desc: 'Sunny', humidity: 45, wind: 15, icon: '☀️' },
        'tokyo': { temp: 25, desc: 'Light rain', humidity: 80, wind: 8, icon: '🌧️' },
        'paris': { temp: 20, desc: 'Overcast', humidity: 70, wind: 12, icon: '☁️' },
        'sydney': { temp: 28, desc: 'Clear sky', humidity: 55, wind: 20, icon: '☀️' },
        'berlin': { temp: 16, desc: 'Foggy', humidity: 85, wind: 7, icon: '🌫️' },
        'moscow': { temp: -5, desc: 'Snow', humidity: 90, wind: 25, icon: '❄️' },
        'mumbai': { temp: 32, desc: 'Hot', humidity: 75, wind: 12, icon: '🌡️' },
        'cairo': { temp: 35, desc: 'Sunny', humidity: 30, wind: 8, icon: '☀️' },
        'vancouver': { temp: 12, desc: 'Rainy', humidity: 88, wind: 18, icon: '🌧️' }
    };
    
    const cityKey = city.toLowerCase();
    return weatherDatabase[cityKey] || {
        temp: Math.floor(Math.random() * 30) + 5,
        desc: ['Sunny', 'Cloudy', 'Partly cloudy', 'Light rain', 'Overcast'][Math.floor(Math.random() * 5)],
        humidity: Math.floor(Math.random() * 40) + 40,
        wind: Math.floor(Math.random() * 20) + 5,
        icon: ['☀️', '☁️', '⛅', '🌧️', '🌫️'][Math.floor(Math.random() * 5)]
    };
}

// Enhanced Task Management
function addTaskWithCategory(category = 'general') {
    const taskInput = document.getElementById('taskInput');
    const taskText = taskInput.value.trim();
    
    if (taskText) {
        const task = {
            id: Date.now(),
            text: taskText,
            completed: false,
            category: category,
            priority: 'medium',
            createdAt: new Date().toLocaleString(),
            dueDate: null
        };
        
        tasks.push(task);
        saveTasks();
        renderTasks();
        taskInput.value = '';
        updateTaskCounter();
        showTaskNotification('Task added successfully!');
    }
}

function showTaskNotification(message) {
    // Create notification element
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 120px;
        right: 20px;
        background: #28a745;
        color: white;
        padding: 10px 20px;
        border-radius: 5px;
        z-index: 1001;
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    // Remove notification after 3 seconds
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Local Storage Management
function exportData() {
    const data = {
        tasks: tasks,
        user: currentUser,
        loginTime: loginTime,
        pageViews: pageViews
    };
    
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = 'portfolio_data.json';
    link.click();
    
    URL.revokeObjectURL(url);
}

function importData(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            try {
                const data = JSON.parse(e.target.result);
                if (data.tasks) {
                    tasks = data.tasks;
                    saveTasks();
                    renderTasks();
                    updateTaskCounter();
                    showTaskNotification('Data imported successfully!');
                }
            } catch (error) {
                alert('Error importing data. Please check file format.');
            }
        };
        reader.readAsText(file);
    }
}

// Performance Monitoring
function getPerformanceStats() {
    return {
        pageViews: pageViews,
        tasksCompleted: completedTasks,
        totalTasks: tasks.length,
        sessionDuration: loginTime ? Math.floor((new Date() - loginTime) / 1000) : 0,
        userAgent: navigator.userAgent,
        screenResolution: `${screen.width}x${screen.height}`,
        timestamp: new Date().toISOString()
    };
}

// Theme Management
function toggleTheme() {
    const body = document.body;
    const currentTheme = body.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    body.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
}

function loadTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.body.setAttribute('data-theme', savedTheme);
}

// Initialize theme on load
document.addEventListener('DOMContentLoaded', function() {
    loadTheme();
});

// Error Handling
window.addEventListener('error', function(e) {
    console.error('JavaScript Error:', e.error);
    // In production, you might want to send this to an error tracking service
});

// Accessibility Features
function addAccessibilityFeatures() {
    // Add skip navigation link
    const skipLink = document.createElement('a');
    skipLink.href = '#main-content';
    skipLink.textContent = 'Skip to main content';
    skipLink.className = 'skip-link';
    skipLink.style.cssText = `
        position: absolute;
        top: -40px;
        left: 6px;
        background: #000;
        color: #fff;
        padding: 8px;
        text-decoration: none;
        z-index: 1000;
    `;
    
    skipLink.addEventListener('focus', function() {
        this.style.top = '6px';
    });
    
    skipLink.addEventListener('blur', function() {
        this.style.top = '-40px';
    });
    
    document.body.insertBefore(skipLink, document.body.firstChild);
}

// Initialize accessibility features
document.addEventListener('DOMContentLoaded', addAccessibilityFeatures);

// Service Worker Registration (for offline functionality)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', function() {
        navigator.serviceWorker.register('/sw.js')
            .then(function(registration) {
                console.log('SW registered: ', registration);
            })
            .catch(function(registrationError) {
                console.log('SW registration failed: ', registrationError);
            });
    });
}