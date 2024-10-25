import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';

import { UserSentMessage } from '@types';
import { getLinkPreviewMeta } from '@api';
import { useAuth } from '../auth';

type SaveUserProfileAPI = typeof getLinkPreviewMeta;
type APIResponse = Awaited<ReturnType<SaveUserProfileAPI>>;
type QueryData = APIResponse;

interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
  message: UserSentMessage;
  onGenerateLinkPreview: (message: UserSentMessage) => void;
  isCommunityChat: boolean;
}

const getFirstUrl = (text: string): string => {
  const urlRegex = /(https?:\/\/(?:[-\w]+\.)+[a-zA-Z]{2,}(?:\/[^\s]*)?)/;
  const url = text.match(urlRegex);
  return url ? url[0] : '';
};

const useLinkPreviewData = <T = QueryData>({
  onError,
  message,
  onGenerateLinkPreview,
  isCommunityChat,
  ...options
}: Options<T>) => {
  const authToken = useAuth((auth) => auth.token);
  if (!authToken) {
    throw new Error('User not authenticated');
  }

  const query = useQuery({
    queryKey: QueryKeyGenerator.LinkPreviewMeta(message.messageId),
    queryFn: async () => {
      if (message.type !== 'text') return null;
      if (message.linkPreviewInfo) {
        const linkPreviewData = {
          ...message.linkPreviewInfo,
          linkFavicon: message.linkPreviewInfo.linkFavicon ?? '',
        };
        const newMessage = {
          ...message,
          linkPreviewInfo: linkPreviewData,
        };
        onGenerateLinkPreview(newMessage);
        return linkPreviewData;
      }
      const url = getFirstUrl(message.content);
      if (!url) return null;
      const data = await getLinkPreviewMeta({
        authToken,
        url,
        source: isCommunityChat ? 'community_chat' : 'chat',
      });
      if (!data) return null;
      if (data) {
        const newMessage = {
          ...message,
          linkPreviewInfo: data,
        };
        onGenerateLinkPreview(newMessage);
      }
      return data;
    },
    cacheTime: Infinity,
    enabled: true,
    refetchOnReconnect: true,
    refetchOnWindowFocus: true,
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    staleTime: Infinity,
    onError: (error: Error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({
        error: new Error('Failed to fetch self init data'),
      });
    },
    ...options,
  });

  return query;
};

export default useLinkPreviewData;
