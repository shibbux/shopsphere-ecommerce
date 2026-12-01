const jwt = require('jsonwebtoken');
const getJwtSecret = require('../config/jwt');

const generateToken = (userId) =>
  jwt.sign({ id: userId }, getJwtSecret(), { expiresIn: '30d' });

module.exports = generateToken;
