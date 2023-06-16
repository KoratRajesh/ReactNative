import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import { useAuth } from '../../auth';

import { saveShareMemeInteraction } from '@api';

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

import { PLATFORM_LIST } from './platformData';

type MemeShareApi = typeof saveShareMemeInteraction;
type ApiParams = Parameters<MemeShareApi>[0];
type ApiReturnType = ReturnType<MemeShareApi>;

interface MutationArgs extends Omit<ApiParams, 'abortSignal' | 'authToken'> {
  contactsWithoutName?: string[];
  contentType: 'image' | 'video';
  contentUrl: string;
  platformId?: typeof PLATFORM_LIST[number]['id'];
  platformName?: typeof PLATFORM_LIST[number]['name'];
}

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;

const useShareMemeMutation = (options: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);

  const memeShareMutation = useMutation({
    mutationFn: async ({
      contactList,
      contactsWithoutName,
      contentType,
      contentUrl,
      platformName,
      ...args
    }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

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
            });
          }
          break;
        }
        case 'Snapchat':
          await shareToSnapchat({ type: contentType, url: contentUrl });
          break;
        case 'Instagram_Stories':
          await shareToInstagramStory({ type: contentType, url: contentUrl });
          break;
        case 'Instagram_Direct':
          await shareToInstagramDirect({ type: contentType, url: contentUrl });
          break;
        case 'Twitter':
          await shareToTwitter({ type: contentType, url: contentUrl });
          break;
        case 'WhatsApp':
          await shareToWhatsapp({ type: contentType, url: contentUrl });
          break;
        case 'Facebook':
          await shareToFacebookStory({ type: contentType, url: contentUrl });
          break;
        case 'Others':
          await openNativeShareSheet({ type: contentType, url: contentUrl });
          break;
      }

      await saveShareMemeInteraction({
        authToken,
        contactList,
        platformName,
        ...args,
      });
    },
    retry: 0,
    retryDelay: (attempt) => attempt * 1000,
    ...options,
  });

  return memeShareMutation;
};

export default useShareMemeMutation;
