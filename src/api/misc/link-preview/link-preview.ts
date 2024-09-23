import * as Types from './types';
import { fetcher, getHeaders } from '../../utils';
/**
 * Retrieves the report reasons from the server.
 *
 * @param {Types.BasePayload} options - The options for retrieving the report reasons.
 * @param {string} options.authToken - The authentication token for accessing the server.
 * @return {Promise<Types.ReportReasonsResponse>} The report reasons retrieved from the server.
 */
const getLinkPreviewMeta = async ({
  authToken,
  url,
}: Types.FetchPreviewDataPayload) => {
  const { data } = await fetcher<Types.FetchPreviewDataResponse>(
    `/link-preview-metadata?text=${url}`,
    {
      headers: getHeaders({ authToken }),
    }
  );
  if (!data) return;
  const { site_name, ...rest } = data;
  return {
    ...rest,
    siteName: site_name,
  };
};

export { getLinkPreviewMeta };
