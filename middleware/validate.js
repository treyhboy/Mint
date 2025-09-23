// Simple validation middleware factory

function coerceNumber(value) {
    if (typeof value === 'number') return value;
    if (typeof value === 'string' && value.trim() !== '') {
        const n = Number(value);
        if (!Number.isNaN(n)) return n;
    }
    return NaN;
}

function validateAgainstSchema(body, schema) {
    const errors = [];
    const sanitized = { ...body };

    for (const [key, rule] of Object.entries(schema)) {
        let value = sanitized[key];

        if (rule.required && (value === undefined || value === null || value === '')) {
            errors.push(`${key} is required`);
            continue;
        }
        if (value === undefined || value === null) continue;

        if (rule.type === 'string') {
            if (typeof value !== 'string') value = String(value);
            value = value.trim();
            if (rule.minLen && value.length < rule.minLen) errors.push(`${key} must be at least ${rule.minLen} chars`);
            if (rule.maxLen && value.length > rule.maxLen) errors.push(`${key} must be at most ${rule.maxLen} chars`);
            if (rule.pattern && !rule.pattern.test(value)) errors.push(`${key} is invalid`);
            if (rule.enum && !rule.enum.includes(value)) errors.push(`${key} must be one of ${rule.enum.join(', ')}`);
            sanitized[key] = value;
        } else if (rule.type === 'number') {
            const n = coerceNumber(value);
            if (!Number.isFinite(n)) errors.push(`${key} must be a number`);
            if (rule.min !== undefined && n < rule.min) errors.push(`${key} must be >= ${rule.min}`);
            if (rule.max !== undefined && n > rule.max) errors.push(`${key} must be <= ${rule.max}`);
            sanitized[key] = n;
        }
    }

    return { errors, sanitized };
}

function validate(schema) {
    return function (req, res, next) {
        req.body = req.body || {};
        const { errors, sanitized } = validateAgainstSchema(req.body, schema);
        if (errors.length) {
            return res.status(400).json({ message: errors[0], errors });
        }
        req.body = sanitized;
        next();
    };
}

module.exports = { validate };


