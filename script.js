document.addEventListener('DOMContentLoaded', () => {
    // Authentication Check
    const currentUser = JSON.parse(localStorage.getItem('nexus_current_user'));
    if (!currentUser) {
        window.location.href = 'signup.html';
        return; // Stop execution
    }

    // Update Profile UI
    const displayName = document.getElementById('display-name');
    if (displayName) displayName.textContent = currentUser.name;

    // Logout Logic
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            localStorage.removeItem('nexus_current_user');
            window.location.href = 'signup.html';
        });
    }

    // Initial Data
    const defaultTasks = [
        {
            id: 'task-1',
            title: 'Design Authentication Flow',
            description: 'Create wireframes and high-fidelity mockups for login and signup screens.',
            priority: 'high',
            status: 'todo',
            date: 'Oct 24'
        },
        {
            id: 'task-2',
            title: 'Setup Project Repository',
            description: 'Initialize Git, configure ESLint and Prettier, and set up the folder structure.',
            priority: 'medium',
            status: 'in-progress',
            date: 'Oct 25'
        },
        {
            id: 'task-3',
            title: 'Implement Dark Mode',
            description: 'Add CSS variables and toggle functionality for dark/light themes.',
            priority: 'low',
            status: 'done',
            date: 'Oct 23'
        }
    ];

    // State Management
    let tasks = JSON.parse(localStorage.getItem('nexus_tasks')) || defaultTasks;

    // DOM Elements
    const todoList = document.getElementById('todo-list');
    const inProgressList = document.getElementById('in-progress-list');
    const doneList = document.getElementById('done-list');
    
    const taskModal = document.getElementById('task-modal');
    const addTaskBtn = document.getElementById('add-task-btn');
    const closeModalBtn = document.getElementById('close-modal');
    const cancelBtn = document.getElementById('cancel-btn');
    const taskForm = document.getElementById('task-form');

    // Initialize Board
    function renderBoard() {
        todoList.innerHTML = '';
        inProgressList.innerHTML = '';
        doneList.innerHTML = '';

        let counts = { todo: 0, 'in-progress': 0, done: 0 };

        tasks.forEach(task => {
            const taskEl = createTaskElement(task);
            if (task.status === 'todo') {
                todoList.appendChild(taskEl);
                counts.todo++;
            } else if (task.status === 'in-progress') {
                inProgressList.appendChild(taskEl);
                counts['in-progress']++;
            } else if (task.status === 'done') {
                doneList.appendChild(taskEl);
                counts.done++;
            }
        });

        // Update counts
        document.querySelector('#todo .task-count').textContent = counts.todo;
        document.querySelector('#in-progress .task-count').textContent = counts['in-progress'];
        document.querySelector('#done .task-count').textContent = counts.done;

        saveTasks();
    }

    function createTaskElement(task) {
        const div = document.createElement('div');
        div.classList.add('task-card');
        div.setAttribute('draggable', 'true');
        div.dataset.id = task.id;

        const priorityLabel = task.priority.charAt(0).toUpperCase() + task.priority.slice(1);
        
        div.innerHTML = `
            <button class="delete-btn" onclick="deleteTask('${task.id}')">
                <i class="fa-solid fa-trash"></i>
            </button>
            <div class="task-labels">
                <span class="label label-priority-${task.priority}">${priorityLabel} Priority</span>
            </div>
            <h4 class="task-title">${task.title}</h4>
            ${task.description ? `<p class="task-desc">${task.description}</p>` : ''}
            <div class="task-footer">
                <div class="task-date"><i class="fa-regular fa-clock"></i> ${task.date}</div>
                <img src="https://i.pravatar.cc/100?img=${Math.floor(Math.random() * 50) + 1}" class="task-avatar" alt="Assignee">
            </div>
        `;

        // Drag and Drop Events
        div.addEventListener('dragstart', handleDragStart);
        div.addEventListener('dragend', handleDragEnd);

        return div;
    }

    // Modal Logic
    addTaskBtn.addEventListener('click', () => {
        taskModal.classList.add('active');
        document.getElementById('task-title').focus();
    });

    const closeModal = () => {
        taskModal.classList.remove('active');
        taskForm.reset();
    };

    closeModalBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);
    taskModal.addEventListener('click', (e) => {
        if(e.target === taskModal) closeModal();
    });

    // Add New Task
    taskForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const title = document.getElementById('task-title').value;
        const desc = document.getElementById('task-desc').value;
        const priority = document.getElementById('task-priority').value;
        
        const d = new Date();
        const dateStr = d.toLocaleString('default', { month: 'short' }) + ' ' + d.getDate();

        const newTask = {
            id: 'task-' + Date.now(),
            title: title,
            description: desc,
            priority: priority,
            status: 'todo',
            date: dateStr
        };

        tasks.push(newTask);
        renderBoard();
        closeModal();
    });

    // Delete Task (Exposed to Window for inline onclick)
    window.deleteTask = function(id) {
        tasks = tasks.filter(t => t.id !== id);
        renderBoard();
    };

    // Save to LocalStorage
    function saveTasks() {
        localStorage.setItem('nexus_tasks', JSON.stringify(tasks));
    }

    // Drag and Drop Logic
    let draggedTask = null;

    function handleDragStart(e) {
        draggedTask = this;
        setTimeout(() => this.classList.add('dragging'), 0);
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', this.dataset.id);
    }

    function handleDragEnd(e) {
        this.classList.remove('dragging');
        draggedTask = null;
    }

    const columns = document.querySelectorAll('.task-list');
    
    columns.forEach(column => {
        column.addEventListener('dragover', e => {
            e.preventDefault();
            const afterElement = getDragAfterElement(column, e.clientY);
            const currentTask = document.querySelector('.dragging');
            if (afterElement == null) {
                column.appendChild(currentTask);
            } else {
                column.insertBefore(currentTask, afterElement);
            }
        });

        column.addEventListener('drop', e => {
            e.preventDefault();
            if(!draggedTask) return;
            
            const taskId = draggedTask.dataset.id;
            const newStatus = column.parentElement.dataset.status;
            
            // Update state
            const taskIndex = tasks.findIndex(t => t.id === taskId);
            if(taskIndex > -1) {
                tasks[taskIndex].status = newStatus;
                saveTasks();
            }
            
            // Re-render to update counts
            renderBoard();
        });
    });

    function getDragAfterElement(container, y) {
        const draggableElements = [...container.querySelectorAll('.task-card:not(.dragging)')];

        return draggableElements.reduce((closest, child) => {
            const box = child.getBoundingClientRect();
            const offset = y - box.top - box.height / 2;
            if (offset < 0 && offset > closest.offset) {
                return { offset: offset, element: child };
            } else {
                return closest;
            }
        }, { offset: Number.NEGATIVE_INFINITY }).element;
    }

    // Initial Render
    renderBoard();
});
