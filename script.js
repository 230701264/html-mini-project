// State Objects to hold the application data
let eventData = {
    name: '',
    type: '',
    date: '',
    time: '',
    venue: '',
    guests: '',
    notes: ''
};

let guestsList = [];
let tasksList = [];
let budgetList = [];

// DOM Elements
const eventForm = document.getElementById('event-form');
const guestForm = document.getElementById('guest-form');
const taskForm = document.getElementById('task-form');
const budgetForm = document.getElementById('budget-form');

// Initialization when the DOM is fully loaded
document.addEventListener('DOMContentLoaded', () => {
    loadData();
    renderAll();
    setupEventListeners();
});

// Setup Event Listeners for forms
function setupEventListeners() {
    // Event Details Form Submission
    eventForm.addEventListener('submit', (e) => {
        e.preventDefault();
        saveEventDetails();
    });

    // Guest Manager Form Submission
    guestForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const nameInput = document.getElementById('guest-name');
        const roleInput = document.getElementById('guest-role');
        
        const guest = {
            id: Date.now().toString(),
            name: nameInput.value.trim(),
            role: roleInput.value.trim()
        };
        
        guestsList.push(guest);
        saveToLocalStorage('guestsList', guestsList);
        
        // Reset inputs
        nameInput.value = '';
        roleInput.value = '';
        
        renderGuests();
        updateSummary();
    });

    // Task Planner Form Submission
    taskForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const taskInput = document.getElementById('task-name');
        
        const task = {
            id: Date.now().toString(),
            name: taskInput.value.trim(),
            completed: false
        };
        
        tasksList.push(task);
        saveToLocalStorage('tasksList', tasksList);
        
        // Reset input
        taskInput.value = '';
        
        renderTasks();
        updateSummary();
    });

    // Budget Planner Form Submission
    budgetForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const itemInput = document.getElementById('budget-item');
        const amountInput = document.getElementById('budget-amount');
        
        const budgetItem = {
            id: Date.now().toString(),
            name: itemInput.value.trim(),
            amount: parseFloat(amountInput.value)
        };
        
        budgetList.push(budgetItem);
        saveToLocalStorage('budgetList', budgetList);
        
        // Reset inputs
        itemInput.value = '';
        amountInput.value = '';
        
        renderBudget();
        updateSummary();
    });

    // Update countdown every second
    setInterval(updateCountdown, 1000);
}

// Save Event Details
function saveEventDetails() {
    eventData = {
        name: document.getElementById('event-name').value,
        type: document.getElementById('event-type').value,
        date: document.getElementById('event-date').value,
        time: document.getElementById('event-time').value,
        venue: document.getElementById('event-venue').value,
        guests: document.getElementById('event-guests').value,
        notes: document.getElementById('event-notes').value
    };
    
    saveToLocalStorage('eventData', eventData);
    
    // Provide feedback to user
    const btn = eventForm.querySelector('button[type="submit"]');
    const originalText = btn.innerHTML;
    btn.innerHTML = '<i class="fa-solid fa-check"></i> Saved!';
    btn.style.backgroundColor = 'var(--secondary)';
    
    setTimeout(() => {
        btn.innerHTML = originalText;
        btn.style.backgroundColor = '';
    }, 2000);

    updateSummary();
}

// Load Data from Local Storage
function loadData() {
    const savedEvent = localStorage.getItem('eventData');
    if (savedEvent) {
        eventData = JSON.parse(savedEvent);
        // Populate the event details form
        document.getElementById('event-name').value = eventData.name || '';
        document.getElementById('event-type').value = eventData.type || '';
        document.getElementById('event-date').value = eventData.date || '';
        document.getElementById('event-time').value = eventData.time || '';
        document.getElementById('event-venue').value = eventData.venue || '';
        document.getElementById('event-guests').value = eventData.guests || '';
        document.getElementById('event-notes').value = eventData.notes || '';
    }

    guestsList = JSON.parse(localStorage.getItem('guestsList')) || [];
    tasksList = JSON.parse(localStorage.getItem('tasksList')) || [];
    budgetList = JSON.parse(localStorage.getItem('budgetList')) || [];
}

