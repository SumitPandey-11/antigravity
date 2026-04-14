/**
 * NutriGuide Core Logic - Perfect Version
 * Advanced Tracking & AI Simulation
 */

document.addEventListener('DOMContentLoaded', () => {
    // Utility: Get standard date string
    const getToday = () => new Date().toISOString().split('T')[0];
    const today = getToday();

    // --- State Management ---
    let state = {
        user: {
            name: 'Nutri User',
            calorieGoal: 2000,
            waterGoal: 2500,
            theme: 'light',
            streak: 0,
            lastLogged: null,
            weight: 70,
            height: 175,
            goal: 'maintain'
        },
        logs: {}, // Format: { 'YYYY-MM-DD': { breakfast: [], lunch: [], dinner: [], water: 0 } }
        foods: [
            { id: 1, name: "Egg (Large)", cals: 70, p: 6, c: 0.6, f: 5 },
            { id: 2, name: "Chicken Breast (100g)", cals: 165, p: 31, c: 0, f: 3.6 },
            { id: 3, name: "Brown Rice (100g)", cals: 111, p: 2.6, c: 23, f: 0.9 },
            { id: 4, name: "Banana (Medium)", cals: 105, p: 1.3, c: 27, f: 0.4 },
            { id: 5, name: "Whole Milk (250ml)", cals: 150, p: 8, c: 12, f: 8 },
            { id: 6, name: "Salmon (100g)", cals: 208, p: 22, c: 0, f: 13 },
            { id: 7, name: "Avocado (Half)", cals: 160, p: 2, c: 8.5, f: 15 },
            { id: 8, name: "Oatmeal (1 cup)", cals: 158, p: 6, c: 27, f: 3 }
        ],
        currentDate: today,
        currentMeal: 'breakfast'
    };

    // Load Data
    const savedUser = localStorage.getItem('ng_user');
    const savedLogs = localStorage.getItem('ng_logs');
    if (savedUser) state.user = { ...state.user, ...JSON.parse(savedUser) };
    if (savedLogs) state.logs = JSON.parse(savedLogs);

    // Ensure today exists
    if (!state.logs[today]) state.logs[today] = { breakfast: [], lunch: [], dinner: [], water: 0 };

    // --- Selectors ---
    const getEl = (id) => document.getElementById(id);
    const screens = document.querySelectorAll('.screen');
    const navItems = document.querySelectorAll('.nav-item');

    init();

    function init() {
        setupNavigation();
        setupEventListeners();
        applyTheme();
        updateUI();
        initChart();
        renderSearch();
        showToast("Systems Online. Happy Tracking!");
    }

    // --- Navigation ---
    function setupNavigation() {
        navItems.forEach(btn => {
            btn.addEventListener('click', () => {
                const target = btn.dataset.screen;
                screens.forEach(s => s.classList.remove('active'));
                const activeScreen = getEl(`screen-${target}`);
                if (activeScreen) activeScreen.classList.add('active');

                navItems.forEach(i => i.classList.remove('active'));
                btn.classList.add('active');

                // Contextual renders
                if (target === 'log') renderLogs();
                if (target === 'insights') updateInsights();
            });
        });

        // Meal Tab Badges
        document.querySelectorAll('.badge[data-meal]').forEach(b => {
            b.addEventListener('click', () => {
                state.currentMeal = b.dataset.meal;
                document.querySelectorAll('.badge[data-meal]').forEach(x => x.classList.remove('active'));
                b.classList.add('active');
                if (getEl('log-meal-name')) getEl('log-meal-name').textContent = state.currentMeal.charAt(0).toUpperCase() + state.currentMeal.slice(1);
                renderLogs();
            });
        });
    }

    // --- Core UI Updates ---
    function updateUI() {
        const todayLog = state.logs[today];
        let consumed = 0;
        ['breakfast', 'lunch', 'dinner'].forEach(m => {
            todayLog[m].forEach(f => consumed += f.cals);
        });

        const goal = state.user.calorieGoal;
        const left = Math.max(0, goal - consumed);

        if (getEl('cal-val')) getEl('cal-val').textContent = consumed;
        if (getEl('cal-goal')) getEl('cal-goal').textContent = goal;
        if (getEl('cal-left')) getEl('cal-left').textContent = left;
        if (getEl('display-name')) getEl('display-name').textContent = state.user.name;
        if (getEl('streak-val')) getEl('streak-val').textContent = state.user.streak;
        if (getEl('water-val')) getEl('water-val').textContent = `${todayLog.water} / ${state.user.waterGoal} ml`;

        // Circle Progress
        const calCircle = getEl('cal-progress');
        if (calCircle) {
            const offset = 502 - (502 * Math.min(1, consumed / goal));
            calCircle.style.strokeDashoffset = offset;
        }

        // Profile display
        if (getEl('prof-name-display')) getEl('prof-name-display').textContent = state.user.name;
        if (getEl('prof-goal-display')) getEl('prof-goal-display').textContent = state.user.goal.toUpperCase();

        save();
    }

    // --- Meal Logger ---
    function renderSearch(query = '') {
        const cont = getEl('search-results');
        if (!cont) return;
        const results = state.foods.filter(f => f.name.toLowerCase().includes(query.toLowerCase()));
        
        cont.innerHTML = results.slice(0, 4).map(f => `
            <div style="display:flex; justify-content:space-between; align-items:center; padding:12px; border-bottom:1px solid rgba(0,0,0,0.05);">
                <div>
                    <strong style="font-size:13px;">${f.name}</strong>
                    <p style="font-size:11px; opacity:0.6;">${f.cals} kcal | P: ${f.p}g</p>
                </div>
                <button class="btn" onclick="window.addFood(${f.id})" style="width:auto; padding:8px 12px; border-radius:10px;">
                    <i class="material-icons-round" style="font-size:18px;">add</i>
                </button>
            </div>
        `).join('');
    }

    window.addFood = (id) => {
        const food = state.foods.find(f => f.id === id);
        state.logs[today][state.currentMeal].push({ ...food, timestamp: new Date().getTime() });
        showToast(`${food.name} Added!`);
        updateUI();
        renderLogs();
    };

    function renderLogs() {
        const cont = getEl('daily-log');
        if (!cont) return;
        const items = state.logs[today][state.currentMeal];

        if (items.length === 0) {
            cont.innerHTML = `<div style="text-align:center; padding:30px; opacity:0.3; font-size:13px;">No entries for ${state.currentMeal}</div>`;
            return;
        }

        cont.innerHTML = items.map((f, i) => `
            <div style="display:flex; justify-content:space-between; align-items:center; padding:10px 0; border-bottom:1px solid rgba(0,0,0,0.02);">
                <div style="font-size:13px;"><strong>${f.name}</strong> <span style="opacity:0.6; margin-left:8px;">${f.cals} kcal</span></div>
                <i class="material-icons-round" onclick="window.removeEntry(${i})" style="color:var(--accent-red); cursor:pointer; font-size:18px; opacity:0.6;">close</i>
            </div>
        `).join('');
    }

    window.removeEntry = (index) => {
        state.logs[today][state.currentMeal].splice(index, 1);
        updateUI();
        renderLogs();
    };

    // --- Insights Logic ---
    function updateInsights() {
        const todayLog = state.logs[today];
        let consumed = 0;
        ['breakfast', 'lunch', 'dinner'].forEach(m => todayLog[m].forEach(f => consumed += f.cals));
        
        // Calculate Score
        let score = 50;
        const goal = state.user.calorieGoal;
        if (consumed > goal * 0.8 && consumed <= goal * 1.1) score += 30;
        if (todayLog.water > 1500) score += 20;
        
        if (getEl('health-score')) getEl('health-score').textContent = score;
        const desc = getEl('health-desc');
        if (desc) {
            if (score >= 80) desc.textContent = "Elite Performance! Your consistency is inspiring.";
            else if (score >= 50) desc.textContent = "On the right track. Hydration is key today!";
            else desc.textContent = "Data needed. Start logging to see your score.";
        }

        // Logic based dynamic cards
        const cardCont = getEl('insight-cards');
        if (cardCont) {
            cardCont.innerHTML = '';
            if (todayLog.water < 1000) addInsightCard(cardCont, "opacity", "Dehydration Warning", "Maintain focus by drinking more water.");
            if (consumed > goal) addInsightCard(cardCont, "trending_up", "Calorie Intake High", "Try a light walk to balance your energy.");
        }
    }

    function addInsightCard(cont, icon, title, msg) {
        cont.innerHTML += `
            <div class="card glass-card fade-in" style="margin:10px 0;">
                <div style="display:flex; gap:15px; align-items:center;">
                    <i class="material-icons-round" style="font-size:32px; color:var(--primary);">${icon}</i>
                    <div><strong style="font-size:14px;">${title}</strong><p style="font-size:12px; opacity:0.7;">${msg}</p></div>
                </div>
            </div>
        `;
    }

    // --- AI Scanner Simulation ---
    function simulateScan() {
        const scanner = getEl('scanner');
        const res = getEl('scan-res');
        if (!scanner || !res) return;

        scanner.style.display = 'flex';
        res.textContent = "";

        setTimeout(() => {
            const food = state.foods[Math.floor(Math.random() * state.foods.length)];
            res.textContent = food.name.toUpperCase();
            setTimeout(() => {
                scanner.style.display = 'none';
                if (confirm(`AI Detected: ${food.name}. Log to ${state.currentMeal}?`)) {
                    window.addFood(food.id);
                }
            }, 1200);
        }, 2200);
    }

    // --- Misc Utils ---
    function showToast(msg) {
        const t = getEl('toast');
        if (!t) return;
        t.textContent = msg;
        t.classList.add('show');
        setTimeout(() => t.classList.remove('show'), 3000);
    }

    function applyTheme() {
        document.body.classList.toggle('dark', state.user.theme === 'dark');
        const icon = document.querySelector('#theme-toggle i');
        if (icon) icon.textContent = state.user.theme === 'dark' ? 'light_mode' : 'dark_mode';
    }

    function save() {
        localStorage.setItem('ng_user', JSON.stringify(state.user));
        localStorage.setItem('ng_logs', JSON.stringify(state.logs));
    }

    function setupEventListeners() {
        if (getEl('add-water')) getEl('add-water').onclick = () => {
            state.logs[today].water += 250;
            updateUI();
            showToast("Stay Hydrated! +250ml");
        };

        if (getEl('food-search')) getEl('food-search').oninput = (e) => renderSearch(e.target.value);

        if (getEl('save-profile')) getEl('save-profile').onclick = () => {
            state.user.weight = parseInt(getEl('weight').value);
            state.user.height = parseInt(getEl('height').value);
            // Re-calc goal roughly
            state.user.calorieGoal = Math.round((10 * state.user.weight) + (6.25 * state.user.height) - 100);
            updateUI();
            showToast("Profile Updated!");
        };

        if (getEl('theme-toggle')) getEl('theme-toggle').onclick = () => {
            state.user.theme = state.user.theme === 'light' ? 'dark' : 'light';
            applyTheme();
            save();
        };

        if (getEl('scan-btn')) getEl('scan-btn').onclick = simulateScan;

        if (getEl('reset-data')) getEl('reset-data').onclick = () => {
            if (confirm("Reset all data? This cannot be undone.")) {
                localStorage.clear();
                location.reload();
            }
        };
    }

    function initChart() {
        const canvas = getEl('weeklyChart');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
                datasets: [{
                    label: 'Intake',
                    data: [1950, 2100, 1850, 2040, 0, 0, 0],
                    borderColor: '#4CAF50',
                    backgroundColor: 'rgba(76, 175, 80, 0.1)',
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: { y: { display: false }, x: { grid: { display: false } } }
            }
        });
    }
});
