import { UseMutationOptions, useMutation } from '@tanstack/react-query';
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
  saveLocalImageInGallery,
} from '@utils';
import * as FileSystem from 'expo-file-system';

import { PLATFORM_LIST } from '@hooks/memeData/useShareMemeMutation/platformData';
import { useAuth } from '@hooks/auth';
import { useFetchInitData } from '@hooks/misc';
import {
  shareVictoryExternal,
  shareVictoryInternal,
  victoryCardDownload,
  victoryCardScreenshot,
} from '@api/v1/ugc';

type ApiParams = {
  chatroomIds?: string[];
  type: 'internal' | 'external' | 'download' | 'screenshot';
  platformId?: typeof PLATFORM_LIST[number]['id'] | null;
  platformName?: typeof PLATFORM_LIST[number]['name'];
  shareUrl: string;
  leaderboardId: number;
};
type ApiReturnType = {
  success: boolean;
};

interface MutationArgs extends Omit<ApiParams, 'abortSignal' | 'authToken'> {}

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;

const useShareVictoryMutation = (options: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);
  const { data: credentials } = useFetchInitData({
    select: (data) => data.credentials,
  });

  const shareVictoryMutation = useMutation({
    mutationFn: async (args) => {
      const { shareUrl, type, leaderboardId, chatroomIds } = args;
      console.log('mutation', JSON.stringify(args));
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      if (type == 'screenshot') {
        return await victoryCardScreenshot({ leaderboardId });
      }

      if (type == 'download') {
        await victoryCardDownload({ leaderboardId });
        return await saveLocalImageInGallery({
          filePathUri: shareUrl,
        });
      }

      if (args.type == 'external') {
        switch (args.platformName) {
          case 'Snapchat':
            await shareToSnapchat({
              type: 'image',
              isLocal: true,
              url: shareUrl,
            });
            break;
          case 'Instagram_Stories':
            await shareToInstagramStory({
              type: 'image',
              isLocal: true,
              url: shareUrl,
              instaAppId: credentials?.instagramAppId,
            });
            break;
          case 'Instagram_Direct':
            await shareToInstagramDirect({
              type: 'image',
              isLocal: true,
              url: shareUrl,
            });
            break;
          case 'Twitter':
            await shareToTwitter({
              type: 'image',
              isLocal: true,
              url: shareUrl,
            });
            break;
          case 'WhatsApp':
            await shareToWhatsapp({
              type: 'image',
              isLocal: true,
              url: shareUrl,
            });
            break;
          case 'Facebook':
            await shareToFacebookStory({
              type: 'image',
              isLocal: true,
              url: shareUrl,
            });
            break;
          case 'Others':
            await openNativeShareSheet({
              type: 'image',
              isLocal: true,
              url: shareUrl,
            });
            break;
        }
        await shareVictoryExternal({
          platformId: args.platformId ?? 0,
          leaderboardId,
        });
      } else if (args.type === 'internal') {
        const base64 = await FileSystem.readAsStringAsync(shareUrl, {
          encoding: 'base64',
        });
        return await shareVictoryInternal({
          chatroomIds,
          imageBase64: base64,
          leaderboardId: leaderboardId,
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

  return shareVictoryMutation;
};

export default useShareVictoryMutation;
