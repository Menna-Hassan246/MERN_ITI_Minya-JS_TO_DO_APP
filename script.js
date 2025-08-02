document.addEventListener('DOMContentLoaded', function() {
    const taskInput = document.getElementById('taskInput');
    const addTaskBtn = document.getElementById('addTaskBtn');
    const todoList = document.getElementById('todoList');
    const finishedList = document.getElementById('finishedList');
    
    loadTasks();
    
    addTaskBtn.addEventListener('click', addTask);
    taskInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            addTask();
        }
    });
    
    function addTask() {
        const taskText = taskInput.value.trim();
        if (taskText === '') return;
        
        const task = {
            id: Date.now(),
            text: taskText,
            completed: false
        };
        
        addTaskToUI(task);
        saveTask(task);
        taskInput.value = '';
    }
    
    function addTaskToUI(task, isFinished = false) {
        const li = document.createElement('li');
        li.className = 'task-item';
        li.dataset.id = task.id;
        
        if (task.completed) {
            li.classList.add('completed');
        }
        
        li.innerHTML = `
            <input type="checkbox" ${task.completed ? 'checked' : ''}>
            <span class="task-text">${task.text}</span>
            <div class="task-actions">
                <button class="edit-btn">Edit</button>
                <button class="delete-btn">Delete</button>
            </div>
        `;
        
        const targetList = task.completed ? finishedList : todoList;
        targetList.appendChild(li);
        
        const checkbox = li.querySelector('input[type="checkbox"]');
        const editBtn = li.querySelector('.edit-btn');
        const deleteBtn = li.querySelector('.delete-btn');
        
        checkbox.addEventListener('change', toggleTaskStatus);
        editBtn.addEventListener('click', editTask);
        deleteBtn.addEventListener('click', deleteTask);
    }
    
    function toggleTaskStatus(e) {
        const li = e.target.closest('.task-item');
        const taskId = parseInt(li.dataset.id);
        
        let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
        const taskIndex = tasks.findIndex(task => task.id === taskId);
        
        if (taskIndex !== -1) {
            tasks[taskIndex].completed = e.target.checked;
            localStorage.setItem('tasks', JSON.stringify(tasks));
            
            li.classList.toggle('completed');
            const targetList = e.target.checked ? finishedList : todoList;
            targetList.appendChild(li);
        }
    }
    
    function editTask(e) {
        const li = e.target.closest('.task-item');
        const taskText = li.querySelector('.task-text');
        const currentText = taskText.textContent;
        
        li.innerHTML = `
            <input type="text" class="edit-input" value="${currentText}">
            <button class="save-btn">Save</button>
        `;
        
        const input = li.querySelector('.edit-input');
        const saveBtn = li.querySelector('.save-btn');
        
        input.focus();
        
        saveBtn.addEventListener('click', () => saveEdit(li, input.value));
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                saveEdit(li, input.value);
            }
        });
    }
    
    function saveEdit(li, newText) {
        const taskId = parseInt(li.dataset.id);
        newText = newText.trim();
        
        if (newText === '') {
            deleteTask({ target: { closest: () => li } });
            return;
        }
        
        let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
        const taskIndex = tasks.findIndex(task => task.id === taskId);
        
        if (taskIndex !== -1) {
            tasks[taskIndex].text = newText;
            localStorage.setItem('tasks', JSON.stringify(tasks));
            
            const isCompleted = tasks[taskIndex].completed;
            
            li.innerHTML = `
                <input type="checkbox" ${isCompleted ? 'checked' : ''}>
                <span class="task-text">${newText}</span>
                <div class="task-actions">
                    <button class="edit-btn">Edit</button>
                    <button class="delete-btn">Delete</button>
                </div>
            `;
            
            const checkbox = li.querySelector('input[type="checkbox"]');
            const editBtn = li.querySelector('.edit-btn');
            const deleteBtn = li.querySelector('.delete-btn');
            
            checkbox.addEventListener('change', toggleTaskStatus);
            editBtn.addEventListener('click', editTask);
            deleteBtn.addEventListener('click', deleteTask);
            
            if (isCompleted) {
                li.classList.add('completed');
            } else {
                li.classList.remove('completed');
            }
        }
    }
    
    function deleteTask(e) {
        const li = e.target.closest('.task-item');
        const taskId = parseInt(li.dataset.id);
        
        let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
        tasks = tasks.filter(task => task.id !== taskId);
        localStorage.setItem('tasks', JSON.stringify(tasks));
        
        li.remove();
    }
    
    function loadTasks() {
        const tasks = JSON.parse(localStorage.getItem('tasks')) || [];
        tasks.forEach(task => addTaskToUI(task, task.completed));
    }
    
    function saveTask(task) {
        let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
        tasks.push(task);
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }
});