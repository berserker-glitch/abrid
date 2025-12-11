import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001; // We'll stick to 3001 but serve frontend here too
const DB_FILE = path.join(__dirname, 'db.json');

app.use(cors());
app.use(express.json());

// Serve Static Frontend
app.use(express.static(path.join(__dirname, 'dist')));

// Helper to read DB
const readDb = () => {
  if (!fs.existsSync(DB_FILE)) {
    // New Schema
    return { clients: [], cars: [], logs: [] };
  }
  const raw = fs.readFileSync(DB_FILE, 'utf-8');
  let db;
  try {
    db = raw.trim().length === 0 ? {} : JSON.parse(raw);
  } catch (e) {
    console.error('Failed to parse db.json, resetting to empty schema.', e);
    db = {};
  }

  // --- Migration / Normalization for legacy schema ---
  // If old shape had "vehicles", convert to "cars" with stub clients.
  if (!db || typeof db !== 'object') {
    db = { clients: [], cars: [], logs: [] };
  }
  if (!db.clients) db.clients = [];
  if (!db.cars) db.cars = [];
  if (!db.logs) db.logs = [];

  if (db.vehicles && db.cars.length === 0) {
    db.vehicles.forEach((veh) => {
      const clientId = crypto.randomUUID();
      db.clients.push({
        id: clientId,
        name: 'Client inconnu',
        phone: '',
        createdAt: veh.lastVisit || new Date().toISOString(),
      });
      db.cars.push({
        matricule: veh.matricule,
        clientId,
        make: veh.make || 'Inconnu',
        model: veh.model || '',
        mileage: veh.mileage || 0,
        createdAt: veh.lastVisit || new Date().toISOString(),
      });
    });
    delete db.vehicles;
  }

  // Ensure required fields exist
  db.logs = db.logs.map((log) => ({
    id: log.id || crypto.randomUUID(),
    matricule: log.matricule,
    service: log.service || 'Service',
    status: log.status || 'En cours',
    date: log.date || new Date().toISOString(),
    price: log.price || 0,
    mileageAtService: log.mileageAtService || 0,
  }));

  return db;
};

// Helper to write DB
const writeDb = (data) => {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
};

// --- API ROUTES ---

// GET Full DB (for store hydration)
app.get('/api/db', (req, res) => {
  try {
    const db = readDb();
    res.json(db);
  } catch (error) {
    res.status(500).json({ error: 'Failed to read database' });
  }
});

// POST Create Client & Car
app.post('/api/clients', (req, res) => {
  try {
    const { name, phone, car } = req.body; // car: { matricule, make, model, mileage }
    const db = readDb();

    // Check if matricule exists
    if (db.cars.some(c => c.matricule === car.matricule)) {
      return res.status(400).json({ error: 'Matricule already exists' });
    }

    const newClient = {
      id: crypto.randomUUID(),
      name,
      phone,
      createdAt: new Date().toISOString()
    };

    const newCar = {
      matricule: car.matricule,
      clientId: newClient.id,
      make: car.make,
      model: car.model,
      mileage: car.mileage || 0,
      createdAt: new Date().toISOString()
    };

    db.clients.push(newClient);
    db.cars.push(newCar);
    
    writeDb(db);
    res.status(201).json({ client: newClient, car: newCar });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create client' });
  }
});

// POST Log Service (and update mileage)
app.post('/api/logs', (req, res) => {
  try {
    const { matricule, service, price, newMileage } = req.body;
    const db = readDb();
    
    const carIndex = db.cars.findIndex(c => c.matricule === matricule);
    if (carIndex === -1) {
      return res.status(404).json({ error: 'Car not found' });
    }

    const now = new Date();
    const newLog = {
      id: crypto.randomUUID(),
      matricule,
      service,
      price,
      date: now.toISOString(),
      status: 'En cours',
      mileageAtService: newMileage
    };

    // Update Car Mileage
    db.cars[carIndex].mileage = Math.max(db.cars[carIndex].mileage, newMileage);
    db.logs.unshift(newLog);

    writeDb(db);
    res.status(201).json(newLog);
  } catch (error) {
    res.status(500).json({ error: 'Failed to log service' });
  }
});

// PATCH Update Log Status
app.patch('/api/logs/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const db = readDb();

    const log = db.logs.find(l => l.id === id);
    if (!log) return res.status(404).json({ error: 'Log not found' });

    log.status = status;
    writeDb(db);
    res.json(log);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update log' });
  }
});

// Handle SPA Routing (Send index.html for non-API routes)
app.use((req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
