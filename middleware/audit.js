const db = require('../config/db');

/**
 * Audit middleware
 * Records POST/PUT/DELETE operations (successful responses) into an `audit_logs` table.
 * The middleware attempts to create the table if it doesn't exist.
 */
module.exports = (req, res, next) => {
    const methodsToAudit = ['POST', 'PUT', 'DELETE'];

    // only audit write operations
    if (!methodsToAudit.includes(req.method)) return next();

    // capture request data
    const user = (req.session && req.session.user) ? req.session.user : null;
    const payload = (() => {
        try { return JSON.stringify(req.body || {}); } catch (e) { return '{}'; }
    })();

    // when response finishes, insert audit if successful
    res.on('finish', () => {
        try {
            const status = res.statusCode || 0;
            // only store successful (2xx and 3xx) ops; skip errors
            if (status >= 400) return;

            const createSql = `
                CREATE TABLE IF NOT EXISTS audit_logs (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    user_id INT NULL,
                    username VARCHAR(255) NULL,
                    method VARCHAR(10) NOT NULL,
                    path TEXT NOT NULL,
                    payload TEXT,
                    status INT,
                    ip VARCHAR(45),
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
            `;

            db.query(createSql, (err) => {
                if (err) return; // don't crash on audit failure

                const insertSql = `INSERT INTO audit_logs (user_id, username, method, path, payload, status, ip) VALUES (?, ?, ?, ?, ?, ?, ?)`;
                const params = [
                    user ? user.id : null,
                    user ? user.username : null,
                    req.method,
                    req.originalUrl || req.url,
                    payload,
                    status,
                    req.ip || req.connection && req.connection.remoteAddress || null
                ];

                db.query(insertSql, params, (err2) => {
                    // swallow errors silently
                });
            });
        } catch (e) {
            // ignore
        }
    });

    next();
};
