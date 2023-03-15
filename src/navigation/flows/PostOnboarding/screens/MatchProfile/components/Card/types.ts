import type { UserProfile } from '@types';

interface Props {
  userData: UserProfile;
}

interface CardWithDataProps {
  userId: number;
}

export type { CardWithDataProps, Props };
