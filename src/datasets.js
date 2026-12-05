// Park datasets kept in the repository as JSON (data/<park>/<name>.json): the project's small database.
// © 2026 Antonio Leonardo Pérez Pereira. Todos los derechos reservados.

/** Datasets available per park. */
export const DATASETS = {
  'picos-de-europa': ['senderos', 'wikiloc', 'estaciones', 'seguridad', 'fauna', 'recursos'],
};

/** Path of a dataset, relative to the site root. */
export const datasetPath = (parkId, name) => `data/${parkId}/${name}.json`;

/** Loads every dataset of a park; missing or failing ones come back as null. */
export async function loadDatasets(parkId) {
  const names = DATASETS[parkId] ?? [];
  const entries = await Promise.all(names.map(async (name) => {
    try {
      const res = await fetch(datasetPath(parkId, name));
      return [name, res.ok ? await res.json() : null];
    } catch {
      return [name, null];
    }
  }));
  return Object.fromEntries(entries);
}
