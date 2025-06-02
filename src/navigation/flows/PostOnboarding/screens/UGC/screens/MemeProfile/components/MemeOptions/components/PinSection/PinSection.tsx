import { useCallback, useMemo } from 'react';
import { Alert, Pressable } from 'react-native';

import usePinMeme from '@navigation/flows/PostOnboarding/screens/UGC/utils/usePinMeme';
import { useFetchMemesQuery, usePinMemeMutation } from '@hooks';
import { ProfileUgcMeme } from '@types';
import { Props } from './types';

const alertTitle = 'Pin limit reached';
const alertDesc =
  'Are you sure you want to pin this post? You can only pin up to four posts to your profile. Pinning this post will replace your oldest pinned post.';

const PinSection = ({
  setIsLoading,
  onClose,
  ugcMemeId,
  isPinned,
  children,
  onPress,
}: Props) => {
  const { data: memes } = useFetchMemesQuery({ publishSection: 1 });
  const { pinMeme, unPinMeme } = usePinMeme();
  const pinnedCount = useMemo(() => {
    if (!memes) return 0;
    return memes.pages
      .flatMap((page) => page.items as ProfileUgcMeme[])
      .filter((meme) => meme.isPinned).length;
  }, [memes]);

  const { mutate: pinMutate } = usePinMemeMutation({
    onMutate: () => setIsLoading(true),
    onError: () => {
      setIsLoading(false);
      setTimeout(() => {
        onClose();
      }, 1000);
    },
    onSuccess: () => {
      setIsLoading(false);
      setTimeout(() => {
        handleLocalPinning();
      }, 1000);
    },
  });

  const fireUnpinMutation = useCallback(() => {
    pinMutate({
      payload: {
        ugc_meme_id_to_pin: 0,
        ugc_meme_id_to_unpin: ugcMemeId,
      },
    });
  }, [pinMutate, ugcMemeId]);

  const firePinMutation = useCallback(() => {
    let ugc_meme_id_to_unpin = 0;
    if (pinnedCount == 4) {
      ugc_meme_id_to_unpin = memes ? memes?.pages[0].items[3].ugcMemeId : 0;
    }
    pinMutate({
      payload: {
        ugc_meme_id_to_pin: ugcMemeId,
        ugc_meme_id_to_unpin,
      },
    });
  }, [pinnedCount, pinMutate, ugcMemeId, memes]);

  const handleLocalPinning = useCallback(() => {
    onClose();
    setTimeout(() => {
      if (isPinned) {
        unPinMeme(ugcMemeId, pinnedCount);
      } else {
        pinMeme(ugcMemeId, pinnedCount);
      }
    }, 500);
  }, [onClose, isPinned, unPinMeme, ugcMemeId, pinMeme, pinnedCount]);

  const throwPinLimitAlert = useCallback(() => {
    Alert.alert(alertTitle, alertDesc, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Confirm', onPress: () => firePinMutation() },
    ]);
  }, [firePinMutation]);

  const onPressPin = useCallback(() => {
    if (isPinned) {
      fireUnpinMutation();
    } else {
      if (pinnedCount < 4) {
        firePinMutation();
      } else {
        throwPinLimitAlert();
        return;
      }
    }

    if (onPress) {
      onPress();
    }
  }, [
    firePinMutation,
    fireUnpinMutation,
    isPinned,
    onPress,
    pinnedCount,
    throwPinLimitAlert,
  ]);

  return <Pressable onPress={onPressPin}>{children}</Pressable>;
};

export default PinSection;
