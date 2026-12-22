export const nameOf = (conversation) => conversation?.freelancer_name || conversation?.associate_name || 'Conversation';

// A freelancer also sees which company the person writes for.
export const titleOf = (conversation) => [nameOf(conversation), conversation?.associate_company].filter(Boolean).join(', ');
