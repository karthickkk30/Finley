// Finley Finance - Core Application Engine with Creative Upgrades

// Global State
let state = {
    transactions: [],
    budgets: {},
    chatHistory: [],
    xp: 0,
    level: 1,
    activePersona: "zen", // zen, drill, wealth
    unlockedBadges: []
};

// Available Categories
const INCOME_CATEGORIES = ["Salary", "Investments", "Side Hustle", "Gifts", "Other Income"];
const EXPENSE_CATEGORIES = [
    "Food & Dining", 
    "Rent & Housing", 
    "Utilities", 
    "Entertainment", 
    "Transportation", 
    "Shopping", 
    "Healthcare", 
    "Education", 
    "Other Expenses"
];

// Active Chart Instances
let dashboardChartInstance = null;
let reportChartInstance = null;
let projectionChartInstance = null;

// Initial Mock Data (Converted to Rupees with realistic Indian price points)
const mockData = {
    transactions: [
        { id: "mock-1", type: "income", amount: 85000.00, category: "Salary", date: getOffsetDate(-10), description: "Monthly Corporate Salary" },
        { id: "mock-2", type: "income", amount: 15000.00, category: "Side Hustle", date: getOffsetDate(-6), description: "Freelance UI Consulting" },
        { id: "mock-3", type: "expense", amount: 22000.00, category: "Rent & Housing", date: getOffsetDate(-9), description: "apartment Rent" },
        { id: "mock-4", type: "expense", amount: 4500.00, category: "Food & Dining", date: getOffsetDate(-8), description: "Weekly Groceries Delivery" },
        { id: "mock-5", type: "expense", amount: 3500.00, category: "Utilities", date: getOffsetDate(-8), description: "Fiber Internet, Power & Water" },
        { id: "mock-6", type: "expense", amount: 2500.00, category: "Entertainment", date: getOffsetDate(-5), description: "Concert Ticket" },
        { id: "mock-7", type: "expense", amount: 1500.00, category: "Transportation", date: getOffsetDate(-4), description: "Petrol Station Refill" },
        { id: "mock-8", type: "expense", amount: 8000.00, category: "Shopping", date: getOffsetDate(-3), description: "Ergonomic Office Chair" },
        { id: "mock-9", type: "expense", amount: 1800.00, category: "Food & Dining", date: getOffsetDate(-2), description: "Dinner with Friends" },
        { id: "mock-10", type: "expense", amount: 649.00, category: "Entertainment", date: getOffsetDate(-1), description: "Netflix Premium Plan" },
        { id: "mock-11", type: "expense", amount: 119.00, category: "Entertainment", date: getOffsetDate(-7), description: "Spotify Premium Plan" }
    ],
    budgets: {
        "Food & Dining": 15000.00,
        "Rent & Housing": 25000.00,
        "Utilities": 5000.00,
        "Entertainment": 4000.00,
        "Shopping": 10000.00
    },
    chatHistory: [
        { sender: "agent", text: "Hello! I am Finley, your personal financial advisor. I have analyzed your transaction history and budgets. Type <strong>analyze</strong> or ask me a financial question to get started!" }
    ],
    xp: 250,
    level: 1,
    activePersona: "zen",
    unlockedBadges: ["badge-first-log"]
};

// Date helper for Mock Data
function getOffsetDate(daysOffset) {
    const d = new Date();
    d.setDate(d.getDate() + daysOffset);
    return d.toISOString().split('T')[0];
}

// ----------------------------------------------------
// Core Initialization
// ----------------------------------------------------
document.addEventListener("DOMContentLoaded", () => {
    loadData();
    initializeRouter();
    initializeTransactionModal();
    initializeFilters();
    initializeBudgetForm();
    initializeChat();
    initializePersonaSelector();
    initializeReportGenerator();
    initializeBackupRestore();
    initializeSubscriptionModal();
    
    // Initial Render
    lucide.createIcons();
    updateUI();
});

// Load state from LocalStorage or Fallback to Mock Data
function loadData() {
    const savedState = localStorage.getItem("finley_finance_state");
    if (savedState) {
        try {
            state = JSON.parse(savedState);
            // Verify structural parameters
            if (!state.transactions) state.transactions = [];
            if (!state.budgets) state.budgets = {};
            if (!state.chatHistory || state.chatHistory.length === 0) {
                state.chatHistory = [...mockData.chatHistory];
            }
            if (state.xp === undefined) state.xp = 0;
            if (state.level === undefined) state.level = 1;
            if (state.activePersona === undefined) state.activePersona = "zen";
            if (!state.unlockedBadges) state.unlockedBadges = [];
        } catch (e) {
            console.error("Error parsing saved financial data. Loading default data...", e);
            state = JSON.parse(JSON.stringify(mockData));
        }
    } else {
        state = JSON.parse(JSON.stringify(mockData));
        saveData();
    }
}

// Sync state to LocalStorage
function saveData() {
    localStorage.setItem("finley_finance_state", JSON.stringify(state));
}

// ----------------------------------------------------
// UI Navigation / Router
// ----------------------------------------------------
function initializeRouter() {
    const navItems = document.querySelectorAll(".sidebar-nav .nav-item");
    navItems.forEach(item => {
        item.addEventListener("click", (e) => {
            e.preventDefault();
            const tabName = item.getAttribute("data-tab");
            switchTab(tabName);
        });
    });

    document.querySelector(".brand-logo").addEventListener("click", () => {
        switchTab("dashboard");
    });
}

function switchTab(tabName) {
    const navItems = document.querySelectorAll(".sidebar-nav .nav-item");
    navItems.forEach(item => {
        if (item.getAttribute("data-tab") === tabName) {
            item.classList.add("active");
        } else {
            item.classList.remove("active");
        }
    });

    const views = document.querySelectorAll(".tab-view");
    views.forEach(view => {
        if (view.id === `view-${tabName}`) {
            view.classList.add("active");
        } else {
            view.classList.remove("active");
        }
    });

    const title = document.getElementById("page-title");
    const subtitle = document.getElementById("page-subtitle");
    
    switch(tabName) {
        case "dashboard":
            title.textContent = "Financial Dashboard";
            subtitle.textContent = "Welcome back! Here is your financial snapshot.";
            updateDashboard();
            break;
        case "transactions":
            title.textContent = "Transaction Log";
            subtitle.textContent = "Review, search, and manage your income and expenses.";
            updateTransactionsList();
            break;
        case "budgets":
            title.textContent = "Monthly Budgets";
            subtitle.textContent = "Set limits on categories to curb overspending.";
            updateBudgetsView();
            break;
        case "chat":
            title.textContent = "Finley Financial Agent";
            subtitle.textContent = "Get direct saving suggestions and spending analysis.";
            updateChatView();
            break;
        case "reports":
            title.textContent = "Monthly Financial Statements";
            subtitle.textContent = "Generate detailed printable monthly summaries and audits.";
            updateReportsView();
            break;
    }
    
    lucide.createIcons();
}

// Global hook for tab switching
window.switchTab = switchTab;

// ----------------------------------------------------
// Global UI Updates
// ----------------------------------------------------
function updateUI() {
    updateGamificationUI();
    recalculateBadges();
    updateDashboard();
}

// ----------------------------------------------------
// Tab View: DASHBOARD & Visual Extensions
// ----------------------------------------------------
function updateDashboard() {
    let monthlyIncome = 0;
    let monthlyExpense = 0;
    
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();

    state.transactions.forEach(t => {
        const tDate = new Date(t.date);
        const isCurrentMonth = tDate.getFullYear() === currentYear && tDate.getMonth() === currentMonth;

        if (isCurrentMonth) {
            if (t.type === "income") monthlyIncome += t.amount;
            else monthlyExpense += t.amount;
        }
    });

    // Net Balance (All Time)
    let allTimeIncome = state.transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
    let allTimeExpense = state.transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
    let netBalance = allTimeIncome - allTimeExpense;

    let savingsRate = 0;
    if (monthlyIncome > 0) {
        savingsRate = Math.max(0, Math.round(((monthlyIncome - monthlyExpense) / monthlyIncome) * 100));
    }

    document.getElementById("stat-net-balance").textContent = formatCurrency(netBalance);
    document.getElementById("stat-total-income").textContent = formatCurrency(monthlyIncome);
    document.getElementById("stat-total-expenses").textContent = formatCurrency(monthlyExpense);
    document.getElementById("stat-savings-rate").textContent = `${savingsRate}%`;

    // Apply color logic to balance card
    const balanceCard = document.querySelector(".balance-card");
    if (netBalance < 0) {
        balanceCard.style.borderColor = "var(--color-rose)";
    } else {
        balanceCard.style.borderColor = "var(--border-glass)";
    }

    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    document.getElementById("stat-income-sub").textContent = `Inflow in ${monthNames[currentMonth]}`;
    document.getElementById("stat-expense-sub").textContent = `Outflow in ${monthNames[currentMonth]}`;

    // Renders
    renderDashboardChart();
    renderBudgetsProgress();
    updateDashboardAgentBanner(monthlyIncome, monthlyExpense, savingsRate);
    renderRecentTransactions();
    
    renderCalendarHeatmap();
    renderCashflowTree(monthlyIncome, monthlyExpense);
    renderSavingsForecastChart(monthlyIncome, savingsRate);
    renderSubscriptionScanner();
    updateGamificationUI();
}

