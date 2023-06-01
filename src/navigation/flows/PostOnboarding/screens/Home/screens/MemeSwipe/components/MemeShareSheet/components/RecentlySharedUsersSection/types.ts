import type { RecentlySharedUser } from '@hooks';

export interface Props {
  selectedUsers: Map<number, RecentlySharedUser>;
  onSelect: (user: RecentlySharedUser) => void;
}
