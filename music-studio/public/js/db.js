// Cihazda (offline) saxlama: IndexedDB. Əlçatan olmadıqda (məs. sandbox iframe) yaddaşda işləyir.
// asset: { id, name, kind: "take"|"ai"|"stem"|"master", created (ms), mime, blob?, remoteUrl?,
//          uploadUrl?, uploadedAt? (ms), taskId?, audioId?, duration? (san) }
const DB = "mizrab", VER = 1;
const mem = new Map();
let dbp;
function open() {
  dbp ||= new Promise((res) => {
    try {
      const r = indexedDB.open(DB, VER);
      r.onupgradeneeded = () => r.result.createObjectStore("assets", { keyPath: "id" });
      r.onsuccess = () => res(r.result);
      r.onerror = () => res(null);
      r.onblocked = () => res(null);
    } catch { res(null); }
  });
  return dbp;
}
async function tx(mode, fn, fallback) {
  const db = await open();
  if (!db) return fallback();
  try {
    return await new Promise((res, rej) => {
      const t = db.transaction("assets", mode);
      const req = fn(t.objectStore("assets"));
      t.oncomplete = () => res(req?.result);
      t.onerror = () => rej(t.error);
    });
  } catch { return fallback(); }
}
export const putAsset = (a) => { mem.set(a.id, a); return tx("readwrite", (s) => s.put(a), () => a.id); };
export const getAsset = (id) => tx("readonly", (s) => s.get(id), () => mem.get(id));
export const deleteAsset = (id) => { mem.delete(id); return tx("readwrite", (s) => s.delete(id), () => undefined); };
export async function listAssets() {
  const all = (await tx("readonly", (s) => s.getAll(), () => [...mem.values()])) || [];
  return all.sort((a, b) => b.created - a.created);
}
export const newId = () => "a_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
