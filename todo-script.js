// DOM Elements
const todoInput = document.getElementById('todoInput');
const addBtn = document.getElementById('addBtn');
const todoList = document.getElementById('todoList');
const filterBtns = document.querySelectorAll('.filter-btn');
const clearBtn = document.getElementById('clearBtn');
const totalTasksSpan = document.getElementById('totalTasks');
const completedTasksSpan = document.getElementById('completedTasks');
const emptyState = document.getElementById('emptyState');

// State
let todos = [];
let currentFilter = 'all';

// Local Storage Keys
const STORAGE_KEY = 'todos';
const FILTER_KEY = 'todoFilter';

// Initialize the app
function init() {
    loadTodos();
    loadFilter();
    renderTodos();
    setupEventListeners();
}

// Setup Event Listeners
function setupEventListeners() {
    addBtn.addEventListener('click', addTodo);
    todoInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTodo();
        }
    });

    filterBtns.forEach((btn) => {
        btn.addEventListener('click', (e) => {
            setFilter(e.target.dataset.filter);
        });
    });

    clearBtn.addEventListener('click', clearCompletedTodos);
}

// Add a new to-do
function addTodo() {
    const text = todoInput.value.trim();

    if (text === '') {
        todoInput.focus();
        return;
    }

    const todo = {
        id: Date.now(),
        text: text,
        completed: false,
        priority: 'medium',
        createdAt: new Date().toLocaleString()
    };

    todos.unshift(todo);
    saveTodos();
    renderTodos();
    todoInput.value = '';
    todoInput.focus();
}

// Delete a to-do
function deleteTodo(id) {
    todos = todos.filter((todo) => todo.id !== id);
    saveTodos();
    renderTodos();
}

// Toggle to-do completion
function toggleTodo(id) {
    const todo = todos.find((t) => t.id === id);
    if (todo) {
        todo.completed = !todo.completed;
        saveTodos();
        renderTodos();
    }
}

// Set filter
function setFilter(filter) {
    currentFilter = filter;
    localStorage.setItem(FILTER_KEY, filter);

    filterBtns.forEach((btn) => {
        btn.classList.remove('active');
        if (btn.dataset.filter === filter) {
            btn.classList.add('active');
        }
    });

    renderTodos();
}

// Clear completed to-dos
function clearCompletedTodos() {
    if (confirm('Are you sure you want to delete all completed tasks?')) {
        todos = todos.filter((todo) => !todo.completed);
        saveTodos();
        renderTodos();
    }
}

// Filter todos based on current filter
function getFilteredTodos() {
    switch (currentFilter) {
        case 'active':
            return todos.filter((todo) => !todo.completed);
        case 'completed':
            return todos.filter((todo) => todo.completed);
        case 'all':
        default:
            return todos;
    }
}

// Render todos to the DOM
function renderTodos() {
    const filteredTodos = getFilteredTodos();

    // Clear the list
    todoList.innerHTML = '';

    if (filteredTodos.length === 0) {
        emptyState.classList.add('show');
        todoList.style.display = 'none';
    } else {
        emptyState.classList.remove('show');
        todoList.style.display = 'block';

        filteredTodos.forEach((todo) => {
            const li = document.createElement('li');
            li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
            li.innerHTML = `
                <input 
                    type="checkbox" 
                    class="checkbox" 
                    ${todo.completed ? 'checked' : ''}
                    aria-label="Mark task as ${todo.completed ? 'incomplete' : 'complete'}"
                >
                <span class="todo-text">${escapeHtml(todo.text)}</span>
                <span class="priority-badge ${todo.priority}">${todo.priority}</span>
                <button class="delete-btn" aria-label="Delete task">Delete</button>
            `;

            const checkbox = li.querySelector('.checkbox');
            checkbox.addEventListener('change', () => toggleTodo(todo.id));

            const deleteBtn = li.querySelector('.delete-btn');
            deleteBtn.addEventListener('click', () => deleteTodo(todo.id));

            todoList.appendChild(li);
        });
    }

    updateStats();
}

// Update statistics
function updateStats() {
    const total = todos.length;
    const completed = todos.filter((todo) => todo.completed).length;

    totalTasksSpan.textContent = `${total} ${total === 1 ? 'task' : 'tasks'}`;
    completedTasksSpan.textContent = `${completed} completed`;

    clearBtn.disabled = completed === 0;
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Save todos to local storage
function saveTodos() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

// Load todos from local storage
function loadTodos() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
        try {
            todos = JSON.parse(stored);
        } catch (e) {
            console.error('Failed to parse todos from storage:', e);
            todos = [];
        }
    }
}

// Load filter preference from local storage
function loadFilter() {
    const stored = localStorage.getItem(FILTER_KEY);
    if (stored) {
        currentFilter = stored;
        filterBtns.forEach((btn) => {
            btn.classList.remove('active');
            if (btn.dataset.filter === stored) {
                btn.classList.add('active');
            }
        });
    }
}

// Handle page unload to ensure data is saved
window.addEventListener('beforeunload', () => {
    saveTodos();
});

// Start the app
init();
