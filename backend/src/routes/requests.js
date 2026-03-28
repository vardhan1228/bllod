const express = require("express");
const { query } = require("../db");

const createRequestsRouter = (onRequestCreated) => {
  const router = express.Router();

const normalizeRequest = (row) => ({
  id: row.id,
  patient_name: row.patient_name,
  blood_group: row.blood_group,
  units: row.units,
  hospital: row.hospital,
  city: row.city,
  contact_name: row.contact_name,
  contact_phone: row.contact_phone,
  urgency: row.urgency,
  notes: row.notes,
  latitude: row.latitude,
  longitude: row.longitude,
  status: row.status,
  created_at: row.created_at,
});

router.post("/", async (req, res, next) => {
  try {
    const {
      patient_name,
      blood_group,
      units,
      hospital,
      city,
      contact_name,
      contact_phone,
      urgency,
      notes,
      latitude,
      longitude,
    } = req.body || {};

    if (!blood_group || latitude === undefined || longitude === undefined) {
      return res.status(400).json({ message: "Missing required request fields." });
    }

    const result = await query(
      `INSERT INTO requests
      (patient_name, blood_group, units, hospital, city, contact_name, contact_phone, urgency, notes, latitude, longitude)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        patient_name || null,
        blood_group,
        Number(units || 1),
        hospital || null,
        city || null,
        contact_name || null,
        contact_phone || null,
        urgency || "urgent",
        notes || null,
        Number(latitude),
        Number(longitude),
      ]
    );

    const rows = await query("SELECT * FROM requests WHERE id = ?", [result.insertId]);
    const request = normalizeRequest(rows[0]);

    if (typeof onRequestCreated === "function") {
      await onRequestCreated(request);
    }

    res.status(201).json(request);
  } catch (err) {
    next(err);
  }
});

router.get("/:id/matches/", async (req, res, next) => {
  try {
    const requestId = Number(req.params.id);
    if (!Number.isFinite(requestId)) return res.status(400).json({ message: "Invalid request id." });

    const reqRows = await query("SELECT blood_group, city FROM requests WHERE id = ?", [requestId]);
    if (reqRows.length === 0) return res.status(404).json({ message: "Request not found." });

    const { blood_group, city } = reqRows[0];
    const params = [blood_group];
    let sql = "SELECT id, name, email, phone, blood_group, last_donated FROM donors WHERE blood_group = ? AND available = 1";
    if (city) {
      sql += " AND city = ?";
      params.push(city);
    }

    const donors = await query(sql, params);
    const payload = donors.map((d) => ({
      id: d.id,
      username: d.name,
      email: d.email,
      phone: d.phone,
      blood_group: d.blood_group,
      last_donated: d.last_donated,
    }));

    res.json(payload);
  } catch (err) {
    next(err);
  }
  });

  return router;
};

module.exports = createRequestsRouter;
