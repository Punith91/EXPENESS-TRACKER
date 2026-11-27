let expenses = JSON.parse(localStorage.getItem("expenses")) || [];

const form = document.getElementById("expense-form");
const list = document.getElementById("expense-list");

/* ADD EXPENSE */
form.addEventListener("submit", function (e) {
    e.preventDefault();

    const name = document.getElementById("expense-name").value;
    const amount = document.getElementById("expense-amount").value;
    const category = document.getElementById("expense-category").value;
    const date = document.getElementById("expense-date").value;

    const expense = { name, amount, category, date };

    expenses.push(expense);
    localStorage.setItem("expenses", JSON.stringify(expenses));

    form.reset();
    displayExpenses();
});

/* DISPLAY EXPENSES */
function displayExpenses() {
    list.innerHTML = "";
    let total = 0;

    expenses.forEach((exp, index) => {
        total += Number(exp.amount);

        list.innerHTML += `
        <tr>
            <td>${exp.name}</td>
            <td>₹${exp.amount}</td>
            <td>${exp.category}</td>
            <td>${exp.date}</td>
            <td>
                <button onclick="deleteExpense(${index})">Delete</button>
            </td>
        </tr>`;
    });

    document.getElementById("total-amount").innerText = total;

    updateDashboard();
    updateMonthly();   // ✅ added
    renderChart();     // ✅ added
}

/* DELETE EXPENSE */
function deleteExpense(index) {
    expenses.splice(index, 1);
    localStorage.setItem("expenses", JSON.stringify(expenses));
    displayExpenses();
}

/* DASHBOARD */
function updateDashboard() {
    let total = 0;
    let categoryCount = {};

    expenses.forEach(exp => {
        total += Number(exp.amount);
        categoryCount[exp.category] =
            (categoryCount[exp.category] || 0) + 1;
    });

    document.getElementById("dashboard-total").innerText = "₹" + total;
    document.getElementById("dashboard-count").innerText = expenses.length;

    let topCategory = "-";
    let max = 0;

    for (let cat in categoryCount) {
        if (categoryCount[cat] > max) {
            max = categoryCount[cat];
            topCategory = cat;
        }
    }

    document.getElementById("dashboard-category").innerText = topCategory;
}

/* MONTHLY REPORT */
function updateMonthly() {
    let currentMonth = new Date().getMonth();
    let total = 0;

    expenses.forEach(exp => {
        let expMonth = new Date(exp.date).getMonth();
        if (expMonth === currentMonth) {
            total += Number(exp.amount);
        }
    });

    document.getElementById("monthly-total").innerText = total;
}

/* CHART */
let chart;
let chartType = "pie";

function renderChart() {
    let dataMap = {};

    expenses.forEach(exp => {
        dataMap[exp.category] =
            (dataMap[exp.category] || 0) + Number(exp.amount);
    });

    const ctx = document.getElementById("expenseChart");

    if (!ctx) return; // safety check

    if (chart) chart.destroy();

    chart = new Chart(ctx, {
        type: chartType,
        data: {
            labels: Object.keys(dataMap),
            datasets: [{
                label: "Expenses",
                data: Object.values(dataMap)
            }]
        }
    });
}

/* CHART TOGGLE */
const toggleBtn = document.getElementById("chart-toggle");

if (toggleBtn) {
    toggleBtn.onclick = () => {
        chartType = chartType === "pie" ? "bar" : "pie";

        toggleBtn.innerText =
            chartType === "pie"
                ? "Switch to Bar Chart"
                : "Switch to Pie Chart";

        renderChart();
    };
}

/* DARK MODE */
const darkBtn = document.getElementById("dark-toggle");

if (darkBtn) {
    darkBtn.onclick = () => {
        document.body.classList.toggle("dark");
    };
}

/* INITIAL LOAD */
displayExpenses();