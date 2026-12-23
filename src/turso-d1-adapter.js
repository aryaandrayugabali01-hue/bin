function normalizeArgument(value) {
  if (value === undefined) return null;
  if (value instanceof Date) return value.toISOString();
  if (typeof value === 'boolean') return value ? 1 : 0;
  if (typeof value === 'bigint' && value <= BigInt(Number.MAX_SAFE_INTEGER) && value >= BigInt(Number.MIN_SAFE_INTEGER)) {
    return Number(value);
  }
  return value;
}

function normalizeRow(row, columns = []) {
  if (row == null) return null;
  if (typeof row.toJSON === 'function') return row.toJSON();

  if (Array.isArray(row)) {
    return Object.fromEntries(columns.map((column, index) => [column, row[index]]));
  }

  if (typeof row === 'object') {
    const result = {};
    for (const column of columns) result[column] = row[column];
    if (columns.length) return result;
    return { ...row };
  }

  return row;
}

function safeLastInsertRowId(value) {
  if (value == null) return 0;
  const number = Number(value);
  return Number.isSafeInteger(number) ? number : String(value);
}

function toD1Result(result, includeRows = true) {
  const columns = Array.isArray(result?.columns) ? result.columns : [];
  const rows = Array.isArray(result?.rows)
    ? result.rows.map(row => normalizeRow(row, columns))
    : [];

  return {
    success: true,
    results: includeRows ? rows : [],
    meta: {
      changes: Number(result?.rowsAffected || 0),
      last_row_id: safeLastInsertRowId(result?.lastInsertRowid),
      changed_db: Number(result?.rowsAffected || 0) > 0,
      rows_read: rows.length,
      rows_written: Number(result?.rowsAffected || 0)
    }
  };
}

class TursoD1PreparedStatement {
  constructor(client, sql, args = []) {
    this.client = client;
    this.sql = String(sql || '');
    this.args = args.map(normalizeArgument);
  }

  bind(...args) {
    return new TursoD1PreparedStatement(this.client, this.sql, args);
  }

  toLibsqlStatement() {
    return { sql: this.sql, args: this.args };
  }

  async all() {
    const result = await this.client.execute(this.toLibsqlStatement());
    return toD1Result(result, true);
  }

  async first(columnName) {
    const result = await this.client.execute(this.toLibsqlStatement());
    const row = result?.rows?.[0];
    if (row == null) return null;
    const normalized = normalizeRow(row, result?.columns || []);
    return columnName == null ? normalized : normalized?.[columnName] ?? null;
  }

  async run() {
    const result = await this.client.execute(this.toLibsqlStatement());
    return toD1Result(result, false);
  }

  async raw() {
    const result = await this.client.execute(this.toLibsqlStatement());
    const columns = Array.isArray(result?.columns) ? result.columns : [];
    return (result?.rows || []).map(row => columns.map(column => row[column]));
  }
}

/**
 * Minimal Cloudflare D1-compatible surface backed by a libSQL client.
 * SQL remains SQLite/libSQL; batch() is atomic and runs in write mode.
 */
export function createTursoD1Adapter(client) {
  if (!client || typeof client.execute !== 'function' || typeof client.batch !== 'function') {
    throw new TypeError('A compatible libSQL client is required.');
  }

  return {
    prepare(sql) {
      return new TursoD1PreparedStatement(client, sql);
    },

    async batch(statements) {
      if (!Array.isArray(statements)) {
        throw new TypeError('D1 batch expects an array of prepared statements.');
      }
      const libsqlStatements = statements.map(statement => {
        if (!(statement instanceof TursoD1PreparedStatement) || statement.client !== client) {
          throw new TypeError('D1 batch received a statement from another database client.');
        }
        return statement.toLibsqlStatement();
      });
      const results = await client.batch(libsqlStatements, 'write');
      return results.map(result => toD1Result(result, true));
    },

    async exec(sql) {
      if (typeof client.executeMultiple !== 'function') {
        throw new TypeError('The libSQL client does not support executeMultiple().');
      }
      await client.executeMultiple(String(sql || ''));
      return { count: 0, duration: 0, success: true };
    }
  };
}
