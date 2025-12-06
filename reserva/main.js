// Reserva module unified with TaskManagerDB (IndexedDB) used by the Task Manager
// This file replaces the previous localStorage-based implementation and keeps
// a compatible data model with the Gestor de Tarea:
// {
//   id: auto,
//   tableNumber: number,
//   customerName: string,
//   startDateTime: ISO string,
//   endDateTime: ISO string,
//   duration: number (hours),
//   notes: string,
//   status: string (optional, computed when rendering),
//   createdAt: ISO,
//   updatedAt: ISO
// }

const TOTAL_TABLES = 12;

class ReservationDB {
  constructor() {
    this.dbName = 'TaskManagerDB';
    this.version = 2;
    this.db = null;
  }

  async init() {
    if (this.db) return this.db;
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.version);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve(this.db);
      };
      request.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains('reservations')) {
          const store = db.createObjectStore('reservations', { keyPath: 'id', autoIncrement: true });
          store.createIndex('tableNumber', 'tableNumber', { unique: false });
          store.createIndex('customerName', 'customerName', { unique: false });
          store.createIndex('startDateTime', 'startDateTime', { unique: false });
          store.createIndex('endDateTime', 'endDateTime', { unique: false });
          store.createIndex('status', 'status', { unique: false });
          store.createIndex('createdAt', 'createdAt', { unique: false });
        }
      };
    });
  }

  _tx(storeName, mode = 'readonly') {
    const tx = this.db.transaction([storeName], mode);
    return { tx, store: tx.objectStore(storeName) };
  }

  async getAllReservations() {
    await this.init();
    return new Promise((resolve, reject) => {
      const { store } = this._tx('reservations');
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  }

  async addReservation(data) {
    await this.init();
    const now = new Date().toISOString();
    const reservation = { ...data, createdAt: now, updatedAt: now };
    return new Promise((resolve, reject) => {
      const { store } = this._tx('reservations', 'readwrite');
      const req = store.add(reservation);
      req.onsuccess = () => resolve({ ...reservation, id: req.result });
      req.onerror = () => reject(req.error);
    });
  }

  async deleteReservation(id) {
    await this.init();
    return new Promise((resolve, reject) => {
      const { store } = this._tx('reservations', 'readwrite');
      const req = store.delete(id);
      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error);
    });
  }

  async cleanupOldReservations() {
    await this.init();
    const all = await this.getAllReservations();
    const now = new Date();
    const stale = all.filter(r => new Date(r.endDateTime) < now);
    if (!stale.length) return true;
    await Promise.all(stale.map(r => this.deleteReservation(r.id)));
    return true;
  }

  async isTableAvailable(tableNumber, start, end, excludeId = null) {
    await this.init();
    const all = await this.getAllReservations();
    const s = new Date(start);
    const e = new Date(end);
    const conflict = all.some(r => {
      if (excludeId && r.id === excludeId) return false;
      if (r.tableNumber !== tableNumber) return false;
      const rs = new Date(r.startDateTime);
      const re = new Date(r.endDateTime);
      return !(e <= rs || s >= re);
    });
    return !conflict;
  }
}

const db = new ReservationDB();

// Legacy migration from localStorage to IndexedDB (one-time)
async function migrateFromLocalStorage() {
  try {
    const raw = localStorage.getItem('reservations');
    if (!raw) return;
    const legacy = JSON.parse(raw);
    if (!Array.isArray(legacy) || legacy.length === 0) return;

    // Convert legacy schema -> new schema
    const toInsert = legacy.map(r => {
      const start = new Date(r.start);
      const end = new Date(r.end);
      return {
        tableNumber: r.tableNumber,
        customerName: r.customer,
        startDateTime: start.toISOString(),
        endDateTime: end.toISOString(),
        duration: Math.max(1, Math.round((end - start) / 3600000)),
        notes: '',
      };
    });

    const existing = await db.getAllReservations();
    // naive duplicate check by table+start+end
    for (const item of toInsert) {
      const dup = existing.some(e => e.tableNumber === item.tableNumber && e.startDateTime === item.startDateTime && e.endDateTime === item.endDateTime);
      if (!dup) await db.addReservation(item);
    }

    localStorage.removeItem('reservations');
  } catch (e) {
    console.warn('Migration error (localStorage -> IndexedDB):', e);
  }
}

function byId(id) { return document.getElementById(id); }

function fmtDate(dt) {
  return dt.toLocaleString();
}

function makeTableCard(number, currentRes, now) {
  const div = document.createElement('div');
  div.className = 'table';
  div.innerHTML = `<img src="img/mesas.jpg" alt="mesa ${number}"><div class="table-name">mesa ${number}</div>`;

  if (!currentRes) {
    const btn = document.createElement('button');
    btn.className = 'button';
    btn.textContent = 'reservar';
    btn.onclick = () => reserveTableByNumber(number);
    div.appendChild(btn);
  }

  return div;
}