function renderDashboardChart() {
    const ctx = document.getElementById("expenseCategoryChart").getContext("2d");
    const emptyState = document.getElementById("empty-chart-state");
    const canvas = document.getElementById("expenseCategoryChart");

    if (dashboardChartInstance) {
        dashboardChartInstance.destroy();
    }

    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();
    const categoryTotals = {};
    let hasData = false;

    state.transactions.forEach(t => {
        const tDate = new Date(t.date);
        if (t.type === "expense" && tDate.getFullYear() === currentYear && tDate.getMonth() === currentMonth) {
            categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
            hasData = true;
        }
    });

    if (!hasData) {
        canvas.style.display = "none";
        emptyState.style.display = "flex";
        return;
    }

    canvas.style.display = "block";
    emptyState.style.display = "none";

    const labels = Object.keys(categoryTotals);
    const data = Object.values(categoryTotals);
    const palette = ["#6366f1", "#8b5cf6", "#ec4899", "#f43f5e", "#f97316", "#eab308", "#14b8a6", "#06b6d4", "#3b82f6"];

    dashboardChartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: palette.slice(0, labels.length),
                borderWidth: 1,
                borderColor: "rgba(15, 23, 42, 0.8)"
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        color: '#94a3b8',
                        font: { family: 'Outfit', size: 10 },
                        padding: 10,
                        boxWidth: 10,
                        usePointStyle: true
                    }
                },
                tooltip: {
                    callbacks: {
                        label: (context) => `${context.label}: ${formatCurrency(context.parsed)}`
                    }
                }
            },
            cutout: '65%'
        }
    });
}

function renderBudgetsProgress() {
    const listContainer = document.getElementById("budgets-progress-list");
    const emptyState = document.getElementById("empty-budgets-state");
    listContainer.innerHTML = "";

    const budgetCategories = Object.keys(state.budgets);

    if (budgetCategories.length === 0) {
        listContainer.appendChild(emptyState);
        emptyState.style.display = "flex";
        return;
    }

    emptyState.style.display = "none";

    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();
    const spentByCategory = {};

    state.transactions.forEach(t => {
        const tDate = new Date(t.date);
        if (t.type === "expense" && tDate.getFullYear() === currentYear && tDate.getMonth() === currentMonth) {
            spentByCategory[t.category] = (spentByCategory[t.category] || 0) + t.amount;
        }
    });

    budgetCategories.forEach(cat => {
        const limit = state.budgets[cat];
        const spent = spentByCategory[cat] || 0;
        const percent = Math.min(100, Math.round((spent / limit) * 100));
        const overPercent = Math.round((spent / limit) * 100);
        
        let barClass = "";
        if (overPercent > 100) barClass = "danger";
        else if (overPercent > 75) barClass = "warning";

        const itemHTML = `
            <div class="budget-progress-item">
                <div class="budget-progress-info">
                    <span class="budget-progress-title">${cat}</span>
                    <span class="budget-progress-meta">
                        <strong>${formatCurrency(spent)}</strong> of ${formatCurrency(limit)} (${overPercent}%)
                    </span>
                </div>
                <div class="progress-bar-bg">
                    <div class="progress-bar-fill ${barClass}" style="width: ${percent}%"></div>
                </div>
            </div>
        `;
        listContainer.insertAdjacentHTML("beforeend", itemHTML);
    });
}

function updateDashboardAgentBanner(income, expenses, savingsRate) {
    const bannerText = document.getElementById("agent-quick-insight");
    const banner = document.getElementById("agent-glowing-banner");
    const glow = document.getElementById("finley-banner-glow");

    glow.className = "agent-glow";
    if (state.activePersona === "zen") {
        glow.classList.add("finley-glow-zen");
        banner.style.border = "1px solid rgba(139, 92, 246, 0.2)";
    } else if (state.activePersona === "drill") {
        glow.classList.add("finley-glow-drill");
        banner.style.border = "1px solid rgba(234, 88, 12, 0.35)";
    } else if (state.activePersona === "wealth") {
        glow.classList.add("finley-glow-wealth");
        banner.style.border = "1px solid rgba(234, 179, 8, 0.25)";
    }

    if (state.transactions.length === 0) {
        bannerText.textContent = "Hello! I am Finley. Please add some transactions so I can start auditing your spending behavior.";
        return;
    }

    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();
    const spentByCategory = {};

    state.transactions.forEach(t => {
        const tDate = new Date(t.date);
        if (t.type === "expense" && tDate.getFullYear() === currentYear && tDate.getMonth() === currentMonth) {
            spentByCategory[t.category] = (spentByCategory[t.category] || 0) + t.amount;
        }
    });

    let overBudgets = [];
    Object.keys(state.budgets).forEach(cat => {
        const limit = state.budgets[cat];
        const spent = spentByCategory[cat] || 0;
        if (spent > limit) overBudgets.push(cat);
    });

    if (overBudgets.length > 0) {
        if (state.activePersona === "drill") {
            bannerText.innerHTML = `🔥 <strong>ROAST ALERT:</strong> Drop and give me 20! You crashed your budget in <strong>${overBudgets.join(", ")}</strong>! Stop swiping that card!`;
        } else if (state.activePersona === "wealth") {
            bannerText.innerHTML = `⚠️ <strong>Capital Allocation Breach:</strong> Budget overrun detected in <strong>${overBudgets.join(", ")}</strong>. Reduces monthly liquidity reserves.`;
        } else {
            bannerText.innerHTML = `🕊️ <strong>Gentle Reminder:</strong> You have exceeded budget settings in <strong>${overBudgets.join(", ")}</strong>. Take a breath and let's balance it out.`;
        }
        return;
    }

    if (expenses > income && income > 0) {
        if (state.activePersona === "drill") {
            bannerText.innerHTML = `🚨 <strong>DEFICIT!</strong> You spent more than you earned by <span class="text-rose">${formatCurrency(expenses - income)}</span>! Code Red budget freeze!`;
        } else if (state.activePersona === "wealth") {
            bannerText.innerHTML = `🚨 <strong>Negative Cash Flow:</strong> Deficit of <span class="text-rose">${formatCurrency(expenses - income)}</span> detected. Sub-optimal leverage of capital.`;
        } else {
            bannerText.innerHTML = `💡 <strong>Surplus Check:</strong> Outflow has slightly exceeded inflow this month. Let's look for small ways to reduce costs together.`;
        }
        return;
    }

    if (savingsRate >= 30) {
        bannerText.innerHTML = `🎉 <strong>Stellar discipline!</strong> Your savings margin is <span class="text-emerald">${savingsRate}%</span>. You are hitting compound growth targets.`;
    } else if (savingsRate > 0 && savingsRate < 20) {
        bannerText.innerHTML = `💡 <strong>Savings rate at ${savingsRate}%:</strong> We should aim for 20% to build an emergency fund. Check tips in Finley Chat.`;
    } else {
        bannerText.textContent = "Your spending patterns look steady. Log more inflows/outflows to build a complete profile.";
    }
}

function renderRecentTransactions() {
    const tbody = document.getElementById("dashboard-recent-transactions");
    const emptyState = document.getElementById("empty-dashboard-transactions");
    
    tbody.innerHTML = "";
    const sorted = [...state.transactions].sort((a, b) => new Date(b.date) - new Date(a.date));
    const recent = sorted.slice(0, 5);

    if (recent.length === 0) {
        emptyState.style.display = "flex";
        document.querySelector(".recent-transactions-card table").style.display = "none";
        return;
    }

    emptyState.style.display = "none";
    document.querySelector(".recent-transactions-card table").style.display = "table";

    recent.forEach(t => {
        const badgeClass = t.type === 'income' ? 'badge-income' : 'badge-expense';
        const symbol = t.type === 'income' ? '+' : '-';
        const textClass = t.type === 'income' ? 'text-emerald' : 'text-rose';
        
        const row = `
            <tr>
                <td><strong>${escapeHTML(t.description)}</strong></td>
                <td><span class="badge ${badgeClass}">${t.category}</span></td>
                <td>${formatDate(t.date)}</td>
                <td><span class="text-muted" style="text-transform: capitalize;">${t.type}</span></td>
                <td class="text-right ${textClass}"><strong>${symbol}${formatCurrency(t.amount)}</strong></td>
            </tr>
        `;
        tbody.insertAdjacentHTML("beforeend", row);
    });
}

// ----------------------------------------------------
// CREATIVE: Interactive Calendar Heatmap
// ----------------------------------------------------
function renderCalendarHeatmap() {
    const grid = document.getElementById("heatmap-grid");
    const monthLabel = document.getElementById("heatmap-month-label");
    grid.innerHTML = "";

    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();

    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    monthLabel.textContent = `${monthNames[month]} ${year}`;

    const numDays = new Date(year, month + 1, 0).getDate();
    const firstDayIndex = new Date(year, month, 1).getDay();

    const daysOfWeek = ["S", "M", "T", "W", "T", "F", "S"];
    daysOfWeek.forEach(day => {
        const head = document.createElement("div");
        head.style.fontWeight = "700";
        head.style.fontSize = "0.75rem";
        head.style.color = "var(--text-muted)";
        head.style.textAlign = "center";
        head.textContent = day;
        grid.appendChild(head);
    });

    for (let i = 0; i < firstDayIndex; i++) {
        const cell = document.createElement("div");
        cell.className = "heatmap-cell-empty";
        grid.appendChild(cell);
    }

    const dayExpenses = {};
    state.transactions.forEach(t => {
        const d = new Date(t.date);
        if (t.type === "expense" && d.getFullYear() === year && d.getMonth() === month) {
            const dateNum = d.getDate();
            dayExpenses[dateNum] = (dayExpenses[dateNum] || 0) + t.amount;
        }
    });

    // Scaled parameters for Rupees spending categories
    for (let day = 1; day <= numDays; day++) {
        const cell = document.createElement("div");
        cell.className = "heatmap-cell";
        cell.textContent = day;
        
        const spent = dayExpenses[day] || 0;
        
        if (spent === 0) {
            cell.classList.add("cell-zero");
        } else if (spent <= 1000) { // ₹1000 Low
            cell.classList.add("cell-low");
        } else if (spent <= 5000) { // ₹5000 Med
            cell.classList.add("cell-med");
        } else {
            cell.classList.add("cell-high"); // ₹5000+ High
        }

        cell.addEventListener("click", () => showHeatmapDayDetails(year, month, day, spent));
        grid.appendChild(cell);
    }
}

