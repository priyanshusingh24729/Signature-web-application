import jwt from 'jsonwebtoken';

export const generateToken = (userId, role, expiresIn = '7d') => {
  return jwt.sign(
    { id: userId, role },
    process.env.JWT_SECRET,
    { expiresIn }
  );
};

export const generateRefreshToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: process.env.JWT_REFRESH_EXPIRE || '30d' }
  );
};

export const verifyToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    return null;
  }
};

export const generateSigningLink = (documentId, signerId, expiresIn = '7d') => {
  const payload = {
    documentId,
    signerId,
    type: 'signing_link',
  };

  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn });
};

export const verifySigningLink = (token) => {
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.type !== 'signing_link') {
      return null;
    }
    return decoded;
  } catch (error) {
    return null;
  }
};
