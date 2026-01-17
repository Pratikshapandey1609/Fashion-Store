// Data model constants and validation helpers

export const OccasionType = {
  WEDDING: 'wedding',
  PARTY: 'party',
  COLLEGE: 'college',
  SCHOOL: 'school',
  FORMAL: 'formal',
  CASUAL: 'casual',
  BUSINESS: 'business',
  DATE_NIGHT: 'date-night',
  VACATION: 'vacation',
  SPORTS: 'sports',
  FESTIVAL: 'festival',
  GRADUATION: 'graduation'
};

export const UserRole = {
  CUSTOMER: 'customer',
  SELLER: 'seller',
  ADMIN: 'admin',
  SUPER_ADMIN: 'superadmin'
};

// Validation helpers
export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePassword = (password) => {
  // At least 8 characters, 1 uppercase, 1 lowercase, 1 number
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/;
  return passwordRegex.test(password);
};

export const validatePhoneNumber = (phone) => {
  const phoneRegex = /^\+?[\d\s\-()]{10,}$/;
  return phoneRegex.test(phone);
};