function showHeatmapDayDetails(year, month, day, totalSpent) {
    const panel = document.getElementById("heatmap-day-details");
    const dateLabel = document.getElementById("heatmap-detail-date");
    const list = document.getElementById("heatmap-detail-list");
    
    list.innerHTML = "";

    const dateString = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const targetDate = new Date(dateString);
    
    dateLabel.innerHTML = `📅 ${targetDate.toLocaleDateString(undefined, { dateStyle: 'medium' })} &nbsp;•&nbsp; Spent: <span class="text-rose">${formatCurrency(totalSpent)}</span>`;

    const dailyTx = state.transactions.filter(t => t.date === dateString);

    if (dailyTx.length === 0) {
        list.innerHTML = "<li><span class='text-muted'>No transactions logged on this day.</span></li>";
    } else {
        dailyTx.forEach(t => {
            const sym = t.type === 'income' ? '+' : '-';
            const color = t.type === 'income' ? 'text-emerald' : 'text-rose';
            list.insertAdjacentHTML("beforeend", `
                <li>
                    <span><strong>${escapeHTML(t.description)}</strong> (${t.category})</span>
                    <span class="${color}"><strong>${sym}${formatCurrency(t.amount)}</strong></span>
                </li>
            `);
        });
    }
    panel.style.display = "block";
}

window.closeHeatmapDetails = function() {
    document.getElementById("heatmap-day-details").style.display = "none";
};

// ----------------------------------------------------
// CREATIVE: Cashflow Flowchart Tree
// ----------------------------------------------------
function renderCashflowTree(income, expense) {
    const container = document.getElementById("cashflow-diagram");
    container.innerHTML = "";

    const surplus = income - expense;
    const rate = income > 0 ? Math.round((surplus / income) * 100) : 0;

    const html = `
        <div class="cashflow-tree">
            <div class="tree-node income-node">
                <div>Total Inflow</div>
                <div class="tree-node-subtitle">${formatCurrency(income)}</div>
            </div>
            
            <div class="tree-connection-line"></div>
            
            <div class="tree-branch-container">
                <div class="tree-branch">
                    <div class="tree-node expense-node">
                        <div>Total Outflows</div>
                        <div class="tree-node-subtitle">${formatCurrency(expense)}</div>
                    </div>
                </div>
                
                <div class="tree-branch">
                    <div class="tree-node savings-node">
                        <div>Surplus Saved</div>
                        <div class="tree-node-subtitle">${surplus >= 0 ? '+' : ''}${formatCurrency(surplus)} (${rate}%)</div>
                    </div>
                </div>
            </div>
        </div>
    `;
    container.innerHTML = html;
}

// ----------------------------------------------------
// CREATIVE: 12-Month Projections Line Chart
// ----------------------------------------------------
function renderSavingsForecastChart(monthlyIncome, currentSavingsRate) {
    const ctx = document.getElementById("savingsProjectionChart").getContext("2d");
    const emptyState = document.getElementById("empty-projection-state");
    const canvas = document.getElementById("savingsProjectionChart");

    if (projectionChartInstance) {
        projectionChartInstance.destroy();
    }

    if (monthlyIncome <= 0) {
        canvas.style.display = "none";
        emptyState.style.display = "flex";
        return;
    }

    canvas.style.display = "block";
    emptyState.style.display = "none";

    const labels = ["Start", "Mo 2", "Mo 4", "Mo 6", "Mo 8", "Mo 10", "Mo 12"];
    const dataConservative = [];
    const dataCurrent = [];
    const dataOptimal = [];

    for (let i = 0; i <= 6; i++) {
        const monthMultiplier = i * 2;
        dataConservative.push(Math.round(monthlyIncome * 0.10 * monthMultiplier));
        dataCurrent.push(Math.round(monthlyIncome * (currentSavingsRate / 100) * monthMultiplier));
        dataOptimal.push(Math.round(monthlyIncome * 0.30 * monthMultiplier));
    }

    projectionChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: "Conservative Path (10%)",
                    data: dataConservative,
                    borderColor: "#64748b",
                    backgroundColor: "transparent",
                    borderWidth: 2,
                    borderDash: [5, 5],
                    tension: 0.2
                },
                {
                    label: `Current Path (${currentSavingsRate}%)`,
                    data: dataCurrent,
                    borderColor: "#6366f1",
                    backgroundColor: "rgba(99, 102, 241, 0.05)",
                    borderWidth: 3,
                    fill: true,
                    tension: 0.2
                },
                {
                    label: "Optimal Path (30%)",
                    data: dataOptimal,
                    borderColor: "#10b981",
                    backgroundColor: "transparent",
                    borderWidth: 2,
                    tension: 0.2
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: '#94a3b8',
                        font: { family: 'Outfit', size: 9 },
                        boxWidth: 8
                    }
                }
            },
            scales: {
                x: { grid: { color: "rgba(255,255,255,0.03)" }, ticks: { color: "#64748b" } },
                y: { grid: { color: "rgba(255,255,255,0.03)" }, ticks: { color: "#64748b" } }
            }
        }
    });
}

// ----------------------------------------------------
// CREATIVE: Subscription Scanner & Cancel assistant
// ----------------------------------------------------
const SUB_KEYWORDS = [
    { name: "Netflix", keywords: ["netflix"], estCost: 649.00 },
    { name: "Spotify", keywords: ["spotify"], estCost: 119.00 },
    { name: "Amazon Prime", keywords: ["prime video", "amazon prime", "amzn prime"], estCost: 299.00 },
    { name: "YouTube Premium", keywords: ["youtube", "yt premium"], estCost: 129.00 },
    { name: "Gym Membership", keywords: ["gym", "gold's gym", "planet fitness", "fitness"], estCost: 2000.00 },
    { name: "Internet Bill", keywords: ["wifi", "comcast", "spectrum", "fiber", "internet", "jio", "airtel"], estCost: 999.00 },
    { name: "Cloud Storage", keywords: ["icloud", "google one", "dropbox", "aws"], estCost: 149.00 },
    { name: "Adobe Creative Cloud", keywords: ["adobe", "photoshop", "creative cloud"], estCost: 4200.00 },
    { name: "Mobile Phone Bill", keywords: ["verizon", "t-mobile", "att", "mobile", "sprint", "jio", "airtel", "vi "], estCost: 599.00 }
];

function renderSubscriptionScanner() {
    const container = document.getElementById("subscriptions-container");
    const emptyState = document.getElementById("empty-subs-state");
    const costBadge = document.getElementById("sub-total-burden");

    container.innerHTML = "";

    const activeSubs = [];
    let monthlyBurden = 0;

    state.transactions.forEach(t => {
        if (t.type === "expense") {
            const descLower = t.description.toLowerCase();
            SUB_KEYWORDS.forEach(pattern => {
                const matches = pattern.keywords.some(k => descLower.includes(k));
                const alreadyAdded = activeSubs.some(s => s.name === pattern.name);
                
                if (matches && !alreadyAdded) {
                    activeSubs.push({
                        name: pattern.name,
                        cost: t.amount,
                        description: t.description,
                        date: t.date
                    });
                    monthlyBurden += t.amount;
                }
            });
        }
    });

    costBadge.textContent = `${formatCurrency(monthlyBurden)} / mo`;

    if (activeSubs.length === 0) {
        emptyState.style.display = "flex";
        costBadge.style.display = "none";
        return;
    }

    emptyState.style.display = "none";
    costBadge.style.display = "inline-block";

    activeSubs.forEach(sub => {
        const item = `
            <div class="subscription-item">
                <div class="sub-meta-info">
                    <span class="sub-name">${sub.name}</span>
                    <span class="sub-cost">${formatCurrency(sub.cost)}/mo &nbsp;•&nbsp; logged: ${escapeHTML(sub.description)}</span>
                </div>
                <button class="btn btn-secondary btn-sm" onclick="openCancellationModal('${sub.name}')">Cancel Plan</button>
            </div>
        `;
        container.insertAdjacentHTML("beforeend", item);
    });
}

function initializeSubscriptionModal() {
    const modal = document.getElementById("cancel-modal");
    const closeBtn1 = document.getElementById("close-cancel-modal-btn");
    const closeBtn2 = document.getElementById("cancel-modal-close-btn-2");
    const copyBtn = document.getElementById("copy-cancel-email-btn");

    const closeHandler = () => modal.classList.remove("active");
    closeBtn1.addEventListener("click", closeHandler);
    closeBtn2.addEventListener("click", closeHandler);

    copyBtn.addEventListener("click", () => {
        const textarea = document.getElementById("cancel-email-textarea");
        textarea.select();
        document.execCommand("copy");
        
        const btnSpan = copyBtn.querySelector("span");
        btnSpan.textContent = "Copied!";
        copyBtn.style.background = "var(--color-emerald)";
        setTimeout(() => {
            btnSpan.textContent = "Copy to Clipboard";
            copyBtn.style.background = "var(--color-indigo)";
        }, 1500);
        
        gainXP(50, "Subscription Cancel Letter Copied");
    });
}

