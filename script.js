const openModalButton = document.getElementById('open-task-modal');
const closeModalButtons = document.querySelectorAll('.close-modal');
const taskModal = document.getElementById('task-modal');
const taskForm = document.getElementById('task-form');
const taskTitleInput = document.getElementById('task-title');
const taskDescriptionInput = document.getElementById('task-description');
const columns = document.querySelectorAll('.task-column');
let draggedTask = null;

function updateCounts() {
  columns.forEach(column => {
    const countElement = column.querySelector('.count');
    const taskCount = column.querySelectorAll('.task-card').length;
    if (countElement) {
      countElement.textContent = `Count = ${taskCount}`;
    }
  });
}

function createTaskCard(title, description) {
  const taskId = `task-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const card = document.createElement('div');
  card.className = 'task-card';
  card.draggable = true;
  card.dataset.task = taskId;
  card.innerHTML = `
    <div class="task-content">
      <h2>${title}</h2>
      <p>${description}</p>
    </div>
    <button class="delete-task">Delete</button>
  `;

  card.addEventListener('dragstart', handleDragStart);
  card.addEventListener('dragend', handleDragEnd);
  card.querySelector('.delete-task').addEventListener('click', () => {
    card.remove();
    updateCounts();
  });

  return card;
}

function openModal() {
  taskModal.classList.remove('hidden');
  taskTitleInput.focus();
}

function closeModal() {
  taskModal.classList.add('hidden');
  taskForm.reset();
}

function handleDragStart(event) {
  draggedTask = event.currentTarget;
  event.dataTransfer.effectAllowed = 'move';
  event.dataTransfer.setData('text/plain', draggedTask.dataset.task);
  draggedTask.classList.add('dragging');
}

function handleDragEnd(event) {
  event.currentTarget.classList.remove('dragging');
  columns.forEach(column => column.classList.remove('drag-over'));
}

function handleDragOver(event) {
  event.preventDefault();
  event.currentTarget.classList.add('drag-over');
}

function handleDragLeave(event) {
  event.currentTarget.classList.remove('drag-over');
}

function handleDrop(event) {
  event.preventDefault();
  const column = event.currentTarget;
  const taskId = event.dataTransfer.getData('text/plain');
  const taskCard = document.querySelector(`[data-task="${taskId}"]`);

  if (taskCard && taskCard.closest('.task-column') !== column) {
    column.appendChild(taskCard);
    updateCounts();
  }
  column.classList.remove('drag-over');
}

function attachColumnListeners() {
  columns.forEach(column => {
    column.addEventListener('dragover', handleDragOver);
    column.addEventListener('dragenter', handleDragOver);
    column.addEventListener('dragleave', handleDragLeave);
    column.addEventListener('drop', handleDrop);
  });
}

function attachExistingTaskListeners() {
  const existingCards = document.querySelectorAll('.task-card');
  existingCards.forEach(card => {
    card.addEventListener('dragstart', handleDragStart);
    card.addEventListener('dragend', handleDragEnd);
    const deleteButton = card.querySelector('.delete-task');
    if (deleteButton) {
      deleteButton.addEventListener('click', () => {
        card.remove();
        updateCounts();
      });
    }
  });
}

openModalButton.addEventListener('click', openModal);
closeModalButtons.forEach(button => button.addEventListener('click', closeModal));

taskForm.addEventListener('submit', event => {
  event.preventDefault();

  const title = taskTitleInput.value.trim();
  const description = taskDescriptionInput.value.trim();

  if (!title) {
    taskTitleInput.focus();
    return;
  }

  const todoColumn = document.querySelector('.task-column[data-column="todo"]');
  const card = createTaskCard(title, description || 'No description');
  todoColumn.appendChild(card);

  updateCounts();
  closeModal();
});

attachColumnListeners();
attachExistingTaskListeners();
updateCounts();
