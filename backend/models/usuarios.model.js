import bcrypt from "bcrypt";
import { pool, withTransaction } from "../database/db.js";
import { handleError } from "../utils/handleErrors.js";
import { handleSqlErrors } from "../utils/sqlErrors.js";

// Categorías con las que arranca cada usuario nuevo (después las puede editar)
const CATEGORIAS_INICIALES = [
  ["Supermercado", "GASTO"],
  ["Servicios", "GASTO"],
  ["Transporte", "GASTO"],
  ["Salud", "GASTO"],
  ["Ocio", "GASTO"],
  ["Hogar", "GASTO"],
  ["Otros", "GASTO"],
  ["Sueldo", "INGRESO"],
  ["Otros ingresos", "INGRESO"],
];

async function login({ email, password }) {
  const [rows] = await pool.execute(
    `SELECT id, nombre, apellido, email, password_hash FROM usuarios WHERE email = ?`,
    [email],
  );

  const user = rows[0];

  // Mismo mensaje si no existe el email o si la contraseña es incorrecta:
  // así no le damos pistas a alguien que esté probando emails.
  const passwordOk = user ? await bcrypt.compare(password, user.password_hash) : false;

  if (!passwordOk) {
    handleError({
      msg: "Usuario y/o contraseña inválidos",
      code: "INVALID_CREDENTIALS",
      status: 401,
    });
  }

  // Nunca devolvemos el hash
  // eslint-disable-next-line no-unused-vars
  const { password_hash, ...usuario } = user;
  return usuario;
}

async function register({ nombre, apellido, email, password }) {
  try {
    const passwordHash = await bcrypt.hash(password, 10);

    // Transacción: si falla la creación de categorías, tampoco se crea el usuario
    return await withTransaction(async (conn) => {
      const [result] = await conn.execute(
        `INSERT INTO usuarios (nombre, apellido, email, password_hash) VALUES (?, ?, ?, ?)`,
        [nombre, apellido, email, passwordHash],
      );

      const usuarioId = result.insertId;

      // Bulk insert: conn.query (no execute) permite pasar un array de arrays con VALUES ?
      await conn.query(`INSERT INTO categorias (usuario_id, descripcion, tipo) VALUES ?`, [
        CATEGORIAS_INICIALES.map(([desc, tipo]) => [usuarioId, desc, tipo]),
      ]);

      return { id: usuarioId, nombre, apellido, email };
    });
  } catch (error) {
    if (error.errno === 1062) {
      handleError({ msg: "Ya existe una cuenta con ese email", code: "EMAIL_EXISTS", status: 409 });
    }
    handleSqlErrors(error);
  }
}

async function findById(id) {
  const [rows] = await pool.execute(
    `SELECT id, nombre, apellido, email FROM usuarios WHERE id = ?`,
    [id],
  );
  return rows[0] || null;
}

export const usuariosModel = { login, register, findById };
