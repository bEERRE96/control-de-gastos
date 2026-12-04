import mysql from "mysql2/promise";

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
  waitForConnections: true,
  connectionLimit: 10,
  maxIdle: 10,
  idleTimeout: 60000,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
  // NUEVO: las columnas DATE vuelven como string "YYYY-MM-DD" y no como objeto Date.
  // Así evitamos el clásico corrimiento de un día por la zona horaria (UTC-3).
  dateStrings: ["DATE"],
  // NUEVO: los DECIMAL vuelven como number y no como string ("1500.00" -> 1500)
  decimalNumbers: true,
});

(async function () {
  try {
    const conn = await pool.getConnection();
    console.log("Conexion establecida con la base de datos");
    conn.release();
  } catch (error) {
    console.error("Error en la conexion: ", error);
    process.exit(1);
  }
})();

/**
 * Ejecuta un bloque de código dentro de una transacción.
 * Si algo falla dentro del callback, se hace ROLLBACK de todo.
 * Uso: await withTransaction(async (conn) => { await conn.execute(...) })
 */
async function withTransaction(callback) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const result = await callback(conn);
    await conn.commit();
    return result;
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}

export { pool, withTransaction };
