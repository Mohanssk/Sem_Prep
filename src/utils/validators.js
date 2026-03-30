const isValidEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

const isValidRole = (role) => {
  return ['student', 'teacher'].includes(role);
};

module.exports = {
  isValidEmail,
  isValidRole,
};
