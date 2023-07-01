import type { ReactNode } from 'react';

import type { ContactListQueryPageItem } from '@hooks';

export interface Props {
  children?: ReactNode;
  selectedContacts: Map<
    ContactListQueryPageItem['id'],
    ContactListQueryPageItem
  >;
  onSearch: () => void;
  onSelect: (contact: ContactListQueryPageItem) => void;
}
