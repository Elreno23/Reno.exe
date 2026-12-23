export type GridIndex = {
  neighbors(cellId: string): string[];
};

export function assertValidGrid(
  scope: string,
  columns: number,
  cells: readonly { id: string }[],
): void {
  if (!Number.isInteger(columns) || columns < 1) {
    throw new Error(`Invalid ${scope} config: columns must be a positive integer`);
  }

  if (cells.length === 0) {
    throw new Error(`Invalid ${scope} config: at least one cell is required`);
  }

  if (cells.length % columns !== 0) {
    throw new Error(`Invalid ${scope} config: cell count must be a multiple of columns`);
  }

  const seen = new Set<string>();
  for (const cell of cells) {
    if (cell.id.length === 0) {
      throw new Error(`Invalid ${scope} config: cell ids must be non-empty`);
    }
    if (seen.has(cell.id)) {
      throw new Error(`Invalid ${scope} config: duplicate cell id "${cell.id}"`);
    }
    seen.add(cell.id);
  }
}

export function createGridIndex(columns: number, ids: readonly string[]): GridIndex {
  const neighborMap = new Map<string, string[]>();

  for (let index = 0; index < ids.length; index += 1) {
    const id = ids[index];
    if (id === undefined) continue;

    const row = Math.floor(index / columns);
    const col = index % columns;
    const neighbors: string[] = [];

    const addNeighbor = (neighborRow: number, neighborCol: number) => {
      if (neighborRow < 0 || neighborCol < 0 || neighborCol >= columns) return;
      const neighborIndex = neighborRow * columns + neighborCol;
      const neighborId = ids[neighborIndex];
      if (neighborId !== undefined) neighbors.push(neighborId);
    };

    addNeighbor(row - 1, col);
    addNeighbor(row + 1, col);
    addNeighbor(row, col - 1);
    addNeighbor(row, col + 1);

    neighborMap.set(id, neighbors);
  }

  return {
    neighbors: (cellId) => neighborMap.get(cellId) ?? [],
  };
}
