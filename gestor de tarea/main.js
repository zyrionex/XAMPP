document.addEventListener("DOMContentLoaded", async function () {
  flatpickr("#dueDate", {
    locale: "es",
    dateFormat: "d M Y",
    minDate: "today",
  });

  flatpickr("#reminderTime", {
    enableTime: true,
    noCalendar: true,
    dateFormat: "H:i",
    time_24hr: true,
  });

  flatpickr("#reservationDate", {
    locale: "es",
    dateFormat: "d M Y",
    minDate: "today",
  });

  flatpickr("#reservationTime", {
    enableTime: true,
    noCalendar: true,
    dateFormat: "H:i",
    time_24hr: true,
  });

  const taskModal = new bootstrap.Modal(document.getElementById("taskModal"));
  const deleteModal = new bootstrap.Modal(document.getElementById("deleteModal"));
  const reservationModal = new bootstrap.Modal(document.getElementById("reservationModal"));
  const deleteReservationModal = new bootstrap.Modal(document.getElementById("deleteReservationModal"));

  const db = new TaskDatabase();
  await db.init();

  let tasks = [];
  let reservations = [];
  let selectedTable = null;

  await loadTasks();
  await loadReservations();
  await db.cleanupOldReservations();

  document.getElementById("newTaskBtn").addEventListener("click", () => {
    document.getElementById("taskForm").reset();
    document.getElementById("taskId").value = "";
    document.getElementById("modalTitle").textContent = "Nueva Tarea";
    taskModal.show();
  });

  document.getElementById("newReservationBtn").addEventListener("click", () => {
    document.getElementById("reservationForm").reset();
    document.getElementById("reservationId").value = "";
    document.getElementById("reservationModalTitle").textContent = "Nueva Reserva de Mesa";
    selectedTable = null;
    renderTableGrid();
    reservationModal.show();
  });

  document.getElementById("saveTaskBtn").addEventListener("click", saveTask);
  document.getElementById("confirmDeleteBtn").addEventListener("click", confirmDeleteTask);
  document.getElementById("filterSelect").addEventListener("change", renderTasks);
  document.getElementById("sortSelect").addEventListener("change", renderTasks);
  document.getElementById("saveReservationBtn").addEventListener("click", saveReservation);
  document.getElementById("confirmDeleteReservationBtn").addEventListener("click", confirmDeleteReservation);
  document.getElementById("reservationFilter").addEventListener("change", renderReservations);

  setInterval(async () => {
    await loadReservations();
    renderReservations();
  }, 60000);
  async function saveTask() {
    const taskForm = document.getElementById("taskForm");

    if (!taskForm.checkValidity()) {
      taskForm.classList.add("was-validated");
      return;
    }

    const taskId = document.getElementById("taskId").value;
    const title = document.getElementById("taskTitle").value.trim();
    const description = document.getElementById("taskDescription").value.trim();
    const dueDate = document.getElementById("dueDate").value;
    const reminderTime = document.getElementById("reminderTime").value;

    const dueDateObj = new Date(`${dueDate} ${reminderTime}`);
    if (dueDateObj <= new Date()) {
      document.getElementById("dueDate").classList.add("is-invalid");
      return;
    }

    const taskData = {
      title,
      description,
      dueDate,
      reminderTime
    };

    try {
      if (taskId) {
        await db.updateTask(parseInt(taskId), taskData);
      } else {
        await db.addTask(taskData);
      }

      await loadTasks();
      renderTasks();
      taskModal.hide();
      taskForm.classList.remove("was-validated");
    } catch (error) {
      console.error('Error saving task:', error);
      alert('Error al guardar la tarea. Por favor intente nuevamente.');
    }
  }

  async function editTask(e) {
    const taskId = parseInt(e.target.getAttribute("data-task-id"));
    
    try {
      const task = await db.getTaskById(taskId);
      
      if (task) {
        document.getElementById("taskId").value = task.id;
        document.getElementById("taskTitle").value = task.title;
        document.getElementById("taskDescription").value = task.description || "";
        document.getElementById("dueDate").value = task.dueDate;
        document.getElementById("reminderTime").value = task.reminderTime;

        document.getElementById("modalTitle").textContent = "Editar Tarea";
        taskModal.show();
      }
    } catch (error) {
      console.error('Error loading task for edit:', error);
    }
  }

  function deleteTask(e) {
    const taskId = e.target.getAttribute("data-task-id");
    document.getElementById("deleteTaskId").value = taskId;
    deleteModal.show();
  }

  async function confirmDeleteTask() {
    const taskId = parseInt(document.getElementById("deleteTaskId").value);
    
    try {
      await db.deleteTask(taskId);
      await loadTasks();
      renderTasks();
      deleteModal.hide();
    } catch (error) {
      console.error('Error deleting task:', error);
      alert('Error al eliminar la tarea. Por favor intente nuevamente.');
    }
  }

  async function toggleTaskStatus(e) {
    const checkbox = e.target;
    const taskId = parseInt(checkbox.id.replace("task", ""));
    
    try {
      await db.updateTask(taskId, { completed: checkbox.checked });
      await loadTasks();
      renderTasks();
    } catch (error) {
      console.error('Error updating task status:', error);
      checkbox.checked = !checkbox.checked;
    }
  }

  async function loadTasks() {
    try {
      tasks = await db.getAllTasks();
    } catch (error) {
      console.error('Error loading tasks:', error);
      tasks = [];
    }
  }

  function renderTasks() {
    const filter = document.getElementById("filterSelect").value;
    const sort = document.getElementById("sortSelect").value;

    let allTasks = [...tasks];

    allTasks.sort((a, b) => {
      const dateA = new Date(`${a.dueDate} ${a.reminderTime}`);
      const dateB = new Date(`${b.dueDate} ${b.reminderTime}`);
      return sort === "asc" ? dateA - dateB : dateB - dateA;
    });

    let pendingTasks = allTasks.filter((task) => !task.completed);
    let completedTasks = allTasks.filter((task) => task.completed);

    if (filter === "pending") {
      completedTasks = [];
    } else if (filter === "completed") {
      pendingTasks = [];
    }

    renderTaskList(pendingTasks, "pendingTasksList");
    renderTaskList(completedTasks, "completedTasksList");
  }

  function renderTaskList(taskList, containerId) {
    const container = document.getElementById(containerId);
    container.innerHTML = "";

    if (taskList.length === 0) {
      container.innerHTML = '<div class="empty-list">No hay tareas para mostrar</div>';
      return;
    }

    taskList.forEach((task) => {
      const now = new Date();
      const taskDate = new Date(`${task.dueDate} ${task.reminderTime}`);
      const timeDiff = taskDate - now;
      const daysRemaining = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));

      let taskStatus = "task-normal";
      if (task.completed) {
        taskStatus = "task-completed";
      } else if (timeDiff < 0) {
        taskStatus = "task-overdue";
      } else if (daysRemaining <= 2) {
        taskStatus = "task-due-soon";
      }

      const taskItem = document.createElement("div");
      taskItem.className = `task-item ${taskStatus} p-3 bg-white mt-2`;
      taskItem.innerHTML = `
        <div class="d-flex">
          <div class="form-check">
            <input class="form-check-input task-check" type="checkbox" id="task${task.id}" ${task.completed ? "checked" : ""}>
            <label class="form-check-label task-title" for="task${task.id}">
              ${task.title}
            </label>
          </div>
          <div class="task-actions">
            ${!task.completed ? `<i class="fas fa-pencil action-icon me-2" data-task-id="${task.id}"></i>` : ""}
            <i class="fas fa-trash-alt action-icon text-danger" data-task-id="${task.id}"></i>
          </div>
        </div>
        <div class="mt-2 d-flex align-items-center flex-wrap">
          <span class="task-due-date me-2">
            <i class="far fa-calendar-alt me-1"></i>${task.dueDate}
          </span>
          <span class="badge bg-primary badge-reminder">
            <i class="far fa-clock me-1"></i>${task.reminderTime}
          </span>
        </div>
        ${task.description ? `<div class="task-description">${task.description}</div>` : ""}
      `;

      container.appendChild(taskItem);
    });

    container.querySelectorAll(".task-check").forEach((checkbox) => {
      checkbox.addEventListener("change", toggleTaskStatus);
    });

    container.querySelectorAll(".fa-pencil").forEach((editIcon) => {
      editIcon.addEventListener("click", editTask);
    });

    container.querySelectorAll(".fa-trash-alt").forEach((deleteIcon) => {
      deleteIcon.addEventListener("click", deleteTask);
    });
  }

  renderTasks();
  renderReservations();

  async function saveReservation() {
    const reservationForm = document.getElementById("reservationForm");
    const tableError = document.getElementById("tableError");

    if (!reservationForm.checkValidity()) {
      reservationForm.classList.add("was-validated");
      return;
    }

    if (!selectedTable) {
      tableError.style.display = "block";
      return;
    }

    tableError.style.display = "none";

    const reservationId = document.getElementById("reservationId").value;
    const customerName = document.getElementById("customerName").value.trim();
    const reservationDate = document.getElementById("reservationDate").value;
    const reservationTime = document.getElementById("reservationTime").value;
    const duration = parseInt(document.getElementById("duration").value);
    const notes = document.getElementById("reservationNotes").value.trim();

    const startDateTime = new Date(`${reservationDate} ${reservationTime}`);
    if (startDateTime < new Date()) {
      alert("No se puede reservar en el pasado");
      return;
    }

    const endDateTime = new Date(startDateTime.getTime() + duration * 3600000);

    const isAvailable = await db.isTableAvailable(
      selectedTable,
      startDateTime.toISOString(),
      endDateTime.toISOString(),
      reservationId ? parseInt(reservationId) : null
    );

    if (!isAvailable) {
      alert("La mesa ya está reservada en ese horario. Por favor seleccione otra mesa u horario.");
      return;
    }

    const reservationData = {
      tableNumber: selectedTable,
      customerName,
      startDateTime: startDateTime.toISOString(),
      endDateTime: endDateTime.toISOString(),
      duration,
      notes,
      status: "upcoming"
    };

    try {
      if (reservationId) {
        await db.updateReservation(parseInt(reservationId), reservationData);
      } else {
        await db.addReservation(reservationData);
      }

      await loadReservations();
      renderReservations();
      reservationModal.hide();
      reservationForm.classList.remove("was-validated");
      selectedTable = null;
      
      alert(`Reserva ${reservationId ? 'actualizada' : 'creada'} exitosamente para ${customerName} en la Mesa ${reservationData.tableNumber}`);
    } catch (error) {
      console.error('Error saving reservation:', error);
      alert('Error al guardar la reserva. Por favor intente nuevamente.');
    }
  }

  async function editReservation(e) {
    const reservationId = parseInt(e.target.getAttribute("data-reservation-id"));
    
    try {
      const reservation = await db.getReservationById(reservationId);
      
      if (reservation) {
        const startDate = new Date(reservation.startDateTime);
        const dateStr = startDate.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
        const timeStr = startDate.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', hour12: false });

        document.getElementById("reservationId").value = reservation.id;
        document.getElementById("customerName").value = reservation.customerName;
        document.getElementById("reservationDate").value = dateStr;
        document.getElementById("reservationTime").value = timeStr;
        document.getElementById("duration").value = reservation.duration;
        document.getElementById("reservationNotes").value = reservation.notes || "";
        selectedTable = reservation.tableNumber;

        document.getElementById("reservationModalTitle").textContent = "Editar Reserva";
        renderTableGrid();
        reservationModal.show();
      }
    } catch (error) {
      console.error('Error loading reservation for edit:', error);
    }
  }

  function deleteReservation(e) {
    const reservationId = e.target.getAttribute("data-reservation-id");
    document.getElementById("deleteReservationId").value = reservationId;
    deleteReservationModal.show();
  }

  async function confirmDeleteReservation() {
    const reservationId = parseInt(document.getElementById("deleteReservationId").value);
    
    try {
      await db.deleteReservation(reservationId);
      await loadReservations();
      renderReservations();
      deleteReservationModal.hide();
    } catch (error) {
      console.error('Error deleting reservation:', error);
      alert('Error al cancelar la reserva. Por favor intente nuevamente.');
    }
  }

  async function loadReservations() {
    try {
      reservations = await db.getAllReservations();
    } catch (error) {
      console.error('Error loading reservations:', error);
      reservations = [];
    }
  }

  function renderTableGrid() {
    const tableGrid = document.getElementById("tableGrid");
    tableGrid.innerHTML = "";

    const reservationDate = document.getElementById("reservationDate").value;
    const reservationTime = document.getElementById("reservationTime").value;
    const duration = parseInt(document.getElementById("duration").value) || 3;

    let occupiedTables = [];
    if (reservationDate && reservationTime) {
      const startDateTime = new Date(`${reservationDate} ${reservationTime}`);
      const endDateTime = new Date(startDateTime.getTime() + duration * 3600000);

      occupiedTables = reservations
        .filter(res => {
          const resStart = new Date(res.startDateTime);
          const resEnd = new Date(res.endDateTime);
          return !(endDateTime <= resStart || startDateTime >= resEnd);
        })
        .map(res => res.tableNumber);
    }

    for (let i = 1; i <= 12; i++) {
      const isOccupied = occupiedTables.includes(i);
      const isSelected = selectedTable === i;
      
      const tableCell = document.createElement("div");
      tableCell.className = `table-cell ${isOccupied ? 'occupied' : 'available'} ${isSelected ? 'selected' : ''}`;
      
      if (!isOccupied) {
        tableCell.onclick = () => {
          selectedTable = i;
          renderTableGrid();
          document.getElementById("tableError").style.display = "none";
        };
      }

      tableCell.innerHTML = `
        <i class="fas fa-chair table-icon"></i>
        <div class="table-number">Mesa ${i}</div>
        <div class="table-status">${isOccupied ? 'Ocupada' : isSelected ? 'Seleccionada' : 'Disponible'}</div>
      `;

      tableGrid.appendChild(tableCell);
    }
  }

  document.getElementById("reservationDate").addEventListener("change", renderTableGrid);
  document.getElementById("reservationTime").addEventListener("change", renderTableGrid);
  document.getElementById("duration").addEventListener("change", renderTableGrid);

  function renderReservations() {
    const filter = document.getElementById("reservationFilter").value;
    const container = document.getElementById("reservationsList");
    container.innerHTML = "";

    const now = new Date();
    
    let filteredReservations = reservations.map(res => {
      const start = new Date(res.startDateTime);
      const end = new Date(res.endDateTime);
      
      let status = 'upcoming';
      if (now >= start && now < end) {
        status = 'active';
      } else if (now >= end) {
        status = 'past';
      }
      
      return { ...res, status };
    });

    if (filter === 'upcoming') {
      filteredReservations = filteredReservations.filter(res => res.status === 'upcoming');
    } else if (filter === 'active') {
      filteredReservations = filteredReservations.filter(res => res.status === 'active');
    } else if (filter === 'past') {
      filteredReservations = filteredReservations.filter(res => res.status === 'past');
    }

    filteredReservations.sort((a, b) => new Date(a.startDateTime) - new Date(b.startDateTime));

    if (filteredReservations.length === 0) {
      container.innerHTML = '<div class="empty-list">No hay reservas para mostrar</div>';
      return;
    }

    filteredReservations.forEach(reservation => {
      const startDate = new Date(reservation.startDateTime);
      const endDate = new Date(reservation.endDateTime);
      
      const dateStr = startDate.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
      const startTimeStr = startDate.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
      const endTimeStr = endDate.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });

      const statusText = {
        upcoming: 'Próxima',
        active: 'Activa',
        past: 'Finalizada'
      };

      const card = document.createElement("div");
      card.className = `reservation-card ${reservation.status}`;
      card.innerHTML = `
        <div class="reservation-header">
          <div>
            <div class="reservation-customer">${reservation.customerName}</div>
            <span class="reservation-status-badge ${reservation.status}">${statusText[reservation.status]}</span>
          </div>
          <div class="reservation-table-badge">
            <i class="fas fa-chair"></i>
            Mesa ${reservation.tableNumber}
          </div>
        </div>
        <div class="reservation-details">
          <div class="reservation-detail-item">
            <i class="far fa-calendar-alt"></i>
            <span>${dateStr}</span>
          </div>
          <div class="reservation-detail-item">
            <i class="far fa-clock"></i>
            <span>${startTimeStr} - ${endTimeStr}</span>
          </div>
          <div class="reservation-detail-item">
            <i class="fas fa-hourglass-half"></i>
            <span>${reservation.duration}h</span>
          </div>
        </div>
        ${reservation.notes ? `<div class="reservation-notes"><i class="fas fa-sticky-note me-2"></i>${reservation.notes}</div>` : ''}
        ${reservation.status !== 'past' ? `
          <div class="reservation-actions">
            <button class="btn btn-sm btn-outline-primary edit-reservation" data-reservation-id="${reservation.id}">
              <i class="fas fa-pencil me-1"></i>Editar
            </button>
            <button class="btn btn-sm btn-outline-danger delete-reservation" data-reservation-id="${reservation.id}">
              <i class="fas fa-times me-1"></i>Cancelar
            </button>
          </div>
        ` : ''}
      `;

      container.appendChild(card);
    });

    container.querySelectorAll(".edit-reservation").forEach((btn) => {
      btn.addEventListener("click", editReservation);
    });

    container.querySelectorAll(".delete-reservation").forEach((btn) => {
      btn.addEventListener("click", deleteReservation);
    });
  }

  renderTasks();
  renderReservations();
});