window.openCancellationModal = function(vendorName) {
    const modal = document.getElementById("cancel-modal");
    const textarea = document.getElementById("cancel-email-textarea");

    const letter = `Subject: Subscription Cancellation Request - ${vendorName}

To Billing and Accounts Department,

I am writing to formally request the cancellation of my subscription service for ${vendorName}, effective immediately. 

Please terminate my recurring subscription plan and cease all associated automatic monthly debit sweeps from my account. 

Account Details:
- Customer Name: Finley Finance User
- Service Reference: [Insert Account/Email Reference Here]
- Request Date: ${new Date().toLocaleDateString()}

Please confirm in writing once my billing has been permanently disabled and indicate if any prorated refund is applicable for the remainder of this billing cycle.

Thank you for your prompt assistance.

Sincerely,
Finley Finance User`;

    textarea.value = letter;
    modal.classList.add("active");
};

// ----------------------------------------------------
// CREATIVE: Gamification Leveling & Badge System
// ----------------------------------------------------
function updateGamificationUI() {
    const levelDisplay = document.getElementById("user-level-badge");
    const xpCurrent = document.getElementById("user-xp-current");
    const xpNext = document.getElementById("user-xp-next");
    const xpBar = document.getElementById("user-xp-bar");

    const xpForNext = state.level * 1000;
    
    if (state.xp >= xpForNext) {
        state.level += 1;
        state.xp -= xpForNext;
        saveData();
        alert(`🎉 Level Up! You have reached Saver Level ${state.level}! Keep optimizing your margins.`);
    }

    levelDisplay.textContent = `Lvl ${state.level}`;
    xpCurrent.textContent = state.xp;
    xpNext.textContent = xpForNext;

    const fillPercent = Math.min(100, Math.round((state.xp / xpForNext) * 100));
    xpBar.style.width = `${fillPercent}%`;

    const badgesBadge = document.getElementById("unlocked-badges-count");
    badgesBadge.textContent = `${state.unlockedBadges.length} / 6 Unlocked`;

    const badgeIds = ["badge-first-log", "badge-saver", "badge-super-saver", "badge-budget-boss", "badge-sub-buster", "badge-zero-spend"];
    badgeIds.forEach(id => {
        const el = document.getElementById(id);
        if (state.unlockedBadges.includes(id)) {
            el.classList.remove("locked");
            el.classList.add("unlocked");
        } else {
            el.classList.remove("unlocked");
            el.classList.add("locked");
        }
    });
}

function gainXP(amount, reason) {
    state.xp += amount;
    saveData();
    updateGamificationUI();
    
    const chatBox = document.getElementById("chat-messages-box");
    if (chatBox) {
        const text = `✨ <strong>XP Gained!</strong> You earned +${amount} XP for <em>"${reason}"</em>.`;
        appendChatMessageHTML("agent", text);
        chatBox.scrollTop = chatBox.scrollHeight;
        state.chatHistory.push({ sender: "agent", text: text });
        saveData();
    }
}

function unlockBadge(badgeId, badgeName) {
    if (state.unlockedBadges.includes(badgeId)) return;
    
    state.unlockedBadges.push(badgeId);
    saveData();
    updateGamificationUI();
    
    gainXP(500, `Unlocked Achievement: "${badgeName}"`);
}

function recalculateBadges() {
    if (state.transactions.length === 0) return;

    unlockBadge("badge-first-log", "First Log");

    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();
    
    let incomeCount = 0;
    let expenseCount = 0;
    let earned = 0;
    let spent = 0;
    const spentByCategory = {};
    const daysWithExpense = new Set();

    state.transactions.forEach(t => {
        const d = new Date(t.date);
        if (d.getFullYear() === currentYear && d.getMonth() === currentMonth) {
            if (t.type === "income") {
                earned += t.amount;
                incomeCount++;
            } else {
                spent += t.amount;
                spentByCategory[t.category] = (spentByCategory[t.category] || 0) + t.amount;
                daysWithExpense.add(d.getDate());
                expenseCount++;
            }
        }
    });

    let savingsRate = 0;
    if (earned > 0) {
        savingsRate = Math.max(0, Math.round(((earned - spent) / earned) * 100));
    }

    if (savingsRate >= 20 && incomeCount > 0) {
        unlockBadge("badge-saver", "Smart Saver");
    }

    if (savingsRate >= 35 && incomeCount > 0) {
        unlockBadge("badge-super-saver", "Wealth Builder");
    }

    const budgetCategories = Object.keys(state.budgets);
    if (budgetCategories.length >= 3) {
        let stayedUnderAll = true;
        let loggedExpenseCount = 0;
        
        budgetCategories.forEach(cat => {
            const limit = state.budgets[cat];
            const catSpent = spentByCategory[cat] || 0;
            if (catSpent > limit) stayedUnderAll = false;
            if (catSpent > 0) loggedExpenseCount++;
        });

        if (stayedUnderAll && loggedExpenseCount >= 3) {
            unlockBadge("badge-budget-boss", "Budget Boss");
        }
    }

    let hasSubs = false;
    state.transactions.forEach(t => {
        const descLower = t.description.toLowerCase();
        SUB_KEYWORDS.forEach(pattern => {
            if (pattern.keywords.some(k => descLower.includes(k))) {
                hasSubs = true;
            }
        });
    });
    if (hasSubs) {
        unlockBadge("badge-sub-buster", "Sub Buster");
    }

    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    if (expenseCount > 0 && daysWithExpense.size < daysInMonth) {
        unlockBadge("badge-zero-spend", "Zero Waste");
    }
}

// ----------------------------------------------------
// CREATIVE: Agent Persona Switcher
// ----------------------------------------------------
function initializePersonaSelector() {
    const btns = document.querySelectorAll(".btn-persona");
    btns.forEach(btn => {
        btn.addEventListener("click", () => {
            const persona = btn.getAttribute("data-persona");
            setAgentPersona(persona);
        });
    });
}

function setAgentPersona(persona) {
    state.activePersona = persona;
    saveData();

    const btns = document.querySelectorAll(".btn-persona");
    btns.forEach(b => {
        if (b.getAttribute("data-persona") === persona) b.classList.add("active");
        else b.classList.remove("active");
    });

    const glow = document.getElementById("finley-chat-glow");
    glow.className = "avatar-glow";
    
    let welcomeText = "";
    if (persona === "zen") {
        glow.classList.add("finley-glow-zen");
        welcomeText = "🕊️ <em>Zen Coach persona initialized.</em> Take a deep breath. I am here to help you manage your funds with mindfulness, positive reinforcement, and gentle adjustments.";
    } else if (persona === "drill") {
        glow.classList.add("finley-glow-drill");
        welcomeText = "🚨 <em>ENFORCER MODE ONLINE.</em> BUDGET CRASHERS WILL NOT BE TOLERATED. I am scanning for leakage vectors. Stop checking out that cart. Drop and give me 20 pushups!";
    } else if (persona === "wealth") {
        glow.classList.add("finley-glow-wealth");
        welcomeText = "💎 <em>Wealth Advisor persona online.</em> Focus initialized on asset efficiency, compound multipliers, and capital conservation formulas. Let's maximize returns.";
    }

    updateDashboard();

    appendChatMessageHTML("agent", welcomeText);
    state.chatHistory.push({ sender: "agent", text: welcomeText });
    saveData();

    const box = document.getElementById("chat-messages-box");
    box.scrollTop = box.scrollHeight;
}

// ----------------------------------------------------
// Tab View: TRANSACTIONS LOG
// ----------------------------------------------------
let activeFilters = {
    search: "",
    type: "all",
    category: "all",
    sort: "date-desc"
};

function initializeFilters() {
    const searchInput = document.getElementById("search-input");
    const filterType = document.getElementById("filter-type");
    const filterCategory = document.getElementById("filter-category");
    const filterSort = document.getElementById("filter-sort");
    const clearBtn = document.getElementById("clear-filters-btn");

    searchInput.addEventListener("input", (e) => {
        activeFilters.search = e.target.value.toLowerCase();
        updateTransactionsList();
    });

    filterType.addEventListener("change", (e) => {
        activeFilters.type = e.target.value;
        populateFilterCategoryDropdown();
        updateTransactionsList();
    });

    filterCategory.addEventListener("change", (e) => {
        activeFilters.category = e.target.value;
        updateTransactionsList();
    });

    filterSort.addEventListener("change", (e) => {
        activeFilters.sort = e.target.value;
        updateTransactionsList();
    });

    clearBtn.addEventListener("click", () => {
        searchInput.value = "";
        filterType.value = "all";
        filterCategory.value = "all";
        filterSort.value = "date-desc";
        
        activeFilters = { search: "", type: "all", category: "all", sort: "date-desc" };
        populateFilterCategoryDropdown();
        updateTransactionsList();
    });

    populateFilterCategoryDropdown();
}

function populateFilterCategoryDropdown() {
    const filterCategory = document.getElementById("filter-category");
    filterCategory.innerHTML = '<option value="all">All Categories</option>';

    const list = activeFilters.type === "all" ? [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES] : 
                 activeFilters.type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

    list.forEach(cat => {
        const opt = document.createElement("option");
        opt.value = cat;
        opt.textContent = cat;
        filterCategory.appendChild(opt);
    });
}

