const pool = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const register = async (req, res) => {
  const { name, slug, email, password } = req.body;

  if (!name || !slug || !email || !password)
    return res.status(400).json({ error: 'All fields are required' });

  try {
    const existing = await pool.query(
      'SELECT id FROM businesses WHERE email = $1 OR slug = $2',
      [email, slug]
    );
    if (existing.rows.length > 0)
      return res.status(409).json({ error: 'Email or slug already in use' });

    const hash = await bcrypt.hash(password, 10);
    const result = await pool.query(
      'INSERT INTO businesses (name, slug, email, password_hash) VALUES ($1, $2, $3, $4) RETURNING id, name, slug, email',
      [name, slug, email, hash]
    );

    res.status(201).json({ business: result.rows[0] });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: 'Server error' });
  }
};

const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password)
    return res.status(400).json({ error: 'Email and password are required' });

  try {
    const result = await pool.query(
      'SELECT * FROM businesses WHERE email = $1',
      [email]
    );
    const business = result.rows[0];

    if (!business) return res.status(401).json({ error: 'Invalid credentials' });

    const valid = await bcrypt.compare(password, business.password_hash);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign(
      { id: business.id, businessId: business.id },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.json({ token });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { register, login };