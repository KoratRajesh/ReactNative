import { shareMeme } from '@api';
import { BottomSheetRef } from '@components';
import { useAuth } from '@hooks/auth';
import {
  openShareOptions,
  shareToFacebookStory,
  shareToInstagramDirect,
  shareToInstagramStory,
  shareToSMS,
  shareToSnapchatAndroid,
  // shareToSnapchatIOS,
  shareToTwitter,
  shareToWhatsapp,
} from '@navigation/flows/PostOnboarding/screens/MemeShare/shareUtils';
import { useToast } from '@providers';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';
import Constants from 'expo-constants';
import { Dispatch, RefObject, SetStateAction } from 'react';
import { Platform } from 'react-native';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type MemeShareApi = typeof shareMeme;
type ApiParams = Parameters<MemeShareApi>[0];
type ApiReturnType = ReturnType<MemeShareApi>;

interface MutationArgs extends Omit<ApiParams, 'abortSignal' | 'authToken'> {
  contactRef?: RefObject<BottomSheetRef | null>;
  ref: RefObject<BottomSheetRef | null>;
  item: { id: number; name: string; url: string; type: 'image' | 'video' };
  contactsWithoutName?: (string | undefined)[];
  setLoading: Dispatch<SetStateAction<boolean>>;
}

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;

const useMemeShareMutation = ({ ...options }: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);
  const showToast = useToast();
  // const queryClient = useQueryClient();

  const memeShareMutation = useMutation({
    mutationFn: (args) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      return shareMeme({ authToken, ...args });
      //   return
    },
    retry: REQUEST_RETRY_COUNT,
    retryDelay: (attempt) => attempt * 1000,
    onMutate: ({ setLoading }) => {
      setLoading(true);
    },
    onSuccess: async (
      _,
      { ref, item, contactsWithoutName, contactRef, setLoading }
    ) => {
      const { name, type, url } = item;
      switch (name) {
        case 'contacts':
          break;
        case 'Text':
          await shareToSMS({ type, url, contacts: contactsWithoutName });
          break;
        case 'Snapchat':
          if (Platform.OS === 'android') {
            await shareToSnapchatAndroid({ type, url });
          } else if (Platform.OS === 'ios') {
            showToast({ label: 'Coming Soon', type: 'notification' });

            // await shareToSnapchatIOS({ type, url });
          }
          break;
        case 'Instagram_Stories':
          await shareToInstagramStory({ url, type });
          break;
        case 'Instagram_Direct':
          await shareToInstagramDirect({ url, type });
          break;
        case 'Twitter':
          await shareToTwitter({ url, type });
          break;
        case 'WhatsApp':
          await shareToWhatsapp({ type, url });
          break;
        case 'Facebook':
          await shareToFacebookStory({ type, url });
          break;
        case 'Others':
          await openShareOptions({ type, url });
          break;
      }
      setLoading(false);
      contactRef?.current?.close();
      setTimeout(() => {
        ref?.current?.close();
      }, 1000);
    },
    ...options,
  });

  return memeShareMutation;
};

export default useMemeShareMutation;
