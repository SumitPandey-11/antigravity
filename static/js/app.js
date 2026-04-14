/**
 * NutriGuide Rollback Version (Stable)
 */

document.addEventListener('DOMContentLoaded', () => {
    let state = {
        user: JSON.parse(localStorage.getItem('ng_user')) || { name: 'Nutri User', calorieGoal: 2000, water: 0, theme: 'light' },
        logs: { breakfast: [], lunch: [], dinner: [] },
        foods: [
            { id: 1, name: "Egg", cals: 70 },
            { id: 2, name: "Chicken", cals: 165 },
            { id: 3, name: "Rice", cals: 130 }
        ]
    };

    const screens = document.querySelectorAll('.screen');
    const navItems = document.querySelectorAll('.nav-item');

    init();

    function init() {
        setupNavigation();
        updateUI();
        initChart();
        renderSearch();
    }

    function setupNavigation() {
        navItems.forEach(btn => {
            btn.addEventListener('click', () => {
                const target = btn.dataset.screen;
                screens.forEach(s => s.classList.remove('active'));
                document.getElementById(`screen-${target}`).classList.add('active');
                navItems.forEach(i => i.classList.remove('active'));
                btn.classList.add('active');
            });
        });

        document.getElementById('theme-toggle').onclick = () => {
            state.user.theme = state.user.theme === 'light' ? 'dark' : 'light';
            document.body.classList.toggle('dark', state.user.theme === 'dark');
            localStorage.setItem('ng_user', JSON.stringify(state.user));
        };
    }

    function updateUI() {
        document.getElementById('display-name').textContent = state.user.name;
        document.getElementById('water-val').textContent = `${state.user.water || 0} / 2500 ml`;
        
        const consumed = state.logs.breakfast.concat(state.logs.lunch, state.logs.dinner).reduce((acc, curr) => acc + curr.cals, 0);
        document.getElementById('cal-val').textContent = consumed;
        
        const offset = 502 - (502 * Math.min(1, consumed / state.user.calorieGoal));
        document.getElementById('cal-progress').style.strokeDashoffset = offset;
    }

    function renderSearch(query = '') {
        const cont = document.getElementById('search-results');
        const results = state.foods.filter(f => f.name.toLowerCase().includes(query.toLowerCase()));
        cont.innerHTML = results.map(f => `
            <div class="card" style="display:flex; justify-content:space-between; align-items:center;">
                <span>${f.name} (${f.cals} kcal)</span>
                <button class="btn" onclick="addFood(${f.id})" style="width:auto;">Add</button>
            </div>
        `).join('');
    }

    window.addFood = (id) => {
        const food = state.foods.find(f => f.id === id);
        state.logs.breakfast.push(food);
        updateUI();
        renderLogs();
    };

    function renderLogs() {
        const cont = document.getElementById('daily-log');
        const items = state.logs.breakfast;
        cont.innerHTML = items.map(f => `<div class="card">${f.name} - ${f.cals} kcal</div>`).join('');
    }

    document.getElementById('add-water').onclick = () => {
        state.user.water = (state.user.water || 0) + 250;
        updateUI();
    };

    document.getElementById('food-search').oninput = (e) => renderSearch(e.target.value);

    function initChart() {
        const ctx = document.getElementById('weeklyChart').getContext('2d');
        new Chart(ctx, {
            type: 'line',
            data: { labels: ['M','T','W','T','F','S','S'], datasets: [{ label: 'Calories', data: [1800,2100,1900,1500,0,0,0], borderColor: '#4CAF50' }] }
        });
    }
});
