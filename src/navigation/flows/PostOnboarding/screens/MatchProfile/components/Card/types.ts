import { OtherProfile } from '@types';

interface Props {
  userData: OtherProfile;
  paddingBottom?: number;
  showRematch?: boolean;
  showReplyButton?: boolean;
}

interface CardWithDataProps {
  userId: number;
  paddingBottom?: number;
  showRematch?: boolean;
  showReplyButton?: boolean;
}

export type { CardWithDataProps, Props };
