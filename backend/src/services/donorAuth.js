const bcrypt = require("bcryptjs");
const { query } = require("../db");
const { signToken } = require("../middleware/auth");

const normalizeDonor = (row) => ({
  _id: row.id,
  id: row.id,
  name: row.name,
  age: row.age,
  gender: row.gender,
  bloodGroup: row.blood_group,
  phone: row.phone,
  email: row.email,
  city: row.city,
  address: row.address,
  lastDonated: row.last_donated,
  medicalConditions: row.medical_conditions,
  available: Boolean(row.available),
  totalDonations: row.total_donations || 0,
});

const registerDonor = async (payload) => {
  const {
    name,
    age,
    gender,
    bloodGroup,
    phone,
    email,
    city,
    address,
    lastDonated,
    medicalConditions,
    password,
  } = payload || {};

  if (!name || !age || !gender || !bloodGroup || !phone || !city || !password) {
    const err = new Error("Missing required donor fields.");
    err.status = 400;
    throw err;
  }

  if (String(password).length < 6) {
    const err = new Error("Password must be at least 6 characters.");
    err.status = 400;
    throw err;
  }

  const existing = await query("SELECT id FROM donors WHERE phone = ? LIMIT 1", [phone]);
  if (existing.length > 0) {
    const err = new Error("Donor with this phone already exists.");
    err.status = 409;
    throw err;
  }

  const passwordHash = await bcrypt.hash(String(password), 10);

  const result = await query(
    `INSERT INTO donors
    (name, age, gender, blood_group, phone, email, city, address, last_donated, medical_conditions, password_hash)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      name,
      Number(age),
      gender,
      bloodGroup,
      phone,
      email || null,
      city,
      address || null,
      lastDonated || null,
      medicalConditions || null,
      passwordHash,
    ]
  );

  const donorId = result.insertId;
  const rows = await query("SELECT * FROM donors WHERE id = ?", [donorId]);
  const donor = normalizeDonor(rows[0]);
  const token = signToken({ donorId, phone });

  return { donor, token, donorId };
};

module.exports = { normalizeDonor, registerDonor };