function makeOccupiedCard(res, now) {
  const isCurrent = new Date(res.startDateTime) <= now && now < new Date(res.endDateTime);
  const div = document.createElement('div');
  div.className = 'table';
  div.innerHTML = `
    <img src="img/mesas.jpg" alt="mesa ${res.tableNumber}">
    <div class="table-name">mesa ${res.tableNumber}</div>
    <div class="customer-name" style="position: absolute; top: 5px; left: 5px; background: rgba(255,0,0,0.8); color: white; padding: 3px 6px; border-radius: 3px; font-size: 11px; font-weight: bold;">${res.customerName}</div>
    <div style="position: absolute; top: 25px; left: 5px; background: rgba(0,0,0,0.5); color: white; padding: 2px 4px; border-radius: 3px; font-size: 10px;">Desde: ${fmtDate(new Date(res.startDateTime))}</div>
    <div style="position: absolute; top: 45px; left: 5px; background: rgba(0,0,0,0.5); color: white; padding: 2px 4px; border-radius: 3px; font-size: 10px;">Hasta: ${fmtDate(new Date(res.endDateTime))}</div>
  `;

  const statusButton = document.createElement('button');
  statusButton.className = 'button';
  statusButton.textContent = isCurrent ? 'Ocupada' : 'Reservada';
  statusButton.style.backgroundColor = isCurrent ? '#dc3545' : '#ffc107';
  statusButton.style.cursor = 'default';
  div.appendChild(statusButton);

  const actionButton = document.createElement('button');
  actionButton.className = 'button';
  actionButton.textContent = isCurrent ? 'Liberar' : 'Cancelar';
  actionButton.style.backgroundColor = 'rgb(138, 44, 226)';
  actionButton.style.position = 'absolute';
  actionButton.style.bottom = '5px';
  actionButton.style.right = '5px';
  actionButton.onclick = async () => {
    try {
      await db.deleteReservation(res.id);
      await renderTables();
      alert(`Reservación para mesa ${res.tableNumber} ${isCurrent ? 'liberada' : 'cancelada'}`);
    } catch (e) {
      alert('No se pudo eliminar la reserva');
    }
  };
  div.appendChild(actionButton);

  return div;
}

async function reserveTable() {
  const customer = byId('customer').value.trim();
  const tableNumberInput = byId('tableNumber');
  const tableNumber = parseInt(tableNumberInput.value, 10);
  const datetime = byId('reservationDatetime').value;

  if (!customer || isNaN(tableNumber) || tableNumber < 1 || tableNumber > TOTAL_TABLES) {
    alert('Por favor ingrese un nombre válido y número de mesa entre 1 y 12.');
    return;
  }

  let start;
  if (!datetime) {
    start = new Date();
  } else {
    start = new Date(datetime);
    if (isNaN(start.getTime())) {
      alert('Fecha/hora inválida');
      return;
    }
  }

  if (start < new Date()) {
    alert('No se puede reservar en el pasado');
    return;
  }

  const duration = 3;
  const end = new Date(start.getTime() + duration * 3600000);

  const available = await db.isTableAvailable(tableNumber, start.toISOString(), end.toISOString(), null);
  if (!available) {
    alert('La mesa ya está reservada en ese horario o no existe');
    return;
  }

  try {
    await db.addReservation({
      tableNumber,
      customerName: customer,
      startDateTime: start.toISOString(),
      endDateTime: end.toISOString(),
      duration,
      notes: ''
    });

    await renderTables();
    byId('customer').value = '';
    tableNumberInput.value = '';
    byId('reservationDatetime').value = '';
    alert(`Mesa ${tableNumber} reservada para ${customer} desde ${fmtDate(start)} hasta ${fmtDate(end)}`);
  } catch (e) {
    console.error(e);
    alert('Error al guardar la reserva');
  }
}

async function reserveTableByNumber(tableNumber) {
  const customer = byId('customer').value.trim();
  const datetime = byId('reservationDatetime').value;

  if (!customer) {
    alert('Por favor ingrese el nombre del cliente antes de reservar');
    return;
  }

  let start;
  if (!datetime) {
    start = new Date();
  } else {
    start = new Date(datetime);
    if (isNaN(start.getTime())) {
      alert('Fecha/hora inválida');
      return;
    }
  }

  if (start < new Date()) {
    alert('No se puede reservar en el pasado');
    return;
  }

  const duration = 3;
  const end = new Date(start.getTime() + duration * 3600000);

  const available = await db.isTableAvailable(tableNumber, start.toISOString(), end.toISOString(), null);
  if (!available) {
    alert('La mesa ya está reservada en ese horario o no existe');
    return;
  }

  try {
    await db.addReservation({
      tableNumber,
      customerName: customer,
      startDateTime: start.toISOString(),
      endDateTime: end.toISOString(),
      duration,
      notes: ''
    });

    await renderTables();
    byId('customer').value = '';
    byId('reservationDatetime').value = '';
    alert(`Mesa ${tableNumber} reservada para ${customer} desde ${fmtDate(start)} hasta ${fmtDate(end)}`);
  } catch (e) {
    console.error(e);
    alert('Error al guardar la reserva');
  }
}