// Utility Function: Save to Local Storage
function saveToLocalStorage(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

// Master Render Function
function renderAll() {
    renderGuests();
    renderTasks();
    renderBudget();
    updateSummary();
}

// Render Guests List
function renderGuests() {
    const guestListEl = document.getElementById('guest-list');
    guestListEl.innerHTML = '';
    
    if(guestsList.length === 0) {
        guestListEl.innerHTML = '<li class="item-subtitle" style="justify-content:center;">No guests added yet.</li>';
        return;
    }

    guestsList.forEach(guest => {
        const li = document.createElement('li');
        li.innerHTML = `
            <div class="item-content">
                <span class="item-title">${guest.name}</span>
                <span class="item-subtitle">${guest.role}</span>
            </div>
            <div class="item-actions">
                <button type="button" class="btn-icon" onclick="deleteGuest('${guest.id}')" title="Remove Guest">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </div>
        `;
        guestListEl.appendChild(li);
    });
}

// Render Tasks List
function renderTasks() {
    const taskListEl = document.getElementById('task-list');
    taskListEl.innerHTML = '';

    if(tasksList.length === 0) {
        taskListEl.innerHTML = '<li class="item-subtitle" style="justify-content:center;">No tasks added yet.</li>';
        return;
    }

    tasksList.forEach(task => {
        const li = document.createElement('li');
        // Visually differentiate completed tasks
        if (task.completed) li.classList.add('task-completed');
        
        li.innerHTML = `
            <div class="item-content">
                <span class="item-title">${task.name}</span>
            </div>
            <div class="item-actions">
                <button type="button" class="btn-icon complete" onclick="toggleTask('${task.id}')" title="Mark ${task.completed ? 'Incomplete' : 'Complete'}">
                    <i class="fa-solid ${task.completed ? 'fa-rotate-left' : 'fa-check'}"></i>
                </button>
                <button type="button" class="btn-icon" onclick="deleteTask('${task.id}')" title="Delete Task">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </div>
        `;
        taskListEl.appendChild(li);
    });
}

// Render Budget List
function renderBudget() {
    const budgetListEl = document.getElementById('budget-list');
    budgetListEl.innerHTML = '';
    
    let total = 0;

    if(budgetList.length === 0) {
        budgetListEl.innerHTML = '<li class="item-subtitle" style="justify-content:center;">No budget items added yet.</li>';
    } else {
        budgetList.forEach(item => {
            total += item.amount;
            const li = document.createElement('li');
            li.innerHTML = `
                <div class="item-content">
                    <span class="item-title">${item.name}</span>
                </div>
                <div class="item-content" style="align-items: flex-end; gap: 0.5rem; flex-direction: row;">
                    <span class="item-title">₹${item.amount.toFixed(2)}</span>
                    <button type="button" class="btn-icon" onclick="deleteBudget('${item.id}')" title="Delete Item">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </div>
            `;
            budgetListEl.appendChild(li);
        });
    }

    // Update total amount display
    document.getElementById('budget-total-amount').textContent = total.toFixed(2);
}

// --- Deletion and Toggle Functions (Exposed to window for inline onclick attributes) ---

window.deleteGuest = function(id) {
    guestsList = guestsList.filter(g => g.id !== id);
    saveToLocalStorage('guestsList', guestsList);
    renderGuests();
    updateSummary();
}

window.deleteTask = function(id) {
    tasksList = tasksList.filter(t => t.id !== id);
    saveToLocalStorage('tasksList', tasksList);
    renderTasks();
    updateSummary();
}

window.toggleTask = function(id) {
    const task = tasksList.find(t => t.id === id);
    if(task) {
        task.completed = !task.completed;
        saveToLocalStorage('tasksList', tasksList);
        renderTasks();
        updateSummary();
    }
}

window.deleteBudget = function(id) {
    budgetList = budgetList.filter(b => b.id !== id);
    saveToLocalStorage('budgetList', budgetList);
    renderBudget();
    updateSummary();
}

// --- Event Summary and Countdown Logic ---

// Update Summary Section UI
function updateSummary() {
    // 1. Basic Info
    const nameEl = document.getElementById('summary-name');
    nameEl.textContent = eventData.name || 'Not Set';
    nameEl.className = eventData.name ? 'value' : 'value text-muted';
    
    const typeEl = document.getElementById('summary-type');
    typeEl.textContent = eventData.type || 'Not Set';
    typeEl.className = eventData.type ? 'value' : 'value text-muted';
    
    const datetimeStr = (eventData.date && eventData.time) ? `${eventData.date} at ${eventData.time}` : 'Not Set';
    const dtEl = document.getElementById('summary-datetime');
    dtEl.textContent = datetimeStr;
    dtEl.className = (eventData.date && eventData.time) ? 'value' : 'value text-muted';

    const venueEl = document.getElementById('summary-venue');
    venueEl.textContent = eventData.venue || 'Not Set';
    venueEl.className = eventData.venue ? 'value' : 'value text-muted';

    // 2. Statistics
    document.getElementById('stat-guests').textContent = guestsList.length;
    
    const pendingTasks = tasksList.filter(t => !t.completed).length;
    document.getElementById('stat-tasks').textContent = pendingTasks;
    
    const totalBudget = budgetList.reduce((sum, item) => sum + item.amount, 0);
    document.getElementById('stat-budget').textContent = `₹${totalBudget.toFixed(2)}`;

    // 3. Immediately trigger countdown update
    updateCountdown();
}

// Countdown Calculation
function updateCountdown() {
    const daysEl = document.getElementById('days');
    const hoursEl = document.getElementById('hours');
    const minutesEl = document.getElementById('minutes');

    if (!eventData.date) {
        daysEl.textContent = '00';
        hoursEl.textContent = '00';
        minutesEl.textContent = '00';
        return;
    }

    // Default time to 00:00 if not provided
    const timeStr = eventData.time || '00:00';
    const targetDate = new Date(`${eventData.date}T${timeStr}`);
    const now = new Date();
    const diff = targetDate - now;

    // If event passed or happens right now
    if (diff <= 0) {
        daysEl.textContent = '00';
        hoursEl.textContent = '00';
        minutesEl.textContent = '00';
        return;
    }

    // Time calculations
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / 1000 / 60) % 60);

    // Update DOM with padded zeros
    daysEl.textContent = days.toString().padStart(2, '0');
    hoursEl.textContent = hours.toString().padStart(2, '0');
    minutesEl.textContent = minutes.toString().padStart(2, '0');
}
