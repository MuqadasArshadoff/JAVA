class KanbanBoard {
  constructor() {
    this.tasks = {
      todo: [],
      doing: [],
      done: [],
    }
    this.taskIdCounter = 1
    this.draggedTask = null
    this.init()
  }

  init() {
    this.loadTasks()
    this.setupEventListeners()
    this.setupDragAndDrop()
    this.updateTaskCounts()
  }

  setupEventListeners() {
    // Add task buttons
    document.getElementById("todo-add").addEventListener("click", () => this.addTask("todo"))
    document.getElementById("doing-add").addEventListener("click", () => this.addTask("doing"))
    document.getElementById("done-add").addEventListener("click", () => this.addTask("done"))

    // Enter key for inputs
    document.getElementById("todo-input").addEventListener("keypress", (e) => {
      if (e.key === "Enter") this.addTask("todo")
    })
    document.getElementById("doing-input").addEventListener("keypress", (e) => {
      if (e.key === "Enter") this.addTask("doing")
    })
    document.getElementById("done-input").addEventListener("keypress", (e) => {
      if (e.key === "Enter") this.addTask("done")
    })
  }

  addTask(column) {
    const input = document.getElementById(`${column}-input`)
    const text = input.value.trim()
    if (!text) return

    const task = {
      id: this.taskIdCounter++,
      text: text,
      createdAt: new Date().toISOString(),
    }

    this.tasks[column].push(task)
    input.value = ""

    this.renderTasks()
    this.saveTasks()
    this.updateTaskCounts()

    // Add animation
    const taskElement = document.querySelector(`[data-task-id="${task.id}"]`)
    if (taskElement) {
      taskElement.classList.add("task-enter")
    }
  }

  deleteTask(taskId, column) {
    this.tasks[column] = this.tasks[column].filter((task) => task.id !== taskId)
    this.renderTasks()
    this.saveTasks()
    this.updateTaskCounts()
  }

  // 🔹 New method: start editing a task
  startEditTask(taskId, column) {
    const task = this.tasks[column].find((t) => t.id === taskId)
    if (!task) return

    const container = document.querySelector(`[data-task-id="${taskId}"] .task-content`)
    container.innerHTML = `
      <input type="text" class="edit-input border rounded px-2 py-1 w-full text-sm" value="${this.escapeHtml(task.text)}" />
      <div class="flex justify-end space-x-2 mt-1">
        <button class="save-edit px-2 py-1 bg-green-500 text-white rounded text-xs" onclick="kanban.updateTask(${taskId}, '${column}')">Save</button>
        <button class="cancel-edit px-2 py-1 bg-gray-400 text-white rounded text-xs" onclick="kanban.renderTasks()">Cancel</button>
      </div>
    `
  }

  // 🔹 New method: update the task text
  updateTask(taskId, column) {
    const input = document.querySelector(`[data-task-id="${taskId}"] .edit-input`)
    const newText = input.value.trim()
    if (!newText) return

    const task = this.tasks[column].find((t) => t.id === taskId)
    if (task) {
      task.text = newText
      this.saveTasks()
      this.renderTasks()
    }
  }

  renderTasks() {
    ;["todo", "doing", "done"].forEach((column) => {
      const container = document.getElementById(`${column}-tasks`)
      container.innerHTML = ""

      this.tasks[column].forEach((task) => {
        const taskElement = this.createTaskElement(task, column)
        container.appendChild(taskElement)
      })
    })
  }

  createTaskElement(task, column) {
    const taskDiv = document.createElement("div")
    taskDiv.className = "task"
    taskDiv.draggable = true
    taskDiv.dataset.taskId = task.id
    taskDiv.dataset.column = column

    taskDiv.innerHTML = `
      <div class="task-content">
        <p class="text-sm font-medium text-slate-900 mb-2">${this.escapeHtml(task.text)}</p>
        <div class="flex items-center justify-between space-x-2">
          <span class="text-xs text-slate-500">
            ${new Date(task.createdAt).toLocaleDateString()}
          </span>
          <div class="flex space-x-1">
            <button class="edit-task text-blue-500" onclick="kanban.startEditTask(${task.id}, '${column}')">✏️</button>
            <button class="delete-task text-red-500" onclick="kanban.deleteTask(${task.id}, '${column}')">❌</button>
          </div>
        </div>
      </div>
    `

    return taskDiv
  }
    // 🔹 Edit task (with only ✅ button)
  startEditTask(taskId, column) {
    const task = this.tasks[column].find((t) => t.id === taskId)
    if (!task) return

    const container = document.querySelector(`[data-task-id="${taskId}"] .task-content`)
    container.innerHTML = `
      <div class="flex items-center space-x-2">
        <input 
          type="text" 
          class="edit-input border rounded px-2 py-1 w-full text-sm" 
          value="${this.escapeHtml(task.text)}"
          onkeypress="if(event.key==='Enter'){kanban.updateTask(${taskId}, '${column}')}" 
        />
        <button 
          class="save-edit text-green-500 text-lg" 
          onclick="kanban.updateTask(${taskId}, '${column}')"
        >✅</button>
      </div>
    `
  }

  // 🔹 Update the task text
  updateTask(taskId, column) {
    const input = document.querySelector(`[data-task-id="${taskId}"] .edit-input`)
    const newText = input.value.trim()
    if (!newText) return

    const task = this.tasks[column].find((t) => t.id === taskId)
    if (task) {
      task.text = newText
      this.saveTasks()
      this.renderTasks()
    }
  }


  setupDragAndDrop() {
    ;["todo", "doing", "done"].forEach((column) => {
      const container = document.getElementById(`${column}-tasks`)

      container.addEventListener("dragover", (e) => {
        e.preventDefault()
        container.classList.add("drag-over")
      })

      container.addEventListener("dragleave", (e) => {
        if (!container.contains(e.relatedTarget)) {
          container.classList.remove("drag-over")
        }
      })

      container.addEventListener("drop", (e) => {
        e.preventDefault()
        container.classList.remove("drag-over")
        this.handleDrop(e, column)
      })
    })

    document.addEventListener("dragstart", (e) => {
      if (e.target.classList.contains("task")) {
        this.draggedTask = {
          id: Number.parseInt(e.target.dataset.taskId),
          column: e.target.dataset.column,
        }
        e.target.classList.add("dragging")
      }
    })

    document.addEventListener("dragend", (e) => {
      if (e.target.classList.contains("task")) {
        e.target.classList.remove("dragging")
        this.draggedTask = null
      }
    })
  }

  handleDrop(e, targetColumn) {
    if (!this.draggedTask) return
    const { id, column: sourceColumn } = this.draggedTask
    if (sourceColumn === targetColumn) return

    const taskIndex = this.tasks[sourceColumn].findIndex((task) => task.id === id)
    if (taskIndex === -1) return

    const task = this.tasks[sourceColumn].splice(taskIndex, 1)[0]
    this.tasks[targetColumn].push(task)

    this.renderTasks()
    this.saveTasks()
    this.updateTaskCounts()

    document.getElementById(targetColumn).classList.add("pulse")
    setTimeout(() => {
      document.getElementById(targetColumn).classList.remove("pulse")
    }, 200)
  }

  updateTaskCounts() {
    document.getElementById("todo-count").textContent = this.tasks.todo.length
    document.getElementById("doing-count").textContent = this.tasks.doing.length
    document.getElementById("done-count").textContent = this.tasks.done.length
  }

  saveTasks() {
    localStorage.setItem("kanban-tasks", JSON.stringify(this.tasks))
    localStorage.setItem("kanban-counter", this.taskIdCounter.toString())
  }

  loadTasks() {
    const savedTasks = localStorage.getItem("kanban-tasks")
    const savedCounter = localStorage.getItem("kanban-counter")

    if (savedTasks) {
      this.tasks = JSON.parse(savedTasks)
    }
    if (savedCounter) {
      this.taskIdCounter = Number.parseInt(savedCounter)
    }

    this.renderTasks()
  }

  escapeHtml(text) {
    const div = document.createElement("div")
    div.textContent = text
    return div.innerHTML
  }
}

// Initialize the Kanban board
const kanban = new KanbanBoard()
window.kanban = kanban
