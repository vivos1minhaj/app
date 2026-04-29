let tasks = [];
let currentFilter = 'all';

async function fetchTasks() {
    const response = await fetch('/tasks');
    tasks = await response.json();

    renderTasks();
    updateStats();
}

async function addTask() {
    const text = document.getElementById('taskInput').value;
    const priority = document.getElementById('priorityInput').value;
    const dueDate = document.getElementById('dueDateInput').value;

    if (!text.trim()) {
        alert('Please enter task');
        return;
    }

    await fetch('/tasks', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            text,
            priority,
            due_date: dueDate
        })
    });

    document.getElementById('taskInput').value = '';

    fetchTasks();
}

function setFilter(filter) {
    currentFilter = filter;
    renderTasks();
}

function renderTasks() {
    const taskList = document.getElementById('taskList');
    const searchValue = document.getElementById('searchInput').value.toLowerCase();

    taskList.innerHTML = '';

    let filteredTasks = tasks.filter(task => {

        const matchesSearch = task.text.toLowerCase().includes(searchValue);

        if (currentFilter === 'active') {
            return !task.completed && matchesSearch;
        }

        if (currentFilter === 'done') {
            return task.completed && matchesSearch;
        }

        return matchesSearch;
    });

    filteredTasks.forEach(task => {

        const li = document.createElement('li');
        li.className = 'task-item';

        li.innerHTML = `
            <div class="task-left">

                <input type="checkbox" ${task.completed ? 'checked' : ''}>

                <div>
                    <div class="task-text ${task.completed ? 'completed' : ''}">
                        ${task.text}
                    </div>

                    <small>
                        Due: ${task.due_date || 'No date'}
                    </small>
                </div>

                <span class="priority ${task.priority.toLowerCase()}">
                    ${task.priority}
                </span>
            </div>

            <div class="task-actions">
                <button class="delete-btn">Delete</button>
            </div>
        `;

        const checkbox = li.querySelector('input');
        checkbox.addEventListener('change', () => toggleComplete(task));

        const deleteBtn = li.querySelector('.delete-btn');
        deleteBtn.addEventListener('click', () => deleteTask(task.id));

        const textDiv = li.querySelector('.task-text');

        textDiv.addEventListener('dblclick', () => {
            const newText = prompt('Edit task', task.text);

            if (newText) {
                task.text = newText;
                updateTask(task);
            }
        });

        taskList.appendChild(li);
    });
}

async function toggleComplete(task) {
    task.completed = task.completed ? 0 : 1;
    await updateTask(task);
}

async function updateTask(task) {
    await fetch(`/tasks/${task.id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(task)
    });

    fetchTasks();
}

async function deleteTask(id) {
    await fetch(`/tasks/${id}`, {
        method: 'DELETE'
    });

    fetchTasks();
}

async function clearCompleted() {
    await fetch('/clear-completed', {
        method: 'DELETE'
    });

    fetchTasks();
}

function updateStats() {

    const total = tasks.length;
    const done = tasks.filter(t => t.completed).length;
    const active = total - done;
    const high = tasks.filter(t => t.priority === 'High').length;

    document.getElementById('totalCount').innerText = total;
    document.getElementById('activeCount').innerText = active;
    document.getElementById('doneCount').innerText = done;
    document.getElementById('highCount').innerText = high;

    const progress = total === 0 ? 0 : (done / total) * 100;

    document.getElementById('progressBar').style.width = `${progress}%`;
}


document.getElementById('searchInput').addEventListener('input', renderTasks);

fetchTasks();