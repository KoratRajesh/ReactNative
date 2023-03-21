import { fetcher, getHeaders } from '../../../utils';

import type {
  ReactToMatchAPIPayload,
  ReactToMatchAPIRawPayload,
  ReactToMatchAPIResponse,
} from './types';

const PATH_PREFIX = '/v1/matches';

const reactToMatch = async ({
  authToken,
  abortSignal,
  matchId,
  note,
  status,
}: ReactToMatchAPIPayload) => {
  const payload: ReactToMatchAPIRawPayload = { status: status === 'schmooze' };
  if (note) {
    payload.note_text = note;
  }

  const { success } = await fetcher<ReactToMatchAPIResponse>(
    `${PATH_PREFIX}/${matchId}/action`,
    {
      body: JSON.stringify(payload),
      headers: getHeaders({ authToken }),
      method: 'POST',
      signal: abortSignal,
    }
  );

  if (!success) {
    throw new Error('Failed to react to message');
  }
};

export { reactToMatch };
