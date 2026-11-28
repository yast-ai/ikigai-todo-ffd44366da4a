import type { Answer, Database, Sources, Storage } from './app.contract.d.ts';
import { languages } from './locales.generated';

const path = 'app:/data/ikigai.db';
export const grants = `sqlite.open ${path}`;
let tail: Promise<unknown> = Promise.resolve();
function use<T>(storage: Storage, work: (db: Database) => Promise<T>): Promise<T> {
  const next = tail.then(async () => {
    const db = await storage.sqlite.open(path);
    try {
      await db.execute('CREATE TABLE IF NOT EXISTS tasks (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, pillar TEXT NOT NULL, done INTEGER NOT NULL DEFAULT 0)');
      return await work(db);
    } finally { await db.close(); }
  });
  tail = next.catch(() => {});
  return next;
}
const sources: Sources = {
  locales: () => ({ choices: languages }),
  loadTasks: (_, __, storage) => use(storage, async db =>
    (await db.query('SELECT id, title, pillar, done FROM tasks ORDER BY id DESC')).rows
      .map(([id, title, pillar, done]) => ({ id: String(id), title: String(title), pillar: String(pillar), done: Number(done) === 1 }))),
  saveTask: ([id, title, pillar], _, storage) => use(storage, async db => {
    if (!title.trim() || !['joy', 'growth', 'care', 'presence'].includes(pillar)) return { ok: false };
    if (id) await db.execute('UPDATE tasks SET title = ?, pillar = ? WHERE id = ?', [title, pillar, id]);
    else await db.execute('INSERT INTO tasks (title, pillar) VALUES (?, ?)', [title, pillar]);
    return { ok: true };
  }),
  toggleTask: ([id, done], _, storage) => use(storage, async db => {
    await db.execute('UPDATE tasks SET done = ? WHERE id = ?', [Number(done), id]);
    return { ok: true };
  }),
  deleteTask: ([id], _, storage) => use(storage, async db => {
    await db.execute('DELETE FROM tasks WHERE id = ?', [id]);
    return { ok: true };
  }),
};
export const answer: Answer = (source, args, store, storage, native) => sources[source](args, store, storage, native);
