/**
 * NutriGuide Core logic
 * Senior Full-Stack Implementation
 */

document.addEventListener('DOMContentLoaded', () => {
    // --- Initial State ---
    let state = {
        user: JSON.parse(localStorage.getItem('ng_user')) || {
            name: 'Nutri User',
            age: 25,
            gender: 'M',
            weight: 70,
            height: 175,
            activity: 1.55,
            goal: 'maintain',
            theme: 'light',
            streak: 0,
            lastLogged: null
        },
        logs: JSON.parse(localStorage.getItem('ng_logs')) || {
            '2026-04-14': { breakfast: [], lunch: [], dinner: [], water: 0 }
        },
        foods: [],
        currentDate: '2026-04-14',
        currentMeal: 'breakfast'
    };

    // Predefined Food Dataset
    const FOOD_DATASET = [
        { id: 1, name: "Egg (Large)", cals: 70, p: 6, c: 0.6, f: 5 },
        { id: 2, name: "Chicken Breast (100g)", cals: 165, p: 31, c: 0, f: 3.6 },
        { id: 3, name: "Rice (Cooked, 100g)", cals: 130, p: 2.7, c: 28, f: 0.3 },
        { id: 4, name: "Whole Milk (250ml)", cals: 150, p: 8, c: 12, f: 8 },
        { id: 5, name: "Oatmeal (1 cup)", cals: 154, p: 6, c: 27, f: 3 },
        { id: 6, name: "Banana", cals: 105, p: 1.3, c: 27, f: 0.4 },
        { id: 7, name: "Avocado", cals: 240, p: 3, c: 12, f: 22 },
        { id: 8, name: "Salmon (100g)", cals: 208, p: 20, c: 0, f: 13 }
    ];

    // --- Selectors ---
    const screens = document.querySelectorAll('.screen');
    const navItems = document.querySelectorAll('.nav-item');
    const calProgress = document.getElementById('cal-progress');
    const toast = document.getElementById('toast');

    // --- Initialization ---
    init();

    function init() {
        state.foods = FOOD_DATASET;
        applyTheme();
        updateStreak();
        calculateHealthyGoals();
        setupNavigation();
        setupEventListeners();
        renderSearch();
        updateUI();
        initChart();
        
        showToast("Welcome back, Nutri Explorer!");
    }

    // --- Theme & Navigation ---
    function applyTheme() {
        document.body.classList.toggle('dark', state.user.theme === 'dark');
        const icon = document.querySelector('#theme-toggle i');
        if (icon) icon.textContent = state.user.theme === 'dark' ? 'light_mode' : 'dark_mode';
    }

    function setupNavigation() {
        navItems.forEach(btn => {
            btn.addEventListener('click', () => {
                const target = btn.dataset.screen;
                if (!target) return;

                screens.forEach(s => s.style.display = 'none');
                document.getElementById(`screen-${target}`).style.display = 'block';

                navItems.forEach(i => i.classList.remove('active'));
                btn.classList.add('active');
            });
        });

        // Meal badge tabs
        document.querySelectorAll('.badge[data-meal]').forEach(b => {
            b.addEventListener('click', () => {
                state.currentMeal = b.dataset.meal;
                document.querySelectorAll('.badge[data-meal]').forEach(x => x.classList.remove('active'));
                b.classList.add('active');
                renderLogs();
            });
        });
    }

    // --- Health Calculations ---
    function calculateHealthyGoals() {
        // Harris-Benedict Equation
        const { weight, height, age, gender, activity, goal } = state.user;
        let bmr = 0;
        if (gender === 'M') {
            bmr = 88.362 + (13.397 * weight) + (4.799 * height) - (5.677 * age);
        } else {
            bmr = 447.593 + (9.247 * weight) + (3.098 * height) - (4.330 * age);
        }

        let tdee = bmr * activity;
        
        // Goal Adjustment
        if (goal === 'lose') tdee -= 500;
        else if (goal === 'gain') tdee += 500;

        state.user.calorieGoal = Math.round(tdee);
        
        // BMI
        const mHeight = height / 100;
        state.user.bmi = (weight / (mHeight * mHeight)).toFixed(1);
    }

    // --- Core UI Updates ---
    function updateUI() {
        const todayLog = state.logs[state.currentDate] || { breakfast: [], lunch: [], dinner: [], water: 0 };
        
        // Calorie Math
        const consumed = calculateTotalCals(todayLog);
        const goal = state.user.calorieGoal;
        const left = Math.max(0, goal - consumed);

        document.getElementById('cal-val').textContent = consumed;
        document.getElementById('cal-goal').textContent = goal;
        document.getElementById('cal-left').textContent = left;
        document.getElementById('display-name').textContent = state.user.name;

        // Progress Circle
        const offset = 502 - (502 * Math.min(1, consumed / goal));
        calProgress.style.strokeDashoffset = offset;

        // Water
        document.getElementById('water-val').textContent = `${todayLog.water} / 2500 ml`;
        
        // Streak
        document.getElementById('streak-val').textContent = state.user.streak;

        // Insights Score
        updateInsights(consumed, todayLog.water);
        
        // Profile Sync
        document.getElementById('prof-name').textContent = state.user.name;
        document.getElementById('prof-status').textContent = state.user.goal.toUpperCase();

        renderLogs();
        save();
    }

    function calculateTotalCals(log) {
        let total = 0;
        ['breakfast', 'lunch', 'dinner'].forEach(m => {
            log[m].forEach(item => total += item.cals);
        });
        return total;
    }

    function updateInsights(consumed, water) {
        let score = 50;
        const goal = state.user.calorieGoal;
        
        // Logic-based scoring
        if (consumed > goal * 0.8 && consumed < goal * 1.1) score += 20;
        if (water >= 2000) score += 20;
        if (state.user.streak > 3) score += 10;

        document.getElementById('health-score').textContent = score;
        
        const desc = document.getElementById('health-desc');
        const tip = document.getElementById('ai-tip');

        if (score > 80) {
            desc.textContent = "Your stats are elite! You're dominating your goals.";
            tip.textContent = "Optimal consistency detected. Try maintaining this for 7 days to reach 'Master' rank.";
        } else {
            desc.textContent = "You're on the right path. Focus on hydration and protein.";
            tip.textContent = water < 1500 ? "Hydration Alert: You need more water to maintain metabolism." : "Pro Tip: High protein in lunch can reduce evening cravings.";
        }

        // Render dynamic badge/insight cards
        const container = document.getElementById('insight-cards');
        container.innerHTML = '';
        
        if (state.user.bmi > 25) {
            addInsightCard(container, "monitor_weight", "BMI Note", `Current BMI is ${state.user.bmi} (Overweight). Focus on cardio.`, "orange");
        }
        if (water < 1000) {
            addInsightCard(container, "opacity", "Dehydration", "Critical water intake needed.", "blue");
        }
    }

    function addInsightCard(cont, icon, title, msg, color) {
        cont.innerHTML += `
            <div class="card glass-card fade-in" style="border-left: 5px solid var(--accent-${color});">
                <div style="display: flex; gap: 15px; align-items: center;">
                    <i class="material-icons-round" style="color: var(--accent-${color}); font-size: 32px;">${icon}</i>
                    <div>
                        <strong style="display:block;">${title}</strong>
                        <p style="font-size: 12px; opacity: 0.8;">${msg}</p>
                    </div>
                </div>
            </div>
        `;
    }

    // --- Search & Log ---
    function renderSearch(query = '') {
        const results = state.foods.filter(f => f.name.toLowerCase().includes(query.toLowerCase()));
        const cont = document.getElementById('search-results');
        cont.innerHTML = results.map(f => `
            <div class="card glass-card" style="display: flex; justify-content: space-between; align-items: center; margin: 10px 0;">
                <div>
                    <strong>${f.name}</strong>
                    <p style="font-size: 11px; opacity: 0.6;">${f.cals} kcal | P: ${f.p}g | C: ${f.c}g</p>
                </div>
                <button class="btn haptic" onclick="window.addFood(${f.id})" style="width: auto; padding: 10px;"><i class="material-icons-round">add</i></button>
            </div>
        `).join('');
    }

    window.addFood = (id) => {
        const food = state.foods.find(f => f.id === id);
        const log = state.logs[state.currentDate];
        log[state.currentMeal].push({...food});
        showToast(`Added ${food.name} to ${state.currentMeal}`);
        updateUI();
    };

    function renderLogs() {
        const log = state.logs[state.currentDate];
        const cont = document.getElementById('daily-log');
        const items = log[state.currentMeal];

        if (items.length === 0) {
            cont.innerHTML = `<div style="text-align:center; padding: 30px; opacity: 0.4;">No items logged for ${state.currentMeal}</div>`;
            return;
        }

        cont.innerHTML = items.map((f, i) => `
            <div class="card" style="display: flex; justify-content: space-between; align-items: center; padding: 10px 15px;">
                <div><strong>${f.name}</strong> - ${f.cals} kcal</div>
                <i class="material-icons-round haptic" onclick="removeLog(${i})" style="color: var(--accent-red); cursor: pointer;">delete_outline</i>
            </div>
        `).join('');
    }

    window.removeLog = (index) => {
        state.logs[state.currentDate][state.currentMeal].splice(index, 1);
        updateUI();
    };

    // --- AI Simulation ---
    function simulateScan() {
        const scanner = document.getElementById('scanner');
        const res = document.getElementById('scan-res');
        scanner.style.display = 'flex';
        res.textContent = '';
        
        setTimeout(() => {
            const food = state.foods[Math.floor(Math.random() * state.foods.length)];
            res.textContent = food.name.toUpperCase();
            setTimeout(() => {
                scanner.style.display = 'none';
                if (confirm(`Detected ${food.name}. Log to ${state.currentMeal}?`)) {
                    window.addFood(food.id);
                }
            }, 1000);
        }, 2000);
    }

    // --- Event Listeners ---
    function setupEventListeners() {
        document.getElementById('add-water').onclick = () => {
            state.logs[state.currentDate].water += 250;
            updateUI();
            showToast("Stay hydrated! +250ml added.");
        };

        document.getElementById('food-search').oninput = (e) => renderSearch(e.target.value);

        document.getElementById('save-profile').onclick = () => {
            state.user.age = parseInt(document.getElementById('age').value);
            state.user.weight = parseFloat(document.getElementById('weight').value);
            state.user.height = parseFloat(document.getElementById('height').value);
            state.user.activity = parseFloat(document.getElementById('activity').value);
            state.user.goal = document.getElementById('goal').value;
            state.user.gender = document.getElementById('gender').value;

            calculateHealthyGoals();
            showToast("Profile Synced Successfully!");
            updateUI();
        };

        document.getElementById('theme-toggle').onclick = () => {
            state.user.theme = state.user.theme === 'light' ? 'dark' : 'light';
            applyTheme();
            save();
        };

        document.getElementById('scan-btn').onclick = simulateScan;

        document.getElementById('export-btn').onclick = () => {
            const consumed = calculateTotalCals(state.logs[state.currentDate]);
            const report = `NutriGuide Health Report\nDate: ${state.currentDate}\nGoal: ${state.user.goal}\nConsumed: ${consumed} kcal\nWater: ${state.logs[state.currentDate].water}ml\nBMI: ${state.user.bmi}\nStatus: Active`;
            
            const blob = new Blob([report], { type: 'text/plain' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `NutriReport_${state.currentDate}.txt`;
            a.click();
            showToast("Exporting health summary...");
        };

        document.getElementById('reset-data').onclick = () => {
            if (confirm("REST ALL DATA? This cannot be undone.")) {
                localStorage.clear();
                location.reload();
            }
        };
    }

    // --- Utils ---
    function updateStreak() {
        const today = state.currentDate;
        const last = state.user.lastLogged;
        // Logic: if logged today, maintain. If yesterday was logged, iterate.
        // Simple mock implementation for demo
        if (last === today) return;
        state.user.streak += 1;
        state.user.lastLogged = today;
    }

    function showToast(msg) {
        toast.textContent = msg;
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 3000);
    }

    function save() {
        localStorage.setItem('ng_user', JSON.stringify(state.user));
        localStorage.setItem('ng_logs', JSON.stringify(state.logs));
    }

    function initChart() {
        const ctx = document.getElementById('weeklyChart').getContext('2d');
        new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
                datasets: [{
                    label: 'Kcal',
                    data: [1950, 2100, 1850, calculateTotalCals(state.logs[state.currentDate]), 0, 0, 0],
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
