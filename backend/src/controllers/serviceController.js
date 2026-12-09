
import { pool } from '../config/database.js';
import { ok, fail } from '../utils/response.js';

// Get all active services
export async function listServices(req, res, next) {
  try {
    const requestedPage = Number(req.query.page);
    const requestedLimit = Number(req.query.limit);

    const page =
      Number.isSafeInteger(requestedPage) && requestedPage > 0
        ? Math.min(requestedPage, 1000000)
        : 1;

    const limit =
      Number.isSafeInteger(requestedLimit) && requestedLimit > 0
        ? Math.min(requestedLimit, 50)
        : 12;

    const offset = (page - 1) * limit;

    const where = [
      's.is_active = 1',
      "p.approval_status = 'approved'"
    ];

    const vals = [];

    if (req.query.category) {
      where.push('s.category_id = ?');
      vals.push(req.query.category);
    }

    if (req.query.q) {
      where.push('(s.title LIKE ? OR s.description LIKE ?)');
      vals.push(`%${req.query.q}%`, `%${req.query.q}%`);
    }

    const sql = `
      SELECT
        s.service_id,
        s.title,
        s.description,
        s.price,
        s.duration,
        s.image_url,
        c.name AS category_name,
        u.name AS provider_name,
        p.area AS provider_city
      FROM services s
      JOIN service_providers p
        ON p.provider_id = s.provider_id
      JOIN users u
        ON u.user_id = p.user_id
      JOIN service_categories c
        ON c.category_id = s.category_id
      WHERE ${where.join(' AND ')}
      ORDER BY s.service_id DESC
      LIMIT ${limit} OFFSET ${offset}
    `;

    const [rows] = await pool.execute(sql, vals);

    ok(res, {
      items: rows,
      page,
      limit
    });
  } catch (e) {
    next(e);
  }
}

// Get services of logged-in provider
export async function getMyServices(req, res, next) {
  try {
    const [rows] = await pool.execute(
      `SELECT s.*, c.name AS category_name
       FROM services s
       JOIN service_providers p ON p.provider_id = s.provider_id
       JOIN service_categories c ON c.category_id = s.category_id
       WHERE p.user_id = ?
       ORDER BY s.service_id DESC`,
      [req.user.user_id]
    );

    ok(res, rows);
  } catch (e) {
    next(e);
  }
}

// Get single service
export async function getService(req, res, next) {
  try {
    const [rows] = await pool.execute(
      `SELECT
         s.*,
         c.name AS category_name,
         u.name AS provider_name,
         p.area AS provider_city
       FROM services s
       JOIN service_providers p ON p.provider_id = s.provider_id
       JOIN users u ON u.user_id = p.user_id
       JOIN service_categories c ON c.category_id = s.category_id
       WHERE s.service_id = ? AND s.is_active = 1`,
      [req.params.id]
    );

    if (!rows.length) {
      return fail(res, 'Service not found', 404);
    }

    ok(res, rows[0]);
  } catch (e) {
    next(e);
  }
}

// Create new service
export async function createService(req, res, next) {
  try {
    const {
      category_id,
      title,
      description,
      price,
      duration
    } = req.body;

    if (
      !category_id ||
      !title?.trim() ||
      !description?.trim() ||
      !Number.isFinite(Number(price)) ||
      Number(price) < 0 ||
      !Number.isInteger(Number(duration)) ||
      Number(duration) <= 0
    ) {
      return fail(
        res,
        'Enter a category, title, description, valid price and duration'
      );
    }

    const [providers] = await pool.execute(
      `SELECT provider_id, approval_status
       FROM service_providers
       WHERE user_id = ?`,
      [req.user.user_id]
    );

    if (!providers.length) {
      return fail(res, 'Provider profile not found', 404);
    }

    if (providers[0].approval_status !== 'approved') {
      return fail(
        res,
        'Your provider account must be approved before publishing services',
        403
      );
    }

    const [result] = await pool.execute(
      `INSERT INTO services
       (provider_id, category_id, title, description, price, duration, is_active)
       VALUES (?, ?, ?, ?, ?, ?, 1)`,
      [
        providers[0].provider_id,
        category_id,
        title.trim(),
        description.trim(),
        Number(price),
        Number(duration)
      ]
    );

    ok(res, { service_id: result.insertId }, 'Service created', 201);
  } catch (e) {
    next(e);
  }
}

// Update service
export async function updateService(req, res, next) {
  try {
    const [providers] = await pool.execute(
      `SELECT provider_id
       FROM service_providers
       WHERE user_id = ?`,
      [req.user.user_id]
    );

    if (!providers.length) {
      return fail(res, 'Provider profile not found', 404);
    }

    const {
      title,
      description,
      price,
      duration,
      category_id
    } = req.body;

    const [result] = await pool.execute(
      `UPDATE services
       SET
         title = COALESCE(?, title),
         description = COALESCE(?, description),
         price = COALESCE(?, price),
         duration = COALESCE(?, duration),
         category_id = COALESCE(?, category_id)
       WHERE service_id = ? AND provider_id = ?`,
      [
        title?.trim() || null,
        description?.trim() || null,
        price == null ? null : Number(price),
        duration == null ? null : Number(duration),
        category_id ?? null,
        req.params.id,
        providers[0].provider_id
      ]
    );

    if (!result.affectedRows) {
      return fail(res, 'Service not found or not owned by you', 404);
    }

    ok(res, null, 'Service updated');
  } catch (e) {
    next(e);
  }
}

// Delete (deactivate) service
export async function deleteService(req, res, next) {
  try {
    const [providers] = await pool.execute(
      `SELECT provider_id
       FROM service_providers
       WHERE user_id = ?`,
      [req.user.user_id]
    );

    if (!providers.length) {
      return fail(res, 'Provider profile not found', 404);
    }

    const [result] = await pool.execute(
      `UPDATE services
       SET is_active = 0
       WHERE service_id = ? AND provider_id = ?`,
      [req.params.id, providers[0].provider_id]
    );

    if (!result.affectedRows) {
      return fail(res, 'Service not found', 404);
    }

    ok(res, null, 'Service deactivated');
  } catch (e) {
    next(e);
  }
}

// Upload service image
export async function setServiceImage(req, res, next) {
  try {
    if (!req.file) {
      return fail(res, 'Please select a service image');
    }

    const imageUrl = `/uploads/${req.file.filename}`;

    const [result] = await pool.execute(
      `UPDATE services s
       JOIN service_providers p ON p.provider_id = s.provider_id
       SET s.image_url = ?
       WHERE s.service_id = ? AND p.user_id = ?`,
      [imageUrl, req.params.id, req.user.user_id]
    );

    if (!result.affectedRows) {
      return fail(res, 'Service not found or not owned by you', 404);
    }

    ok(res, { image_url: imageUrl }, 'Service image uploaded');
  } catch (e) {
    next(e);
  }
}
