export const maskEmail = (email: string) => {
  const parts = email.split('@');
  const username = parts[0];
  const domain = parts[1];

  // Create a string of asterisks of the same length as the username
  const maskedUsername = '*'.repeat(username.length - 2);

  // Create the masked email address
  const maskedEmail = username.substring(0, 2) + maskedUsername + '@' + domain;

  return maskedEmail;
};

// Export formatters
export * from './formatters';
