import { UseMutationOptions, useMutation } from '@tanstack/react-query';
import {
  insightDownload,
  insightScreenshot,
  shareInsightExternal,
  shareInsightInternal,
} from '@api';
import {
  openNativeShareSheet,
  shareToFacebookStory,
  shareToInstagramDirect,
  shareToInstagramStory,
  shareToSnapchat,
  shareToTwitter,
  shareToWhatsapp,
} from '@hooks/memeData/useShareMemeMutation/utils';
import {
  retryCondition,
  retryDelayCondition,
  saveMediaToGallery,
} from '@utils';

import { PLATFORM_LIST } from '@hooks/memeData/useShareMemeMutation/platformData';
import { useAuth } from '@hooks/auth';
import { useFetchInitData } from '@hooks/misc';

type ApiParams = {
  chatroomIds?: string[];
  type: 'internal' | 'external' | 'download' | 'screenshot';
  platformId?: typeof PLATFORM_LIST[number]['id'] | null;
  platformName?: typeof PLATFORM_LIST[number]['name'];
  shareUrl: string;
  insightId: number;
};
type ApiReturnType = {
  success: boolean;
};

interface MutationArgs extends Omit<ApiParams, 'abortSignal' | 'authToken'> {}

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;

const useShareInsightMutation = (options: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);
  const { data: credentials } = useFetchInitData({
    select: (data) => data.credentials,
  });

  const shareInsightMutation = useMutation({
    mutationFn: async (args) => {
      const { shareUrl, type, insightId, chatroomIds } = args;
      console.log('mutation', shareUrl);
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      if (type == 'screenshot') {
        return await insightScreenshot({ insightId });
      }

      if (type == 'download') {
        await insightDownload({
          insightId,
        });
        return await saveMediaToGallery({ type: 'image', url: shareUrl });
      }

      if (args.type == 'external') {
        switch (args.platformName) {
          case 'Snapchat':
            await shareToSnapchat({
              type: 'image',
              url: shareUrl,
              //   shareUrl,
            });
            break;
          case 'Instagram_Stories':
            await shareToInstagramStory({
              type: 'image',
              url: shareUrl,
              //   shareUrl,
              instaAppId: credentials?.instagramAppId,
              isLocal: false,
            });
            break;
          case 'Instagram_Direct':
            await shareToInstagramDirect({
              type: 'image',
              url: shareUrl,
              //   shareUrl,
            });
            break;
          case 'Twitter':
            await shareToTwitter({
              type: 'image',
              url: shareUrl,
              //   shareUrl,
            });
            break;
          case 'WhatsApp':
            await shareToWhatsapp({
              type: 'image',
              url: shareUrl,
              //   shareUrl,
            });
            break;
          case 'Facebook':
            await shareToFacebookStory({
              type: 'image',
              url: shareUrl,
              //   shareUrl,
            });
            break;
          case 'Others':
            await openNativeShareSheet({
              type: 'image',
              url: shareUrl,
              //   shareUrl,
            });
            break;
        }
        await shareInsightExternal({
          insightId,
          platformId: args.platformId ?? 0,
        });
      } else if (args.type === 'internal') {
        return await shareInsightInternal({
          chatroomIds,
          insightId,
        });
      }
    },
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    ...options,
  });

  return shareInsightMutation;
};

export default useShareInsightMutation;
