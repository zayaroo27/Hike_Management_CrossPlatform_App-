import * as SQLite from 'expo-sqlite';

let db;

export async function getDatabase() {
  if (db) return db;
  try {
    db = await SQLite.openDatabaseAsync('hikes.db');
    if (!db) {
      throw new Error('Failed to open database');
    }
    await initializeSchema(db);
    return db;
  } catch (error) {
    console.error('Error opening database:', error);
    db = null;
    throw error;
  }
}

async function initializeSchema(database) {
  // Hikes table
  await database.execAsync(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS hikes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      location TEXT NOT NULL,
      date TEXT NOT NULL,
      parkingAvailable INTEGER NOT NULL,
      lengthKm REAL NOT NULL,
      difficulty TEXT NOT NULL,
      description TEXT,
      extra1 TEXT,
      extra2 TEXT,
      photoUri TEXT,
      latitude REAL,
      longitude REAL
    );
    CREATE INDEX IF NOT EXISTS idx_hikes_name ON hikes(name);
    CREATE INDEX IF NOT EXISTS idx_hikes_location ON hikes(location);
    CREATE INDEX IF NOT EXISTS idx_hikes_date ON hikes(date);
  `);
  await ensureColumn(database, 'hikes', 'photoUri', 'TEXT');
  await ensureColumn(database, 'hikes', 'latitude', 'REAL');
  await ensureColumn(database, 'hikes', 'longitude', 'REAL');

  // Observations table
  await database.execAsync(`
    CREATE TABLE IF NOT EXISTS observations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      hikeId INTEGER NOT NULL,
      observation TEXT NOT NULL,
      observedAt TEXT NOT NULL,
      comments TEXT,
      photoUri TEXT,
      FOREIGN KEY (hikeId) REFERENCES hikes(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_observations_hikeId ON observations(hikeId);
  `);
  await ensureColumn(database, 'observations', 'photoUri', 'TEXT');
}


async function ensureColumn(database, table, column, definition) {
  const cols = await database.getAllAsync(`PRAGMA table_info(${table})`);
  const exists = cols.some((col) => col.name === column);
  if (!exists) {
    await database.runAsync(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
}

// Hike CRUD
export async function createHike(hike) {
  const database = await getDatabase();
  const {
    name,
    location,
    date,
    parkingAvailable,
    lengthKm,
    difficulty,
    description,
    extra1,
    extra2,
    photoUri,
    latitude,
    longitude,
  } = hike;

  const result = await database.runAsync(
    `INSERT INTO hikes
     (name, location, date, parkingAvailable, lengthKm, difficulty, description, extra1, extra2, photoUri, latitude, longitude)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      name,
      location,
      date,
      parkingAvailable ? 1 : 0,
      Number(lengthKm),
      difficulty,
      description ?? null,
      extra1 ?? null,
      extra2 ?? null,
      photoUri ?? null,
      latitude ?? null,
      longitude ?? null,
    ]
  );
  return result.lastInsertRowId;
}

export async function updateHike(id, hike) {
  try {
    const database = await getDatabase();
    const {
      name,
      location,
      date,
      parkingAvailable,
      lengthKm,
      difficulty,
      description,
      extra1,
      extra2,
      photoUri,
      latitude,
      longitude,
    } = hike;
    
    if (!id) {
      throw new Error('Hike ID is required for update');
    }
    
    await database.runAsync(
      `UPDATE hikes SET
        name=?, location=?, date=?, parkingAvailable=?, lengthKm=?, difficulty=?, description=?, extra1=?, extra2=?, photoUri=?, latitude=?, longitude=?
       WHERE id=?`,
      [
        name,
        location,
        date,
        parkingAvailable ? 1 : 0,
        Number(lengthKm),
        difficulty,
        description ?? null,
        extra1 ?? null,
        extra2 ?? null,
        photoUri ?? null,
        latitude ?? null,
        longitude ?? null,
        id,
      ]
    );
  } catch (error) {
    console.error('Error in updateHike:', error);
    throw error;
  }
}

export async function deleteHike(id) {
  const database = await getDatabase();
  await database.runAsync(`DELETE FROM hikes WHERE id=?`, [id]);
}

export async function getHike(id) {
  const database = await getDatabase();
  const row = await database.getFirstAsync(`SELECT * FROM hikes WHERE id=?`, [id]);
  return normalizeHike(row);
}

export async function listHikes() {
  const database = await getDatabase();
  const rows = await database.getAllAsync(`SELECT * FROM hikes ORDER BY date DESC, name ASC`);
  return rows.map(normalizeHike);
}

