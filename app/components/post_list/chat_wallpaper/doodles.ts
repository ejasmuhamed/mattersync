// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

// Line drawings on a 24x24 grid, drawn for this app.
const doodles = [

    // Speech bubble
    'M4 5h16v11h-9l-4 4v-4H4zM8 9h8M8 12h5',

    // Heart
    'M12 20C5 15 3 12 3 8.5a4.5 4.5 0 0 1 9-1.5a4.5 4.5 0 0 1 9 1.5C21 12 19 15 12 20z',

    // Paper plane
    'M3 11L21 3l-6 18l-4-8zM11 13L21 3',

    // Mug
    'M4 9h12v7a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM16 11h2a2.5 2.5 0 0 1 0 5h-2M8 3v3M12 3v3',

    // Star
    'M12 3l2.6 5.8l6.4.7l-4.8 4.3l1.4 6.2L12 16.8L6.4 20l1.4-6.2L3 9.5l6.4-.7z',

    // Music note
    'M9 18V5l10-2v13M9 18a2.5 2.5 0 1 1-5 0a2.5 2.5 0 1 1 5 0M19 16a2.5 2.5 0 1 1-5 0a2.5 2.5 0 1 1 5 0',

    // Cloud
    'M7 18a4 4 0 0 1 0-8a5.5 5.5 0 0 1 10.5 1a3.5 3.5 0 0 1 0 7z',

    // Camera
    'M3 8h4l2-3h6l2 3h4v11H3zM16 13a4 4 0 1 1-8 0a4 4 0 1 1 8 0',

    // Leaf
    'M5 19C3 9 10 4 20 4c0 10-5 17-15 15zM5 19L14 10',

    // Envelope
    'M3 6h18v12H3zM3 7l9 7l9-7',

    // Balloon
    'M12 16c-4 0-6-4-6-7a6 6 0 0 1 12 0c0 3-2 7-6 7zM11 18h2l-1-2zM12 18c-2 2 1 3 0 5',

    // Moon
    'M19 15A8 8 0 1 1 10 4a6.5 6.5 0 0 0 9 11z',

    // Gift
    'M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7C9 7 7 6 8 4s4 0 4 3c0-3 3-5 4-3s-1 3-4 3',

    // Smile
    'M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0M8.5 9.5v.5M15.5 9.5v.5M8 14c2 3 6 3 8 0',

    // Umbrella
    'M3 12a9 9 0 0 1 18 0zM12 3V2M12 12v7a2 2 0 0 1-4 0',

    // Light bulb
    'M9 17c0-3-3-4-3-8a6 6 0 0 1 12 0c0 4-3 5-3 8zM10 20h4',

    // Clock
    'M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0M12 7v5l4 2',

    // Ice cream
    'M7 11l5 11l5-11zM7 11a5 5 0 1 1 10 0',

    // Pencil
    'M4 20l1-5L16 4l4 4L9 19zM14 6l4 4',

    // Fish
    'M3 12c4-6 10-6 14 0c-4 6-10 6-14 0zM17 12l4-4v8zM7.5 11v.5',
];

const COLUMNS = 5;
const ROWS = 6;
const CELL = 50;
const ANGLES = [-14, 10, -6, 18, -20, 4, 12];
const GRID_CENTER = 12;

export const TILE_WIDTH = COLUMNS * CELL;
export const TILE_HEIGHT = ROWS * CELL;

type Placement = {key: string; path: string; transform: string};

/** Where each drawing sits in the repeating tile. Everything stays inside its cell, so the tile's edges always meet. */
export const placements: Placement[] = Array.from({length: COLUMNS * ROWS}, (_, index) => {
    const row = Math.floor(index / COLUMNS);
    const column = index % COLUMNS;

    // A step that shares no factor with the count visits every drawing before repeating one.
    const path = doodles[(index * 7) % doodles.length];
    const x = (column * CELL) + 10 + ((index * 5) % 7);
    const y = (row * CELL) + (column % 2 ? 20 : 8);
    const angle = ANGLES[index % ANGLES.length];

    return {
        key: `${row}-${column}`,
        path,
        transform: `translate(${x} ${y}) rotate(${angle} ${GRID_CENTER} ${GRID_CENTER})`,
    };
});