function updateTransactionsList() {
    const tbody = document.getElementById("transactions-table-body");
    const emptyState = document.getElementById("empty-transactions-state");
    const countBadge = document.getElementById("transactions-count-badge");
    
    tbody.innerHTML = "";

    let filtered = state.transactions.filter(t => {
        const matchesSearch = t.description.toLowerCase().includes(activeFilters.search) || 
                              t.category.toLowerCase().includes(activeFilters.search);
        const matchesType = activeFilters.type === "all" || t.type === activeFilters.type;
        const matchesCategory = activeFilters.category === "all" || t.category === activeFilters.category;

        return matchesSearch && matchesType && matchesCategory;
    });

    filtered.sort((a, b) => {
        if (activeFilters.sort === "date-desc") return new Date(b.date) - new Date(a.date);
        if (activeFilters.sort === "date-asc") return new Date(a.date) - new Date(b.date);
        if (activeFilters.sort === "amount-desc") return b.amount - a.amount;
        if (activeFilters.sort === "amount-asc") return a.amount - b.amount;
        return 0;
    });

    countBadge.textContent = `${filtered.length} Transaction${filtered.length === 1 ? '' : 's'}`;

    if (filtered.length === 0) {
        emptyState.style.display = "flex";
        document.querySelector(".transactions-list-card table").style.display = "none";
        return;
    }

    emptyState.style.display = "none";
    document.querySelector(".transactions-list-card table").style.display = "table";

    filtered.forEach(t => {
        const badgeClass = t.type === 'income' ? 'badge-income' : 'badge-expense';
        const symbol = t.type === 'income' ? '+' : '-';
        const textClass = t.type === 'income' ? 'text-emerald' : 'text-rose';
        
        const row = `
            <tr>
                <td><strong>${escapeHTML(t.description)}</strong></td>
                <td><span class="badge ${badgeClass}">${t.category}</span></td>
                <td>${formatDate(t.date)}</td>
                <td><span class="text-muted" style="text-transform: capitalize;">${t.type}</span></td>
                <td class="text-right ${textClass}"><strong>${symbol}${formatCurrency(t.amount)}</strong></td>
                <td class="text-right">
                    <div class="budget-detail-actions" style="justify-content: flex-end;">
                        <button class="btn-action-icon edit" onclick="editTransaction('${t.id}')" title="Edit Transaction">
                            <i data-lucide="edit-3" style="width: 14px; height: 14px;"></i>
                        </button>
                        <button class="btn-action-icon delete" onclick="deleteTransaction('${t.id}')" title="Delete Transaction">
                            <i data-lucide="trash-2" style="width: 14px; height: 14px;"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
        tbody.insertAdjacentHTML("beforeend", row);
    });

    lucide.createIcons();
}

window.deleteTransaction = function(id) {
    if (confirm("Are you sure you want to delete this transaction?")) {
        state.transactions = state.transactions.filter(t => t.id !== id);
        saveData();
        updateTransactionsList();
        updateUI();
    }
};

window.editTransaction = function(id) {
    const t = state.transactions.find(item => item.id === id);
    if (!t) return;
    openTransactionModal(t);
};

// ----------------------------------------------------
// TRANSACTION MODAL (Add / Edit)
// ----------------------------------------------------
function initializeTransactionModal() {
    const form = document.getElementById("transaction-form");
    const closeBtn = document.getElementById("close-transaction-modal-btn");
    const cancelBtn = document.getElementById("cancel-transaction-modal-btn");
    const openBtn = document.getElementById("quick-add-transaction-btn");

    const toggleRadios = form.querySelectorAll("input[name='transaction-type']");
    toggleRadios.forEach(radio => {
        radio.addEventListener("change", (e) => {
            const labels = form.querySelectorAll(".toggle-btn");
            labels.forEach(lbl => {
                if (lbl.contains(e.target)) lbl.classList.add("active");
                else lbl.classList.remove("active");
            });
            populateCategoryDropdown(e.target.value);
        });
    });

    openBtn.addEventListener("click", () => openTransactionModal());
    closeBtn.addEventListener("click", closeTransactionModal);
    cancelBtn.addEventListener("click", closeTransactionModal);

    form.addEventListener("submit", (e) => {
        e.preventDefault();
        saveTransactionFromForm();
    });

    populateCategoryDropdown("expense");
}

function populateCategoryDropdown(type, selectedCategory = "") {
    const select = document.getElementById("transaction-category");
    select.innerHTML = '<option value="" disabled selected>Select Category</option>';
    const list = type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    list.forEach(cat => {
        const opt = document.createElement("option");
        opt.value = cat;
        opt.textContent = cat;
        if (cat === selectedCategory) opt.selected = true;
        select.appendChild(opt);
    });
}

function openTransactionModal(editItem = null) {
    const modal = document.getElementById("transaction-modal");
    const title = document.getElementById("transaction-modal-title");
    const form = document.getElementById("transaction-form");
    
    form.reset();
    document.getElementById("transaction-date").value = new Date().toISOString().split('T')[0];

    if (editItem) {
        title.textContent = "Edit Transaction";
        document.getElementById("edit-transaction-id").value = editItem.id;
        document.getElementById("transaction-amount").value = editItem.amount;
        document.getElementById("transaction-date").value = editItem.date;
        document.getElementById("transaction-description").value = editItem.description;

        const radios = form.querySelectorAll("input[name='transaction-type']");
        radios.forEach(radio => {
            if (radio.value === editItem.type) {
                radio.checked = true;
                radio.parentElement.classList.add("active");
            } else {
                radio.parentElement.classList.remove("active");
            }
        });

        populateCategoryDropdown(editItem.type, editItem.category);
    } else {
        title.textContent = "Add Transaction";
        document.getElementById("edit-transaction-id").value = "";
        form.querySelector("input[value='expense']").checked = true;
        form.querySelector("input[value='expense']").parentElement.classList.add("active");
        form.querySelector("input[value='income']").parentElement.classList.remove("active");
        populateCategoryDropdown("expense");
    }

    modal.classList.add("active");
}

function closeTransactionModal() {
    document.getElementById("transaction-modal").classList.remove("active");
}

function saveTransactionFromForm() {
    const id = document.getElementById("edit-transaction-id").value;
    const type = document.querySelector("input[name='transaction-type']:checked").value;
    const amount = parseFloat(document.getElementById("transaction-amount").value);
    const date = document.getElementById("transaction-date").value;
    const category = document.getElementById("transaction-category").value;
    const description = document.getElementById("transaction-description").value;

    if (!category) {
        alert("Please select a valid category.");
        return;
    }

    const transactionData = {
        id: id || "t_" + Date.now() + "_" + Math.random().toString(36).substr(2, 5),
        type,
        amount,
        date,
        category,
        description
    };

    if (id) {
        const idx = state.transactions.findIndex(t => t.id === id);
        if (idx !== -1) state.transactions[idx] = transactionData;
    } else {
        state.transactions.push(transactionData);
        gainXP(15, "Log Transaction Entry");
    }

    saveData();
    closeTransactionModal();
    
    updateUI();
    updateTransactionsList();
    
    if (type === "expense") {
        checkInstantBudgetBreach(category);
    }
}

function checkInstantBudgetBreach(category) {
    const limit = state.budgets[category];
    if (!limit) return;

    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();
    
    let spent = 0;
    state.transactions.forEach(t => {
        const tDate = new Date(t.date);
        if (t.type === "expense" && t.category === category && tDate.getFullYear() === currentYear && tDate.getMonth() === currentMonth) {
            spent += t.amount;
        }
    });

    if (spent > limit) {
        let msgText = "";
        if (state.activePersona === "drill") {
            msgText = `🚨 <strong>BUDGET CRASH!</strong> You just crossed limit in <strong>${category}</strong>! Spend: ${formatCurrency(spent)} vs limit: ${formatCurrency(limit)}. PUT DOWN THAT WALLET!`;
        } else if (state.activePersona === "wealth") {
            msgText = `⚠️ <strong>Asset Limit Breach:</strong> Category <strong>${category}</strong> spending has reached ${formatCurrency(spent)} which is over the approved limit of ${formatCurrency(limit)}. Reducing forecast yield.`;
        } else {
            msgText = `🕊️ <strong>Budget limit note:</strong> Your spending on <strong>${category}</strong> is now ${formatCurrency(spent)} which has passed your target budget of ${formatCurrency(limit)}. Let's review when you are ready.`;
        }
        state.chatHistory.push({ sender: "agent", text: msgText });
        saveData();
    }
}

// ----------------------------------------------------
// Tab View: BUDGETS
// ----------------------------------------------------
function initializeBudgetForm() {
    const form = document.getElementById("budget-form");
    form.addEventListener("submit", (e) => {
        e.preventDefault();
        const category = document.getElementById("budget-category").value;
        const limit = parseFloat(document.getElementById("budget-limit").value);

        if (!category || isNaN(limit) || limit <= 0) return;

        const isNew = !state.budgets[category];
        state.budgets[category] = limit;
        saveData();
        form.reset();
        
        if (isNew) {
            gainXP(50, "Configure Budget limit");
        }

        updateBudgetsView();
        updateUI();
    });
}

