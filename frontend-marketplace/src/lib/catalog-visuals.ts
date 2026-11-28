const photoIds: Record<string, string[]> = {
  computadoras: [
    "photo-1496181133206-80ce9b88a853",
    "photo-1517336714731-489689fd1ca8",
    "photo-1498050108023-c5249f4df085",
  ],
  pantallas: [
    "photo-1527443224154-c4a3942d3acf",
    "photo-1527864550417-7fd91fc51a46",
    "photo-1593642632823-8f785ba67e45",
  ],
  audio: [
    "photo-1505740420928-5e560c06d30e",
    "photo-1546435770-a3e426bf472b",
    "photo-1484704849700-f032a568e944",
  ],
  perifericos: [
    "photo-1595225476474-87563907a212",
    "photo-1527814050087-3793815479db",
    "photo-1613141411244-0e4ac259d217",
  ],
  accesorios: [
    "photo-1523275335684-37898b6baf30",
    "photo-1511707171634-5f897ff02aa9",
    "photo-1498049794561-7780e7231661",
  ],
  general: [
    "photo-1498049794561-7780e7231661",
    "photo-1550745165-9bc0b252726f",
    "photo-1517336714731-489689fd1ca8",
  ],
};

function photoUrl(id: string, width: number) {
  return `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`;
}

export function getCategoryImage(slug?: string | null) {
  const ids = photoIds[slug || ""] || photoIds.general;
  return photoUrl(ids[0], 1000);
}

export function getProductImage(slug: string | null | undefined, id: number) {
  const ids = photoIds[slug || ""] || photoIds.general;
  const offset = Math.abs(id) % ids.length;
  return photoUrl(ids[offset], 1000);
}
