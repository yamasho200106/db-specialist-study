importScripts('./vendor/sql-wasm.js', './sql-samples.js');

const ready = initSqlJs({locateFile: file => './vendor/' + file});
let database;

self.onmessage = async ({data}) => {
  try {
    const SQL = await ready;
    if (data.action === 'reset' || !database) {
      database?.close();
      database = new SQL.Database();
      database.run(SQL_SETUP);
    }
    if (data.action === 'reset') {
      self.postMessage({reset: true});
      return;
    }
    const results = [];
    let truncated = false;
    for (const statement of database.iterateStatements(data.sql)) {
      let count = 0;
      const values = [];
      while (statement.step()) {
        count++;
        if (count <= 100) values.push(statement.get(null, {useBigInt: true}).map(value =>
          typeof value === 'bigint' ? String(value) :
          value instanceof Uint8Array ? 'BLOB (' + value.length + ' bytes)' : value));
      }
      const columns = statement.getColumnNames();
      if (columns.length && results.length < 12) results.push({columns, values, count});
      else if (columns.length) truncated = true;
    }
    self.postMessage({results, truncated});
  } catch (error) {
    self.postMessage({error: error.message});
  }
};
