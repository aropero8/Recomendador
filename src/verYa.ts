import { liveQuery } from "dexie";
import { useEffect, useState } from "react";
import { db, getMeta, setMeta } from "./db";
import { inProgress, type Item } from "./types";

/**
 * «Ver ya»: los anime que te apetece ver cuanto antes, en el orden en que los apuntas.
 * Va en meta (no en el item) para que «Actualizar» desde MAL no lo pise, y entra en la copia de seguridad.
 */
const KEY = "verYa";

/** Se puede apuntar un anime que aún no has empezado: ni terminado ni a medias. */
export const canVerYa = (i: Item) => i.type === "anime" && i.status !== "read" && !inProgress(i);

/** Claves apuntadas en «Ver ya»; se actualiza sola al cambiar. */
export function useVerYa() {
  const [keys, setKeys] = useState<string[]>([]);
  useEffect(() => {
    const sub = liveQuery(() => getMeta<string[]>(KEY, [])).subscribe({ next: setKeys, error: () => setKeys([]) });
    return () => sub.unsubscribe();
  }, []);
  return keys;
}

/** Apunta el título en «Ver ya» o lo quita si ya estaba. */
export const toggleVerYa = (key: string) =>
  db.transaction("rw", db.meta, async () => {
    const keys = await getMeta<string[]>(KEY, []);
    await setMeta(KEY, keys.includes(key) ? keys.filter((k) => k !== key) : [...keys, key]);
  });
