import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import { useAuth } from '../../auth';

import { saveShareMemeInteraction, saveUgcShareMemeInteraction } from '@api';

import {
  openNativeShareSheet,
  shareAsSMS,
  shareToFacebookStory,
  shareToInstagramDirect,
  shareToInstagramStory,
  shareToSnapchat,
  shareToTwitter,
  shareToWhatsapp,
} from './utils';

import { useFetchInitData } from '../../misc';

import { PLATFORM_LIST } from './platformData';
import useShareShortcodeMutation from '../useShareUrlMutation';
import { primitiveStorage, UserInfoStorageKeys } from '@storage';

type MemeShareApi = typeof saveShareMemeInteraction;
type ApiParams = Parameters<MemeShareApi>[0];
type ApiReturnType = ReturnType<MemeShareApi>;

interface MutationArgs extends Omit<ApiParams, 'abortSignal' | 'authToken'> {
  contactsWithoutName?: string[];
  contentType: 'image' | 'video';
  contentUrl: string;
  platformId?: typeof PLATFORM_LIST[number]['id'];
  platformName?: typeof PLATFORM_LIST[number]['name'];
  flow: 'ugc' | 'post';
}

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;

const useShareMemeMutation = (options: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);
  const { data: credentials } = useFetchInitData({
    select: (data) => data.credentials,
  });
  const { mutateAsync } = useShareShortcodeMutation({});
  const memeShareMutation = useMutation({
    mutationFn: async ({
      contactList,
      contactsWithoutName,
      contentType,
      contentUrl,
      platformName,
      flow,
      ...args
    }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      if (args.type == 'external') {
        const { shareUrl } = await mutateAsync({
          authToken,
          postId: args.memeId,
          platformId: args.platformId ?? 0,
          flow,
          inviteUrl:
            primitiveStorage.getString(UserInfoStorageKeys.MemeShareUrl) ?? '',
        });
        switch (platformName) {
          case 'Text': {
            const contacts: string[] = [];
            contactList?.forEach((contact) => contacts.push(contact.contactNo));
            if (contactsWithoutName) {
              contacts.push(...contactsWithoutName);
            }

            if (contacts.length > 0) {
              await shareAsSMS({
                contacts,
                type: contentType,
                url: contentUrl,
                shareUrl,
              });
            }
            break;
          }
          case 'Snapchat':
            await shareToSnapchat({
              type: contentType,
              url: contentUrl,
              shareUrl,
            });
            break;
          case 'Instagram_Stories':
            await shareToInstagramStory({
              type: contentType,
              url: contentUrl,
              shareUrl,
              instaAppId: credentials?.instagramAppId,
            });
            break;
          case 'Instagram_Direct':
            await shareToInstagramDirect({
              type: contentType,
              url: contentUrl,
              shareUrl,
            });
            break;
          case 'Twitter':
            await shareToTwitter({
              type: contentType,
              url: contentUrl,
              shareUrl,
            });
            break;
          case 'WhatsApp':
            await shareToWhatsapp({
              type: contentType,
              url: contentUrl,
              shareUrl,
            });
            break;
          case 'Facebook':
            await shareToFacebookStory({
              type: contentType,
              url: contentUrl,
              shareUrl,
            });
            break;
          case 'Others':
            await openNativeShareSheet({
              type: contentType,
              url: contentUrl,
              shareUrl,
            });
            break;
        }
      }
      const payload = {
        authToken,
        contactList,
        platformName,
        ...args,
      };

      if (flow === 'ugc') {
        await saveUgcShareMemeInteraction(payload);
      } else {
        await saveShareMemeInteraction(payload);
      }
    },
    retry: 0,
    retryDelay: (attempt) => attempt * 1000,
    ...options,
  });

  return memeShareMutation;
};

export default useShareMemeMutation;
