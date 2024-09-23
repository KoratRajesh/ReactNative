import { getLinkPreviewMeta } from '@api';
import { useAuth } from '../auth';
import { UserSentMessage } from '@types';
import { useRef } from 'react';

type SaveUserProfileAPI = typeof getLinkPreviewMeta;
type APIResponse = Awaited<ReturnType<SaveUserProfileAPI>>;
type QueryData = APIResponse;

const getFirstUrl = (text: string): string => {
  const urlRegex = /(https?:\/\/(?:[-\w]+\.)+[a-zA-Z]{2,}(?:\/[^\s]*)?)/;
  const url = text.match(urlRegex);
  return url ? url[0] : '';
};

const useLinkPreviewData = () => {
  const authToken = useAuth((auth) => auth.token);
  if (!authToken) {
    throw new Error('User not authenticated');
  }
  const linkMapRef = useRef(new Map<string, QueryData>());

  const fetchLinkPreviewData = async (message: UserSentMessage) => {
    if (!linkMapRef.current.has(message.messageId)) {
      if (!(typeof message.content === 'string')) return;
      const url = getFirstUrl(message.content);
      if (!url) return;
      const data = await getLinkPreviewMeta({
        authToken,
        url,
      });
      linkMapRef.current.set(message.messageId, data);
    }

    return linkMapRef.current.get(message.messageId);
  };

  return { fetchLinkPreviewData };

  // const query = useQuery({
  //   queryKey: QueryKeyGenerator.LinkPreviewMeta(),
  //   queryFn: async () => {
  //     if (!linkMapRef.current.has(message.messageId)) {
  //       if (!(typeof message.content === 'string')) return;
  //       const url = getFirstUrl(message.content);
  //       if (!url) return;
  //       const data = await getLinkPreviewMeta({
  //         authToken,
  //         url,
  //       });
  //       linkMapRef.current.set(message.messageId, data);
  //     }

  //     return linkMapRef.current.get(message.messageId);
  //   },
  //   cacheTime: Infinity,
  //   enabled: false,
  //   refetchOnReconnect: true,
  //   refetchOnWindowFocus: true,
  //   retry: REQUEST_RETRY_COUNT,
  //   staleTime: Infinity,
  //   onError: (error: Error) => {
  //     if (onError) {
  //       onError(error);
  //     }

  //     Logger.error({
  //       error: new Error('Failed to fetch self init data'),
  //     });
  //   },
  //   ...options,
  // });

  // return query;
};

export default useLinkPreviewData;
