const jwt = require('jsonwebtoken');

const requireAuth = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ message: 'Authentication required' });
        }

        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'super_secret_jwt_key_that_should_be_changed_in_prod');

        // Attach user payload (must contain id and synagogueId) to request
        req.user = decoded;

        if (!req.user.synagogueId) {
            return res.status(403).json({ message: 'Access denied: No synagogue context found' });
        }

        next();
    } catch (error) {
        return res.status(401).json({ message: 'Invalid or expired token', error: error.message });
    }
};

module.exports = { requireAuth };
