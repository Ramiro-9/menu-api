const pool = require('../config/db');

const getMenu = async (req, res) => {
  const { slug } = req.params;

  try {
    const business = await pool.query(
      'SELECT id, name, slug FROM businesses WHERE slug = $1',
      [slug]
    );

    if (business.rows.length === 0)
      return res.status(404).json({ error: 'Business not found' });

    const b = business.rows[0];

    const categories = await pool.query(
      'SELECT * FROM categories WHERE business_id = $1 ORDER BY order_index',
      [b.id]
    );

    const products = await pool.query(
      'SELECT * FROM products WHERE business_id = $1 AND available = TRUE ORDER BY category_id',
      [b.id]
    );

    const menu = categories.rows.map(cat => ({
      ...cat,
      products: products.rows.filter(p => p.category_id === cat.id)
    }));

    res.json({ business: b, menu });
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { getMenu };