function updateBudgetsView() {
    const list = document.getElementById("budgets-details-list");
    list.innerHTML = "";

    const categories = Object.keys(state.budgets);

    if (categories.length === 0) {
        list.innerHTML = `
            <div class="empty-state">
                <i data-lucide="wallet" class="empty-state-icon"></i>
                <p>No budgets configured. Use the form to the left to set custom spending limits.</p>
            </div>
        `;
        lucide.createIcons();
        return;
    }

    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();
    const spentByCategory = {};

    state.transactions.forEach(t => {
        const tDate = new Date(t.date);
        if (t.type === "expense" && tDate.getFullYear() === currentYear && tDate.getMonth() === currentMonth) {
            spentByCategory[t.category] = (spentByCategory[t.category] || 0) + t.amount;
        }
    });

    categories.forEach(cat => {
        const limit = state.budgets[cat];
        const spent = spentByCategory[cat] || 0;
        const percent = Math.min(100, Math.round((spent / limit) * 100));
        const overPercent = Math.round((spent / limit) * 100);
        
        let barClass = "";
        let textStatusClass = "";
        if (overPercent > 100) {
            barClass = "danger";
            textStatusClass = "text-rose";
        } else if (overPercent > 75) {
            barClass = "warning";
            textStatusClass = "text-indigo";
        } else {
            textStatusClass = "text-emerald";
        }

        const detailsHTML = `
            <div class="budget-detail-item">
                <div class="budget-detail-header">
                    <span class="budget-detail-title">${cat}</span>
                    <div class="budget-detail-actions">
                        <button class="btn-action-icon edit" onclick="editBudget('${cat}', ${limit})" title="Modify Limit">
                            <i data-lucide="edit-3" style="width: 14px; height: 14px;"></i>
                        </button>
                        <button class="btn-action-icon delete" onclick="deleteBudget('${cat}')" title="Remove Limit">
                            <i data-lucide="trash-2" style="width: 14px; height: 14px;"></i>
                        </button>
                    </div>
                </div>
                <div class="budget-progress-info">
                    <span class="text-muted">Remaining: ${formatCurrency(Math.max(0, limit - spent))}</span>
                    <span class="${textStatusClass}"><strong>${formatCurrency(spent)}</strong> / ${formatCurrency(limit)} (${overPercent}%)</span>
                </div>
                <div class="budget-detail-bar-row">
                    <div class="progress-bar-bg">
                        <div class="progress-bar-fill ${barClass}" style="width: ${percent}%"></div>
                    </div>
                </div>
            </div>
        `;
        list.insertAdjacentHTML("beforeend", detailsHTML);
    });

    lucide.createIcons();
}

window.deleteBudget = function(category) {
    if (confirm(`Remove budget limit for "${category}"?`)) {
        delete state.budgets[category];
        saveData();
        updateBudgetsView();
        updateUI();
    }
};

window.editBudget = function(category, currentLimit) {
    const newLimit = prompt(`Edit monthly budget limit for ${category}:`, currentLimit);
    if (newLimit === null) return;
    
    const parsed = parseFloat(newLimit);
    if (!isNaN(parsed) && parsed > 0) {
        state.budgets[category] = parsed;
        saveData();
        updateBudgetsView();
        updateUI();
    } else {
        alert("Invalid limit amount.");
    }
};

// ----------------------------------------------------
// Tab View: AI FINANCE AGENT CHAT
// ----------------------------------------------------
function initializeChat() {
    const form = document.getElementById("chat-form");
    const input = document.getElementById("chat-input");
    const hints = document.querySelectorAll(".prompt-suggestion");

    form.addEventListener("submit", (e) => {
        e.preventDefault();
        const txt = input.value.trim();
        if (!txt) return;
        handleUserChatMessage(txt);
        input.value = "";
    });

    hints.forEach(hint => {
        hint.addEventListener("click", () => {
            handleUserChatMessage(hint.textContent);
        });
    });
}

function updateChatView() {
    const box = document.getElementById("chat-messages-box");
    box.innerHTML = "";

    state.chatHistory.forEach(msg => {
        appendChatMessageHTML(msg.sender, msg.text);
    });

    updateChatSidebarStats();
    
    const btns = document.querySelectorAll(".btn-persona");
    btns.forEach(b => {
        if (b.getAttribute("data-persona") === state.activePersona) b.classList.add("active");
        else b.classList.remove("active");
    });

    const glow = document.getElementById("finley-chat-glow");
    glow.className = "avatar-glow";
    glow.classList.add(`finley-glow-${state.activePersona}`);

    box.scrollTop = box.scrollHeight;
}

function updateChatSidebarStats() {
    let totalIncome = 0;
    let totalExpense = 0;
    const spentByCategory = {};

    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();

    state.transactions.forEach(t => {
        const tDate = new Date(t.date);
        if (tDate.getFullYear() === currentYear && tDate.getMonth() === currentMonth) {
            if (t.type === "income") totalIncome += t.amount;
            else {
                totalExpense += t.amount;
                spentByCategory[t.category] = (spentByCategory[t.category] || 0) + t.amount;
            }
        }
    });

    let savingsRate = 0;
    if (totalIncome > 0) {
        savingsRate = Math.max(0, Math.round(((totalIncome - totalExpense) / totalIncome) * 100));
    }

    let highestCat = "None";
    let highestAmt = 0;
    Object.keys(spentByCategory).forEach(cat => {
        if (spentByCategory[cat] > highestAmt) {
            highestAmt = spentByCategory[cat];
            highestCat = cat;
        }
    });

    let overBudgetCount = 0;
    Object.keys(state.budgets).forEach(cat => {
        const spent = spentByCategory[cat] || 0;
        if (spent > state.budgets[cat]) overBudgetCount++;
    });

    document.getElementById("mini-savings-rate").textContent = `${savingsRate}%`;
    document.getElementById("mini-highest-expense").textContent = highestCat !== "None" ? `${highestCat} (${formatCurrency(highestAmt)})` : "None";
    document.getElementById("mini-over-budget").textContent = overBudgetCount;
}

function appendChatMessageHTML(sender, text) {
    const box = document.getElementById("chat-messages-box");
    const avatarIcon = sender === "agent" ? "bot" : "user";
    
    const msgHTML = `
        <div class="chat-msg ${sender}">
            <div class="msg-avatar">
                <i data-lucide="${avatarIcon}" style="width: 16px; height: 16px;"></i>
            </div>
            <div class="msg-bubble">
                ${text}
            </div>
        </div>
    `;
    box.insertAdjacentHTML("beforeend", msgHTML);
    lucide.createIcons();
}

function handleUserChatMessage(text) {
    state.chatHistory.push({ sender: "user", text: text });
    appendChatMessageHTML("user", escapeHTML(text));
    saveData();

    const box = document.getElementById("chat-messages-box");
    box.scrollTop = box.scrollHeight;

    setTimeout(() => {
        const replyText = parseAgentReply(text);
        state.chatHistory.push({ sender: "agent", text: replyText });
        appendChatMessageHTML("agent", replyText);
        saveData();
        updateChatSidebarStats();
        box.scrollTop = box.scrollHeight;
        
        gainXP(5, "Chat dialogue query");
    }, 550);
}

