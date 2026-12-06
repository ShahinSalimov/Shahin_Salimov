// Cihazda (offline) saxlama: IndexedDB.
// asset: { id, name, kind: "take"|"ai"|"stem"|"master", created (ms), mime, blob?, remoteUrl?,
//          uploadUrl?, uploadedAt? (ms), taskId?, audioId?, duration? (san) }
const DB = "mizrab", VER = 1;
let dbp;
function open() {
  dbp ||= new Promise((res, rej) => {
    const r = indexedDB.open(DB, VER);
    r.onupgradeneeded = () => r.result.createObjectStore("assets", { keyPath: "id" });
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
  return dbp;
}
async function tx(mode, fn) {
  const db = await open();
  return new Promise((res, rej) => {
    const t = db.transaction("assets", mode);
    const req = fn(t.objectStore("assets"));
    t.oncomplete = () => res(req?.result);
    t.onerror = () => rej(t.error);
  });
}
export const putAsset = (a) => tx("readwrite", (s) => s.put(a));
export const getAsset = (id) => tx("readonly", (s) => s.get(id));
export const deleteAsset = (id) => tx("readwrite", (s) => s.delete(id));
export async function listAssets() {
  const all = (await tx("readonly", (s) => s.getAll())) || [];
  return all.sort((a, b) => b.created - a.created);
}
export const newId = () => "a_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
