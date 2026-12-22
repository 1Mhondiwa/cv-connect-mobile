// What each kind of account is called
export const ROLES = {
  freelancer: 'Freelancer',
  associate: 'Company',
  ecs_employee: 'Staff',
  admin: 'Administrator',
};

// Companies get a temporary password, which they replace before anything else.
export const needsNewPassword = (user) => user.user_type === 'associate' && !user.has_changed_temp_password;
