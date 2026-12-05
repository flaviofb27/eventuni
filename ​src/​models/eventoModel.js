const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');
const { DB_PATH } = require('../config');

const resolvedDbPath = path.resolve(DB_PATH);
fs.mkdirSync(path.dirname(resolvedDbPath), { recursive: true });

const db = new Database(resolvedDbPath);
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS eventos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    titulo TEXT NOT NULL,
    descricao TEXT,
    data TEXT NOT NULL,
    local TEXT NOT NULL,
    vagas INTEGER NOT NULL CHECK (vagas > 0)
  );

  CREATE TABLE IF NOT EXISTS inscricoes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    evento_id INTEGER NOT NULL,
    nome TEXT NOT NULL,
    email TEXT NOT NULL,
    criada_em TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (evento_id) REFERENCES eventos(id) ON DELETE CASCADE,
    UNIQUE (evento_id, email)
  );
`);

const eventoModel = {
  db,

  listarTodos() {
    const stmt = db.prepare(`
      SELECT
        e.id,
        e.titulo,
        e.descricao,
        e.data,
        e.local,
        e.vagas,
        COUNT(i.id) AS inscritos,
        (e.vagas - COUNT(i.id)) AS vagasRestantes
      FROM eventos e
      LEFT JOIN inscricoes i ON i.evento_id = e.id
      GROUP BY e.id
      ORDER BY e.data ASC, e.id DESC
    `);
    return stmt.all();
  },

  buscarPorId(id) {
    const stmt = db.prepare(`
      SELECT
        e.id,
        e.titulo,
        e.descricao,
        e.data,
        e.local,
        e.vagas,
        COUNT(i.id) AS inscritos,
        (e.vagas - COUNT(i.id)) AS vagasRestantes
      FROM eventos e
      LEFT JOIN inscricoes i ON i.evento_id = e.id
      WHERE e.id = ?
      GROUP BY e.id
    `);
    return stmt.get(id);
  },

  criar({ titulo, descricao, data, local, vagas }) {
    const stmt = db.prepare(`
      INSERT INTO eventos (titulo, descricao, data, local, vagas)
      VALUES (?, ?, ?, ?, ?)
    `);
    const info = stmt.run(titulo, descricao || '', data, local, vagas);
    return this.buscarPorId(Number(info.lastInsertRowid));
  },

  atualizar(id, { titulo, descricao, data, local, vagas }) {
    const stmt = db.prepare(`
      UPDATE eventos
      SET titulo = ?, descricao = ?, data = ?, local = ?, vagas = ?
      WHERE id = ?
    `);
    stmt.run(titulo, descricao || '', data, local, vagas, id);
    return this.buscarPorId(id);
  },

  remover(id) {
    const stmt = db.prepare('DELETE FROM eventos WHERE id = ?');
    const info = stmt.run(id);
    return info.changes > 0;
  }
};

module.exports = eventoModel;