async function generateReport() {
  await db.cleanupOldReservations();
  const reportOutput = byId('reportOutput');
  const now = new Date();
  const reservations = await db.getAllReservations();

  let html = '<h3>REPORTE DE RESERVAS</h3>';

  // Mesas ocupadas ahora
  const occupiedNow = reservations
    .filter(r => new Date(r.startDateTime) <= now && now < new Date(r.endDateTime))
    .sort((a, b) => a.tableNumber - b.tableNumber || new Date(a.startDateTime) - new Date(b.startDateTime));

  html += '<h4>MESAS OCUPADAS:</h4>';
  if (occupiedNow.length === 0) {
    html += '<p>No hay mesas ocupadas</p>';
  } else {
    html += '<table><thead><tr><th>Mesa</th><th>Cliente</th><th>Desde</th><th>Hasta</th></tr></thead><tbody>';
    for (const r of occupiedNow) {
      html += `<tr><td>${r.tableNumber}</td><td>${r.customerName}</td><td>${fmtDate(new Date(r.startDateTime))}</td><td>${fmtDate(new Date(r.endDateTime))}</td></tr>`;
    }
    html += '</tbody></table>';
  }

  // Mesas disponibles ahora
  const occupiedTablesSet = new Set(occupiedNow.map(r => r.tableNumber));
  const availableNumbers = Array.from({ length: TOTAL_TABLES }, (_, i) => i + 1).filter(n => !occupiedTablesSet.has(n));
  html += '<h4>MESAS DISPONIBLES:</h4>';
  html += `<p>Total de mesas disponibles: ${availableNumbers.length}</p>`;
  html += `<p>Números de mesas disponibles: ${availableNumbers.join(', ')}</p>`;

  // Futuras
  const futureReservations = reservations
    .filter(r => new Date(r.startDateTime) > now)
    .sort((a, b) => new Date(a.startDateTime) - new Date(b.startDateTime));

  html += '<h4>RESERVACIONES FUTURAS:</h4>';
  if (futureReservations.length === 0) {
    html += '<p>No hay reservaciones futuras</p>';
  } else {
    html += '<table><thead><tr><th>Mesa</th><th>Cliente</th><th>Desde</th><th>Hasta</th></tr></thead><tbody>';
    for (const r of futureReservations) {
      html += `<tr><td>${r.tableNumber}</td><td>${r.customerName}</td><td>${fmtDate(new Date(r.startDateTime))}</td><td>${fmtDate(new Date(r.endDateTime))}</td></tr>`;
    }
    html += '</tbody></table>';
  }

  reportOutput.innerHTML = html;
}

async function renderTables() {
  await db.init();
  await db.cleanupOldReservations();
  const availableTablesDiv = byId('availableTables');
  const occupiedTablesDiv = byId('occupiedTables');
  availableTablesDiv.innerHTML = '';
  occupiedTablesDiv.innerHTML = '';

  const now = new Date();
  const reservations = await db.getAllReservations();

  // Render grid of available tables (not occupied at the moment)
  const numbers = Array.from({ length: TOTAL_TABLES }, (_, i) => i + 1);
  numbers.forEach(number => {
    const currentRes = reservations.find(r => r.tableNumber === number && new Date(r.startDateTime) <= now && now < new Date(r.endDateTime));
    const card = makeTableCard(number, currentRes, now);
    availableTablesDiv.appendChild(card);
  });

  // Render occupied/reserved list
  const sorted = [...reservations].sort((a, b) => a.tableNumber - b.tableNumber || new Date(a.startDateTime) - new Date(b.startDateTime));
  sorted.forEach(res => {
    const card = makeOccupiedCard(res, now);
    occupiedTablesDiv.appendChild(card);
  });
}

document.addEventListener('DOMContentLoaded', async () => {
  await db.init();
  await migrateFromLocalStorage();
  await renderTables();
  setInterval(renderTables, 60000);
  byId('reserveButton').addEventListener('click', reserveTable);
  byId('reportButton').addEventListener('click', generateReport);
  byId('clearReportButton').addEventListener('click', () => {
    byId('reportOutput').innerHTML = '';
  });
});