// ----------------------------------------------------
// Finley Persona Simulation Engine
// ----------------------------------------------------
function parseAgentReply(query) {
    const text = query.toLowerCase();

    let totalIncome = 0;
    let totalExpense = 0;
    const spentByCategory = {};
    
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();

    state.transactions.forEach(t => {
        const tDate = new Date(t.date);
        if (tDate.getFullYear() === currentYear && tDate.getMonth() === currentMonth) {
            if (t.type === "income") totalIncome += t.amount;
            else {
                totalExpense += t.amount;
                spentByCategory[t.category] = (spentByCategory[t.category] || 0) + t.amount;
            }
        }
    });

    let savingsRate = 0;
    if (totalIncome > 0) {
        savingsRate = Math.max(0, Math.round(((totalIncome - totalExpense) / totalIncome) * 100));
    }

    const persona = state.activePersona;

    if (text.includes("hello") || text.includes("hi ") || text.includes("hey") || text.includes("who are you")) {
        if (persona === "drill") {
            return `🚨 ATTENTION SAVER! I am Finley's Enforcer Persona. My parameters are strictly defined: to audit leaks, roast budgets, and enforce savings. Do not ask for mercy! Ask me to <strong>analyze spending</strong> or check your <strong>budget status</strong>!`;
        } else if (persona === "wealth") {
            return `💎 Greetings. I am your Wealth Advisor Persona. I track asset allocation efficiency, calculate liquidity velocity, and design long-term capital compounding models. Type <strong>analyze</strong> or query a specific category to optimize margins.`;
        } else {
            return `🕊️ Namaste! I am your Zen Coach. I am here to help you form a peaceful relationship with your money. No shame, no pressure. Let's inspect your <strong>spending logs</strong> or review <strong>savings habits</strong> together.`;
        }
    }

    if (text.includes("analyze") || text.includes("spending") || text.includes("expenses") || text.includes("status")) {
        if (state.transactions.length === 0) {
            return "No transactions found in database logs. Record entries before requesting audits.";
        }

        let topCat = "None";
        let topAmt = 0;
        Object.keys(spentByCategory).forEach(cat => {
            if (spentByCategory[cat] > topAmt) {
                topAmt = spentByCategory[cat];
                topCat = cat;
            }
        });

        if (persona === "zen") {
            let res = `Let's take a calm look at your patterns this month:<br><br>`;
            res += `• You brought in <strong>${formatCurrency(totalIncome)}</strong> and spent <strong>${formatCurrency(totalExpense)}</strong>.<br>`;
            res += `• That leaves a savings cushion of <strong>${savingsRate}%</strong>. That's a great start.<br><br>`;
            if (topCat !== "None") {
                const pct = Math.round((topAmt / totalExpense) * 100);
                res += `Your highest expenditure went to <strong>${topCat}</strong> (${formatCurrency(topAmt)} or ${pct}%). If you feel like cooking a bit more at home or scheduling a quiet night, it could bring you a lot of peaceful savings!`;
            }
            return res;
        }
        
        if (persona === "drill") {
            let res = `🚨 <strong>AUDITING LOGS - PREPARE FOR TRUTH:</strong><br><br>`;
            res += `• Gross Inflows: <strong>${formatCurrency(totalIncome)}</strong><br>`;
            res += `• Outflows Leaks: <span class="text-rose"><strong>${formatCurrency(totalExpense)}</strong></span><br>`;
            res += `• Savings Efficiency: <strong>${savingsRate}%</strong> (Target is 20%! Get moving!)<br><br>`;
            if (topCat !== "None") {
                res += `💀 The biggest leak in your wallet is <strong>${topCat}</strong> devouring <span class="text-rose"><strong>${formatCurrency(topAmt)}</strong></span>! Stop funding this category immediately. Pack your lunches and close the shopping tabs!`;
            }
            return res;
        }

        if (persona === "wealth") {
            let res = `<strong>Portfolio Capital Efficiency Audit:</strong><br><br>`;
            res += `• Earned Capital: <strong>${formatCurrency(totalIncome)}</strong><br>`;
            res += `• Operational Costs: <strong>${formatCurrency(totalExpense)}</strong><br>`;
            res += `• Savings Reserve Ratio: <strong>${savingsRate}%</strong><br><br>`;
            if (topCat !== "None") {
                const pct = Math.round((topAmt / totalExpense) * 100);
                res += `Asset class allocation check: <strong>${topCat}</strong> consumed <strong>${pct}%</strong> of outflows. Reducing this category's cost by 20% would release <strong>${formatCurrency(topAmt * 0.20)}</strong> monthly, which compounded at 8% annually over 10 years yields <strong>${formatCurrency(topAmt * 0.20 * 180)}</strong> in capital reserves.`;
            }
            return res;
        }
    }

    if (text.includes("save") || text.includes("saving") || text.includes("tip") || text.includes("advice")) {
        if (persona === "drill") {
            return `🔥 <strong>ENFORCER'S SAVINGS MANUAL:</strong><br>
                    1. <strong>Sub sweep:</strong> Scan that subscription scanner! Cancel high cost memberships or premium plans if you aren't active 24/7! (Save ~₹500-₹1,500/mo)<br>
                    2. <strong>Freeze discretionary spending:</strong> 0 shopping days. Try to log at least one ZERO WASTE day this week.<br>
                    3. <strong>Immediate sweeping:</strong> Move 20% of salary out of your hands the minute it logs! Out of sight, out of mind!`;
        } else if (persona === "wealth") {
            return `💎 <strong>Asset Growth Allocations:</strong><br>
                    1. <strong>Target savings margin:</strong> Aim to elevate your current reserve ratio to 30%. Redirect surplus immediately to index funds (averaging ~10-12% yields).<br>
                    2. <strong>Cost audit:</strong> Discretionary leakage in utilities or subscription products acts as a drag on liquidity velocity. Audit monthly items via Subscription Scanner.<br>
                    3. <strong>Cashflow Tree:</strong> Keep the tree node values balanced. Ensure savings node matches or exceeds expense node.`;
        } else {
            return `🕊️ <strong>Zen Saving Tips:</strong><br>
                    1. <strong>Mindful buying:</strong> Before checking out, pause for 24 hours. Ask: "Will this purchase bring me true happiness, or is it temporary excitement?"<br>
                    2. <strong>Set minor limits:</strong> Choose one category (like dining or shopping) and set a soft budget limit in the Budgets tab. No pressure, just a guide.<br>
                    3. <strong>Appreciate free joys:</strong> Walking in a park, reading a library book, or cooking a meal with family costs nothing but yields immense joy.`;
        }
    }

    if (text.includes("budget")) {
        const categories = Object.keys(state.budgets);
        if (categories.length === 0) {
            return "No active category budget limits detected in system configs. Go to the Budgets panel to declare limits.";
        }

        let response = "";
        let overCount = 0;

        if (persona === "drill") {
            response = `🚨 <strong>BUDGET COMPLIANCE CHECK:</strong><br><br>`;
            categories.forEach(cat => {
                const limit = state.budgets[cat];
                const spent = spentByCategory[cat] || 0;
                const diff = limit - spent;
                if (diff < 0) {
                    response += `💀 <strong>${cat}</strong>: Over budget by <span class="text-rose">${formatCurrency(Math.abs(diff))}</span>! DISCIPLINE BREACHED!<br>`;
                    overCount++;
                } else {
                    response += `✅ <strong>${cat}</strong>: Safe. Remaining: ${formatCurrency(diff)}.<br>`;
                }
            });
            if (overCount > 0) response += `<br>🚨 Action item: Cut all spending in overspent categories! Immediate card lock!`;
            return response;
        } else if (persona === "wealth") {
            response = `<strong>Asset Limit Allocation Status:</strong><br><br>`;
            categories.forEach(cat => {
                const limit = state.budgets[cat];
                const spent = spentByCategory[cat] || 0;
                const diff = limit - spent;
                if (diff < 0) {
                    response += `⚠️ <strong>${cat}</strong>: Capital overflow of <span class="text-rose">${formatCurrency(Math.abs(diff))}</span> (Spent: ${formatCurrency(spent)} of ${formatCurrency(limit)})<br>`;
                    overCount++;
                } else {
                    response += `🟢 <strong>${cat}</strong>: Under threshold. Remaining reserves: ${formatCurrency(diff)}.<br>`;
                }
            });
            return response;
        } else {
            response = `🕊️ <strong>Let's check in with your budgets:</strong><br><br>`;
            categories.forEach(cat => {
                const limit = state.budgets[cat];
                const spent = spentByCategory[cat] || 0;
                const diff = limit - spent;
                if (diff < 0) {
                    response += `💛 <strong>${cat}</strong>: A bit over limit by ${formatCurrency(Math.abs(diff))}. That's okay, we can balance it next week.<br>`;
                } else {
                    response += `💚 <strong>${cat}</strong>: Doing beautifully. ${formatCurrency(diff)} left.<br>`;
                }
            });
            return response;
        }
    }

    if (text.includes("compare") || text.includes("income") || text.includes("expense")) {
        const diff = totalIncome - totalExpense;
        if (persona === "drill") {
            return `🚨 <strong>CASHFLOW COMPARISON:</strong><br>
                    • Earned: <strong>${formatCurrency(totalIncome)}</strong><br>
                    • Spent: <strong>${formatCurrency(totalExpense)}</strong><br>
                    • Margin: ${diff >= 0 ? `Surplus of ${formatCurrency(diff)}` : `DEFICIT OF ${formatCurrency(Math.abs(diff))}`}. ${diff < 0 ? "LOCK THE CARD!" : "Log more income to increase levels!"}`;
        } else if (persona === "wealth") {
            return `<strong>Liquidity Balance Audit:</strong><br>
                    • Gross Reserves Inflow: <strong>${formatCurrency(totalIncome)}</strong><br>
                    • Net Operating Expenses: <strong>${formatCurrency(totalExpense)}</strong><br>
                    • Capital surplus/yield: <strong>${formatCurrency(diff)}</strong>. Net compounding velocity is positive.`;
        } else {
            return `🕊️ <strong>Inflow vs Outflow:</strong><br>
                    This month you generated <strong>${formatCurrency(totalIncome)}</strong> and spent <strong>${formatCurrency(totalExpense)}</strong>. That leaves a comfortable cushion of <strong>${formatCurrency(diff)}</strong>. Try to direct a small part of this to your savings.`;
        }
    }

    let categoryMatch = null;
    [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES].forEach(cat => {
        if (text.includes(cat.toLowerCase())) categoryMatch = cat;
    });

    if (categoryMatch) {
        const spent = spentByCategory[categoryMatch] || 0;
        const limit = state.budgets[categoryMatch];
        let reply = "";

        if (persona === "drill") {
            reply = `🚨 <strong>${categoryMatch.toUpperCase()} REPORT:</strong> Spent: <strong>${formatCurrency(spent)}</strong>. `;
            if (limit) {
                reply += `Limit: ${formatCurrency(limit)}. Status: ${limit >= spent ? 'OK' : 'CRASHED!'}`;
            }
        } else if (persona === "wealth") {
            reply = `<strong>Asset Category: ${categoryMatch}</strong>. Logged allocation: <strong>${formatCurrency(spent)}</strong>. `;
            if (limit) {
                reply += `Pre-approved threshold: ${formatCurrency(limit)}. Margin: ${formatCurrency(limit - spent)}.`;
            }
        } else {
            reply = `🕊️ For <strong>${categoryMatch}</strong>, you have spent <strong>${formatCurrency(spent)}</strong> this month. `;
            if (limit) {
                reply += `Your soft target is ${formatCurrency(limit)}.`;
            }
        }
        return reply;
    }

    return "I'm not sure I understand that request. Try asking for <strong>'spending analysis'</strong>, <strong>'savings suggestions'</strong>, <strong>'budget status'</strong>, or search for a specific category like <strong>'food'</strong> or <strong>'rent'</strong>.";
}

// ----------------------------------------------------
// Tab View: MONTHLY REPORTS GENERATOR
// ----------------------------------------------------
function initializeReportGenerator() {
    const reportMonthSelect = document.getElementById("report-month-select");
    const generateBtn = document.getElementById("generate-report-btn");
    const printBtn = document.getElementById("print-report-btn");

    const now = new Date();
    const currentMonthString = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    reportMonthSelect.value = currentMonthString;

    generateBtn.addEventListener("click", () => {
        const monthVal = reportMonthSelect.value;
        if (!monthVal) {
            alert("Please select a valid month.");
            return;
        }
        generateMonthlyReport(monthVal);
    });

    printBtn.addEventListener("click", () => {
        window.print();
    });
}

function updateReportsView() {
    // Handled dynamically
}

