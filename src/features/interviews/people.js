// The person on the other side of an interview
export const otherPersonIn = (interview, isCompany) =>
  isCompany
    ? `${interview.freelancer_first_name} ${interview.freelancer_last_name}`
    : interview.associate_company || interview.associate_contact || 'Company';

export const isOpen = ({ status }) => ['scheduled', 'accepted', 'in_progress'].includes(status);
