const pool = require('../config/db');

// Categorias
const getCategories = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM categories WHERE business_id = $1 ORDER BY order_index',
      [req.businessId]
    );
    res.json(result.rows);
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
};

const createCategory = async (req, res) => {
  const { name, order_index } = req.body;
  if (!name) return res.status(400).json({ error: 'Name is required' });

  try {
    const result = await pool.query(
      'INSERT INTO categories (business_id, name, order_index) VALUES ($1, $2, $3) RETURNING *',
      [req.businessId, name, order_index || 0]
    );
    res.status(201).json(result.rows[0]);
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
};

const deleteCategory = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query(
      'DELETE FROM categories WHERE id = $1 AND business_id = $2 RETURNING id',
      [id, req.businessId]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ error: 'Category not found' });
    res.json({ message: 'Category deleted' });
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
};

// Productos
const getProducts = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM products WHERE business_id = $1 ORDER BY category_id',
      [req.businessId]
    );
    res.json(result.rows);
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
};

const createProduct = async (req, res) => {
  const { category_id, name, description, price, image_url } = req.body;
  if (!category_id || !name || !price)
    return res.status(400).json({ error: 'category_id, name and price are required' });

  try {
    const result = await pool.query(
      'INSERT INTO products (category_id, business_id, name, description, price, image_url) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [category_id, req.businessId, name, description, price, image_url]
    );
    res.status(201).json(result.rows[0]);
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
};

const updateProduct = async (req, res) => {
  const { id } = req.params;
  const { name, description, price, image_url, available } = req.body;

  try {
    const result = await pool.query(
      `UPDATE products SET
        name = COALESCE($1, name),
        description = COALESCE($2, description),
        price = COALESCE($3, price),
        image_url = COALESCE($4, image_url),
        available = COALESCE($5, available)
       WHERE id = $6 AND business_id = $7 RETURNING *`,
      [name, description, price, image_url, available, id, req.businessId]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ error: 'Product not found' });
    res.json(result.rows[0]);
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
};

const deleteProduct = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query(
      'DELETE FROM products WHERE id = $1 AND business_id = $2 RETURNING id',
      [id, req.businessId]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ error: 'Product not found' });
    res.json({ message: 'Product deleted' });
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { getCategories, createCategory, deleteCategory, getProducts, createProduct, updateProduct, deleteProduct };