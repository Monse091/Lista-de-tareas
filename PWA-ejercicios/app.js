// Lista de tareas javascript para una PWA

class TaskManager {
    constructor() {
        this.tasks = this.loadTasks();
        this.taskInput = document.getElementById('taskInput');
        this.addTaskBtn = document.getElementById('addTaskBtn');
        this.taskList = document.getElementById('taskList');
        this.taskCount = document.getElementById('taskCount');
        this.clearAllBtn = document.getElementById('clearAllBtn');
        this.emptyState = document.getElementById('emptyState');
        
        this.initEventListeners();
        this.renderTasks();
    }

    initEventListeners() {
        // Añadir tarea al hacer clic en el botón
        this.addTaskBtn.addEventListener('click', () => this.addTask());
        
        // Añadir tarea al presionar Enter
        this.taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.addTask();
            }
        });
        
        // Limpiar todas las tareas
        this.clearAllBtn.addEventListener('click', () => this.clearAllTasks());
    }

    addTask() {
        const taskText = this.taskInput.value.trim();
        
        if (taskText === '') {
            this.showNotification('Por favor, escribe una tarea', 'error');
            return;
        }

        const task = {
            id: Date.now(),
            text: taskText,
            completed: false,
            createdAt: new Date().toLocaleString()
        };

        this.tasks.unshift(task); // Añadir al principio
        this.saveTasks();
        this.renderTasks();
        this.taskInput.value = '';
        this.showNotification('Tarea añadida correctamente', 'success');
    }

    toggleTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            this.saveTasks();
            this.renderTasks();
        }
    }

    deleteTask(id) {
        this.tasks = this.tasks.filter(t => t.id !== id);
        this.saveTasks();
        this.renderTasks();
        this.showNotification('Tarea eliminada', 'info');
    }

    clearAllTasks() {
        if (this.tasks.length === 0) {
            this.showNotification('No hay tareas para eliminar', 'info');
            return;
        }
        
        if (confirm('¿Estás seguro de que quieres eliminar todas las tareas?')) {
            this.tasks = [];
            this.saveTasks();
            this.renderTasks();
            this.showNotification('Todas las tareas eliminadas', 'info');
        }
    }

    renderTasks() {
        this.taskList.innerHTML = '';
        
        if (this.tasks.length === 0) {
            this.emptyState.style.display = 'block';
            this.taskCount.textContent = '0 tareas';
            return;
        }
        
        this.emptyState.style.display = 'none';
        
        this.tasks.forEach(task => {
            const li = document.createElement('li');
            li.className = `task-item ${task.completed ? 'completed' : ''}`;
            
            li.innerHTML = `
                <div class="task-content">
                    <input type="checkbox" ${task.completed ? 'checked' : ''} 
                           onchange="taskManager.toggleTask(${task.id})">
                    <span class="task-text">${this.escapeHtml(task.text)}</span>
                    <small class="task-date">${task.createdAt}</small>
                </div>
                <button class="delete-btn" onclick="taskManager.deleteTask(${task.id})">
                    🗑️
                </button>
            `;
            
            this.taskList.appendChild(li);
        });
        
        const completedCount = this.tasks.filter(t => t.completed).length;
        this.taskCount.textContent = `${this.tasks.length} tareas (${completedCount} completadas)`;
    }

    loadTasks() {
        try {
            const saved = localStorage.getItem('pwa-tasks');
            return saved ? JSON.parse(saved) : [];
        } catch (error) {
            console.error('Error cargando tareas:', error);
            return [];
        }
    }

    saveTasks() {
        try {
            localStorage.setItem('pwa-tasks', JSON.stringify(this.tasks));
        } catch (error) {
            console.error('Error guardando tareas:', error);
            this.showNotification('Error al guardar las tareas', 'error');
        }
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    showNotification(message, type = 'info') {
        // Crear elemento de notificación
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        // Añadir al body
        document.body.appendChild(notification);
        
        // Mostrar con animación
        setTimeout(() => notification.classList.add('show'), 100);
        
        // Remover después de 3 segundos
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => document.body.removeChild(notification), 300);
        }, 3000);
    }
}

// Inicializar la aplicación cuando el DOM esté listo
let taskManager;
document.addEventListener('DOMContentLoaded', () => {
    taskManager = new TaskManager();
});