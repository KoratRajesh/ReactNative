import { OtherProfile } from '@types';

interface Props {
  userData: OtherProfile;
  paddingBottom?: number;
}

interface CardWithDataProps {
  userId: number;
  paddingBottom?: number;
}

export type { CardWithDataProps, Props };
