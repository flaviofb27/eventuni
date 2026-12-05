const { db } = require('./eventoModel');

const inscricaoModel = {
  listarPorEvento(eventoId) {
    const stmt = db.prepare(`
      SELECT
        id,
        evento_id AS eventoId,
        nome,
        email,
        criada_em AS criadaEm
      FROM inscricoes
      WHERE evento_id = ?
      ORDER BY id DESC
    `);
    return stmt.all(eventoId);
  },

  buscarPorId(id) {
    const stmt = db.prepare(`
      SELECT
        id,
        evento_id AS eventoId,
        nome,
        email,
        criada_em AS criadaEm
      FROM inscricoes
      WHERE id = ?
    `);
    return stmt.get(id);
  },

  buscarPorEventoEEmail(eventoId, email) {
    const stmt = db.prepare(`
      SELECT id
      FROM inscricoes
      WHERE evento_id = ? AND LOWER(email) = LOWER(?)
    `);
    return stmt.get(eventoId, email);
  },

  criar({ eventoId, nome, email }) {
    const stmt = db.prepare(`
      INSERT INTO inscricoes (evento_id, nome, email)
      VALUES (?, ?, ?)
    `);
    const info = stmt.run(eventoId, nome, email);
    return this.buscarPorId(Number(info.lastInsertRowid));
  },

  remover(id) {
    const stmt = db.prepare('DELETE FROM inscricoes WHERE id = ?');
    const info = stmt.run(id);
    return info.changes > 0;
  }
};

module.exports = inscricaoModel;