function generateMonthlyReport(monthString) {
    const [year, month] = monthString.split('-').map(Number);
    const targetMonthIdx = month - 1;

    const filtered = state.transactions.filter(t => {
        const d = new Date(t.date);
        return d.getFullYear() === year && d.getMonth() === targetMonthIdx;
    });

    const docCard = document.getElementById("report-document");
    const emptyState = document.getElementById("report-empty-state");
    const printBtn = document.getElementById("print-report-btn");

    if (filtered.length === 0) {
        docCard.style.display = "none";
        emptyState.style.display = "flex";
        printBtn.disabled = true;
        alert("No transaction entries found for the selected month to build a report.");
        return;
    }

    emptyState.style.display = "none";
    docCard.style.display = "block";
    printBtn.disabled = false;

    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    document.getElementById("report-doc-title").textContent = `${months[targetMonthIdx]} ${year} Financial Report`;
    document.getElementById("report-doc-generated-on").textContent = `Generated: ${new Date().toLocaleDateString(undefined, { dateStyle: 'medium' })}`;

    let earned = 0;
    let spent = 0;
    const spentByCategory = {};

    filtered.forEach(t => {
        if (t.type === "income") {
            earned += t.amount;
        } else {
            spent += t.amount;
            spentByCategory[t.category] = (spentByCategory[t.category] || 0) + t.amount;
        }
    });

    const netInflow = earned - spent;
    let savingsRate = 0;
    if (earned > 0) {
        savingsRate = Math.max(0, Math.round((netInflow / earned) * 100));
    }

    const netEl = document.getElementById("report-net-inflow");
    netEl.textContent = formatCurrency(netInflow);
    netEl.className = netInflow >= 0 ? "report-stat-value text-emerald" : "report-stat-value text-rose";
    
    document.getElementById("report-total-earned").textContent = formatCurrency(earned);
    document.getElementById("report-total-spent").textContent = formatCurrency(spent);
    document.getElementById("report-savings-margin").textContent = `${savingsRate}%`;

    renderReportChart(spentByCategory);
    renderReportCategoriesList(spentByCategory, spent);
    renderReportBudgetsList(spentByCategory);
    renderReportAgentEvaluation(earned, spent, savingsRate, spentByCategory);

    lucide.createIcons();
    
    gainXP(150, "Compile Monthly Financial Audit Report");
}

function renderReportChart(spentByCategory) {
    const ctx = document.getElementById("reportCategoryChart").getContext("2d");
    if (reportChartInstance) {
        reportChartInstance.destroy();
    }

    const labels = Object.keys(spentByCategory);
    const data = Object.values(spentByCategory);

    if (labels.length === 0) {
        ctx.canvas.style.display = "none";
        return;
    }
    
    ctx.canvas.style.display = "block";
    const palette = ["#6366f1", "#8b5cf6", "#ec4899", "#f43f5e", "#f97316", "#eab308", "#14b8a6", "#06b6d4", "#3b82f6"];

    reportChartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: palette.slice(0, labels.length),
                borderWidth: 1,
                borderColor: "rgba(15, 23, 42, 0.8)"
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: '#94a3b8',
                        font: { family: 'Outfit', size: 10 },
                        padding: 10,
                        boxWidth: 8,
                        usePointStyle: true
                    }
                }
            },
            cutout: '65%'
        }
    });
}

function renderReportCategoriesList(spentByCategory, totalSpent) {
    const container = document.getElementById("report-categories-list");
    container.innerHTML = "";

    const sortedCats = Object.keys(spentByCategory).sort((a,b) => spentByCategory[b] - spentByCategory[a]);

    sortedCats.forEach(cat => {
        const amt = spentByCategory[cat];
        const pct = totalSpent > 0 ? Math.round((amt / totalSpent) * 100) : 0;
        
        const row = `
            <div class="report-category-item">
                <span><strong>${cat}</strong> <span class="percentage">(${pct}%)</span></span>
                <span>${formatCurrency(amt)}</span>
            </div>
        `;
        container.insertAdjacentHTML("beforeend", row);
    });
}

function renderReportBudgetsList(spentByCategory) {
    const container = document.getElementById("report-budgets-list");
    container.innerHTML = "";

    const budgetKeys = Object.keys(state.budgets);

    if (budgetKeys.length === 0) {
        container.innerHTML = "<p class='text-muted' style='font-size: 0.9rem;'>No budget limits set. Setup targets to track budget alignment.</p>";
        return;
    }

    budgetKeys.forEach(cat => {
        const limit = state.budgets[cat];
        const spent = spentByCategory[cat] || 0;
        const overPercent = Math.round((spent / limit) * 100);
        
        let statusText = "";
        let classColor = "";
        if (spent > limit) {
            statusText = `Over by ${formatCurrency(spent - limit)}`;
            classColor = "text-rose";
        } else {
            statusText = `Remaining: ${formatCurrency(limit - spent)}`;
            classColor = "text-emerald";
        }

        const row = `
            <div class="report-category-item">
                <span><strong>${cat}</strong></span>
                <span class="${classColor}"><strong>${statusText}</strong> (${overPercent}%)</span>
            </div>
        `;
        container.insertAdjacentHTML("beforeend", row);
    });
}

function renderReportAgentEvaluation(earned, spent, savingsRate, spentByCategory) {
    const container = document.getElementById("report-agent-notes");
    
    let summaryText = "";
    let recommendations = [];

    if (spent > earned && earned > 0) {
        summaryText = `During this billing period, your finances finished in a <strong>deficit</strong>. Outflows exceeded inflows by <strong>${formatCurrency(spent - earned)}</strong>, leading to a negative savings rate. This represents a critical risk to your long-term capital goals. Immediate action is required to balance the leaks.`;
        recommendations.push("Implement an immediate freeze on luxury non-essential shopping until cash flow stabilizes.");
        recommendations.push("Establish automated savings sweeps that transfer 10% of salary immediately to an external account upon deposit.");
    } else if (earned === 0) {
        summaryText = "This statement does not reflect any earnings. Running expenses solely against capital buffers depletes reserves. Please record salary or side hustle items to form a balanced income ratio.";
        recommendations.push("Record your periodic income items to calculate a proper savings rate.");
    } else {
        summaryText = `This month finished with a <strong>surplus</strong> of <strong>${formatCurrency(earned - spent)}</strong>. You successfully saved <strong>${savingsRate}%</strong> of your gross revenue, demonstrating solid discipline.`;
        if (savingsRate >= 20) {
            summaryText += " You are meeting the benchmark target for wealth generation. Outstanding job!";
            recommendations.push("Direct your saved surplus into retirement or investment vehicles rather than letting it sit in low-interest checking accounts.");
        } else {
            summaryText += " However, you fell short of the industry-recommended 20% savings margin. Let's aim to tighten discretionary limits next month.";
            recommendations.push("Configure category budgets for your top discretionary expenses to suppress leaking.");
        }
    }

    let topCat = "None";
    let topAmt = 0;
    Object.keys(spentByCategory).forEach(cat => {
        if (spentByCategory[cat] > topAmt) {
            topAmt = spentByCategory[cat];
            topCat = cat;
        }
    });

    if (topCat !== "None" && spent > 0) {
        const pct = Math.round((topAmt / spent) * 100);
        summaryText += ` Your largest cost contributor was <strong>${topCat}</strong>, accounting for <strong>${pct}%</strong> of your entire expenditures.`;
        
        if (topCat === "Food & Dining") {
            recommendations.push("Meal planning and cutting back on delivery orders. Food and dining out is your largest leakage vector.");
        } else if (topCat === "Shopping") {
            recommendations.push("Unsubscribe from marketing emails to lower shopping temptations.");
        }
    }

    if (recommendations.length < 3) {
        recommendations.push("Conduct a subscription audit: cancel any active recurring billing items you did not use this month.");
    }

    let finalHTML = `<p>${summaryText}</p><ul>`;
    recommendations.forEach(rec => {
        finalHTML += `<li>${rec}</li>`;
    });
    finalHTML += `</ul>`;

    container.innerHTML = finalHTML;
}

// ----------------------------------------------------
// DATA BACKUP & RESTORE (Export/Import JSON)
// ----------------------------------------------------
function initializeBackupRestore() {
    const exportBtn = document.getElementById("export-data-btn");
    const importBtn = document.getElementById("import-data-btn");
    const fileInput = document.getElementById("import-file-input");

    exportBtn.addEventListener("click", () => {
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state, null, 2));
        const downloadAnchor = document.createElement('a');
        downloadAnchor.setAttribute("href", dataStr);
        downloadAnchor.setAttribute("download", `finley_finance_backup_${new Date().toISOString().split('T')[0]}.json`);
        document.body.appendChild(downloadAnchor);
        downloadAnchor.click();
        downloadAnchor.remove();
        gainXP(20, "Financial Data Export Backup");
    });

    importBtn.addEventListener("click", () => {
        fileInput.click();
    });

    fileInput.addEventListener("change", (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = function(evt) {
            try {
                const parsed = JSON.parse(evt.target.result);
                if (parsed.transactions && Array.isArray(parsed.transactions)) {
                    state = parsed;
                    saveData();
                    alert("Financial data imported successfully!");
                    
                    const activeNav = document.querySelector(".sidebar-nav .nav-item.active");
                    const activeTab = activeNav ? activeNav.getAttribute("data-tab") : "dashboard";
                    switchTab(activeTab);
                    updateUI();
                } else {
                    alert("Invalid file format. Backup file must contain transactions logs.");
                }
            } catch (err) {
                alert("Error reading backup file: " + err.message);
            }
        };
        reader.readAsText(file);
    });
}

// ----------------------------------------------------
// UI Formatters & Helper Utilities
// ----------------------------------------------------
function formatCurrency(num) {
    // Configured for Indian Rupee formats (Lakhs and Crores grouping)
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 2
    }).format(num);
}

function formatDate(dateString) {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    const dateObj = new Date(dateString);
    return dateObj.toLocaleDateString(undefined, options);
}

function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
        tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag] || tag)
    );
}
