import { OtherProfile } from '@types';

interface Props {
  userData: OtherProfile;
  paddingBottom?: number;
  showRematch?: boolean;
}

interface CardWithDataProps {
  userId: number;
  paddingBottom?: number;
  showRematch?: boolean;
}

export type { CardWithDataProps, Props };
