import { LastMessageDetails, TicketStatus } from '@types';

export type OpenTicketStatusProps = {
  booUri: string;
  lastMessage?: LastMessageDetails;
  queryStatus?: TicketStatus;
};
