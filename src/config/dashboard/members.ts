/* src/config/dashboard/members.ts */
export const MEMBERS_COPY = {
  HEADER: {
    TITLE: 'Members & Access',
    SUBTITLE: 'Identity verification, owner names, and multi-business workspace links.',
    LINK_BTN: 'Link Storefront',
  },
  TABS: {
    ALL: 'All',
    STAFF: 'Staff',
    CLIENTS: 'Clients',
    BETA: 'Beta',
  },
  SEARCH_PLACEHOLDER: 'Search by name, email, or business...',
  ROLES: {
    ADMIN: 'Admin',
    STAFF: 'Staff',
    CLIENT_OWNER: 'Client Owner',
    BETA: 'Beta',
    LINKED_MEMBER: 'Linked Access',
  },
  LABELS: {
    PRIMARY_TAG: 'Primary',
    LINKED_TAG: 'Linked',
    INTERNAL_PLATFORM: 'Internal Platform',
    EMPTY_LIST: 'No matching members found.',
    EDIT_NAME_PLACEHOLDER: 'Enter owner full name...',
    SAVE_NAME: 'Save',
    UNLINK_CONFIRM:
      'Remove this linked storefront access? If these two accounts are linked both ways, the matching reverse link will also be removed.',
    REMOVE_PROFILE_TITLE: 'Remove unassigned profile',
    REMOVE_PROFILE_CONFIRM:
      'Permanently delete this unassigned account from Members & Access? This cannot be undone.',
  },
  LINK_MODAL: {
    TITLE: 'Link Multi-Business Access',
    SUBTITLE: 'Grant one login email access to an additional storefront workspace.',
    EMAIL_LABEL: 'Login Email Address',
    EMAIL_PLACEHOLDER: 'owner@business.com',
    STOREFRONT_LABEL: 'Storefront to Connect',
    STOREFRONT_PLACEHOLDER: 'Select a storefront...',
    ROLE_LABEL: 'Access Role',
    ROLE_OWNER: 'Co-Owner / Full Portal',
    ROLE_MANAGER: 'Manager / Editor',
    BIDIRECTIONAL_LABEL: 'Sync both ways (Recommended)',
    BIDIRECTIONAL_HINT:
      'Also links the selected storefront’s owner email back to this user’s storefront(s) so both logins stay mirrored.',
    HELPER:
      'Once linked, signing in with either email automatically shows both businesses inside their Portal workspace switcher and phone app.',
    CANCEL_BTN: 'Cancel',
    SUBMIT_BTN: 'Link Workspace',
    SUBMITTING_BTN: 'Linking...',
  },
};
