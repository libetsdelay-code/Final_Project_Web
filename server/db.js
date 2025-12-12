const path = require('path');
const mysql = require('mysql2/promise');
const sqlite3 = require('sqlite3');
const { open } = require('sqlite');

const DB_CLIENT = (process.env.DB_CLIENT || 'mysql').toLowerCase();
const isSQLite = DB_CLIENT === 'sqlite';

let mysqlPool = null;
let sqliteDb = null;

function isSQLiteConnection(connection) {
  return connection && typeof connection.all === 'function' && typeof connection.run === 'function';
}

async function initDatabase() {
  if (isSQLite) {
    if (sqliteDb) {
      return sqliteDb;
    }

    const filename = process.env.SQLITE_FILENAME || path.join(__dirname, '..', 'database', 'dev.sqlite');
    sqliteDb = await open({
      filename,
      driver: sqlite3.Database
    });

    await sqliteDb.exec('PRAGMA foreign_keys = ON');

    return sqliteDb;
  }

  if (mysqlPool) {
    return mysqlPool;
  }

  mysqlPool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'running_shoes_shop',
    waitForConnections: true,
    connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 10),
    queueLimit: 0
  });

  return mysqlPool;
}

async function query(sql, params = [], connection) {
  if (connection) {
    if (isSQLiteConnection(connection)) {
      return connection.all(sql, params);
    }

    const [rows] = await connection.execute(sql, params);
    return rows;
  }

  const db = await initDatabase();

  if (isSQLite) {
    return db.all(sql, params);
  }

  const [rows] = await db.execute(sql, params);
  return rows;
}

async function queryOne(sql, params = [], connection) {
  const rows = await query(sql, params, connection);
  if (!rows || rows.length === 0) {
    return null;
  }
  return rows[0];
}

async function execute(sql, params = [], connection) {
  if (connection) {
    if (isSQLiteConnection(connection)) {
      const statement = await connection.run(sql, params);
      return { insertId: statement.lastID, affectedRows: statement.changes };
    }

    const [result] = await connection.execute(sql, params);
    return result;
  }

  const db = await initDatabase();

  if (isSQLite) {
    const statement = await db.run(sql, params);
    return { insertId: statement.lastID, affectedRows: statement.changes };
  }

  const [result] = await db.execute(sql, params);
  return result;
}

module.exports = {
  initDatabase,
  query,
  queryOne,
  execute,
  isSQLite
};