export async function searchHikes({ name, location, minLengthKm, maxLengthKm, date }) {
  try {
    const database = await getDatabase();
    if (!database) {
      throw new Error('Database connection is not available');
    }
    
    const clauses = [];
    const params = [];
    
    if (name && name.trim()) {
      clauses.push(`name LIKE ?`);
      params.push(`%${name.trim()}%`);
    }
    if (location && location.trim()) {
      clauses.push(`location LIKE ?`);
      params.push(`%${location.trim()}%`);
    }
    if (minLengthKm != null && minLengthKm !== '' && !isNaN(Number(minLengthKm))) {
      clauses.push(`lengthKm >= ?`);
      params.push(Number(minLengthKm));
    }
    if (maxLengthKm != null && maxLengthKm !== '' && !isNaN(Number(maxLengthKm))) {
      clauses.push(`lengthKm <= ?`);
      params.push(Number(maxLengthKm));
    }
    if (date && date.trim()) {
      clauses.push(`date = ?`);
      params.push(date.trim());
    }
    
    const where = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
    const query = `SELECT * FROM hikes ${where} ORDER BY date DESC, name ASC`;
    
    // Ensure params array matches the number of placeholders
    const rows = await database.getAllAsync(query, params);
    return rows ? rows.map(normalizeHike) : [];
  } catch (error) {
    console.error('Error in searchHikes:', error);
    console.error('Query params:', { name, location, minLengthKm, maxLengthKm, date });
    throw error;
  }
}

function normalizeHike(row) {
  if (!row) return null;
  return {
    ...row,
    parkingAvailable: row.parkingAvailable === 1,
    photoUri: row.photoUri ?? null,
    latitude: row.latitude != null ? Number(row.latitude) : null,
    longitude: row.longitude != null ? Number(row.longitude) : null,
  };
}



// Observations CRUD
export async function createObservation(hikeId, observation) {
  const database = await getDatabase();
  const { observationText, observedAt, comments, photoUri } = observation; // Add photoUri
  const result = await database.runAsync(
    `INSERT INTO observations (hikeId, observation, observedAt, comments, photoUri) VALUES (?, ?, ?, ?, ?)`, // Add photoUri
    [hikeId, observationText, observedAt, comments ?? null, photoUri ?? null] // Add photoUri
  );
  return result.lastInsertRowId;
}

export async function listObservationsForHike(hikeId) {
  const database = await getDatabase();
  const rows = await database.getAllAsync(
    `SELECT * FROM observations WHERE hikeId = ? ORDER BY observedAt DESC, id DESC`,
    [hikeId]
  );
  return rows;
}

export async function updateObservation(id, data) {
  const database = await getDatabase();
  const { observationText, observedAt, comments } = data;
  await database.runAsync(
    `UPDATE observations SET observation=?, observedAt=?, comments=? WHERE id=?`,
    [observationText, observedAt, comments ?? null, id]
  );
}

export async function deleteObservation(id) {
  const database = await getDatabase();
  await database.runAsync(`DELETE FROM observations WHERE id=?`, [id]);
}

export const getObservation = async (id) => {
  const db = await getDatabase(); // Fix: Use getDatabase() instead of getDBConnection
  const results = await db.getAllAsync('SELECT * FROM observations WHERE id = ?', [id]);
  return results.length > 0 ? results[0] : null;
};

// Delete entire database
export async function deleteDatabase() {
  const database = await getDatabase();
  
  // Delete all data from tables (this works even if database is open)
  await database.execAsync(`
    DELETE FROM observations;
    DELETE FROM hikes;
  `);
  
  console.log('All data deleted from database');
  
  // Reset the db variable so a fresh connection will be created
  db = null;
  
  // Try to close and delete the file, but don't throw error if it fails
  // The data is already cleared, so file deletion is optional
  // In Expo Go, the file may be locked and cannot be deleted, which is fine
  try {
    await database.closeAsync();
    // Wait for close to complete
    await new Promise(resolve => setTimeout(resolve, 200));
    await SQLite.deleteDatabaseAsync('hikes.db');
    console.log('Database file deleted successfully');
  } catch (deleteError) {
    // Silently ignore file deletion errors - data is already cleared
    // This is expected in Expo Go where the database file may be locked
    // Don't log as error, just as info since the important part (data deletion) succeeded
    console.log('Note: Database file could not be deleted (may be in use), but all data has been cleared');
  }
}


