const DB_NAME = "sgg.sqlite";
const SQL_CDN = "https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/";

let sqlModulePromise = null;
let dbInstance = null;

async function getSqlEngine() {
  if (typeof initSqlJs !== "function") {
    throw new Error("sql.js no está cargado en la página.");
  }
  if (!sqlModulePromise) {
    sqlModulePromise = initSqlJs({
      locateFile: (file) => `${SQL_CDN}${file}`
    });
  }
  return await sqlModulePromise;
}

async function readOpfsBytes() {
  if (!navigator.storage || typeof navigator.storage.getDirectory !== "function") {
    return null;
  }
  try {
    const root = await navigator.storage.getDirectory();
    const handle = await root.getFileHandle(DB_NAME, { create: false });
    const file = await handle.getFile();
    const buffer = await file.arrayBuffer();
    return buffer.byteLength > 0 ? new Uint8Array(buffer) : null;
  } catch (err) {
    if (err && err.name === "NotFoundError") return null;
    console.warn("No se pudo leer sgg.sqlite desde OPFS:", err);
    return null;
  }
}

async function writeOpfsBytes(bytes) {
  if (!navigator.storage || typeof navigator.storage.getDirectory !== "function") {
    return;
  }
  const root = await navigator.storage.getDirectory();
  const handle = await root.getFileHandle(DB_NAME, { create: true });
  const writable = await handle.createWritable();
  await writable.write(bytes);
  await writable.close();
}

function createSchemaIfNeeded(db) {
  db.run(`
    CREATE TABLE IF NOT EXISTS movimientos (
      id TEXT PRIMARY KEY,
      tipo_movimiento TEXT NOT NULL DEFAULT 'egreso',
      monto REAL NOT NULL,
      fecha TEXT NOT NULL,
      categoria TEXT NOT NULL,
      descripcion TEXT NOT NULL,
      url_comprobante TEXT DEFAULT NULL,
      activo INTEGER NOT NULL DEFAULT 1
    );
  `);
}

export async function initDB() {
  if (dbInstance) return dbInstance;

  const SQL = await getSqlEngine();
  const existingBytes = await readOpfsBytes();
  dbInstance = existingBytes ? new SQL.Database(existingBytes) : new SQL.Database();
  createSchemaIfNeeded(dbInstance);

  if (!existingBytes) {
    await writeOpfsBytes(dbInstance.export());
  }

  return dbInstance;
}

export async function persistDB(db = dbInstance) {
  if (!db) return;
  await writeOpfsBytes(db.export());
}

export function getActiveExpenses(db = dbInstance) {
  if (!db) return [];
  const stmt = db.prepare(`
    SELECT id, tipo_movimiento, monto, fecha, categoria, descripcion, url_comprobante, activo
    FROM movimientos
    WHERE activo = 1 AND tipo_movimiento = 'egreso'
    ORDER BY fecha DESC, rowid DESC
  `);
  const rows = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

export async function saveExpense(expense, db = dbInstance) {
  if (!db) throw new Error("Base de datos no inicializada.");

  if (expense.id) {
    db.run(
      `UPDATE movimientos
       SET monto = ?, fecha = ?, categoria = ?, descripcion = ?
       WHERE id = ?`,
      [expense.monto, expense.fecha, expense.categoria, expense.descripcion, expense.id]
    );
  } else {
    const newId = String(Date.now()) + "-" + Math.random().toString(36).slice(2, 7);
    db.run(
      `INSERT INTO movimientos (id, tipo_movimiento, monto, fecha, categoria, descripcion, url_comprobante, activo)
       VALUES (?, 'egreso', ?, ?, ?, ?, NULL, 1)`,
      [newId, expense.monto, expense.fecha, expense.categoria, expense.descripcion]
    );
  }

  await persistDB(db);
  return getActiveExpenses(db);
}

export async function softDeleteExpense(id, db = dbInstance) {
  if (!db) throw new Error("Base de datos no inicializada.");
  db.run(`UPDATE movimientos SET activo = 0 WHERE id = ?`, [id]);
  await persistDB(db);
  return getActiveExpenses(db);
}

window.SGG_DB = {
  initDB,
  persistDB,
  getActiveExpenses,
  saveExpense,
  softDeleteExpense
};