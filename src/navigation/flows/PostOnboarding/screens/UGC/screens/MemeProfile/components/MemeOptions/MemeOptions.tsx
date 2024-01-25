import { Fragment, useCallback, useMemo, useState } from 'react';
import { Alert, Modal, Pressable, View } from 'react-native';

import {
  DeleteIcon,
  Divider,
  SelectIcon,
  SettingsIcon,
  Show,
  StyledText,
  PinIcon,
  UnpinIcon,
  DeleteMemeModal,
  LoadingModal,
} from '@components';
import { colors, dimensions } from '@foundation';

import styles from './styles';
import { useNavigation } from '@react-navigation/native';
import { MemeProfileNavigationProp } from '../../types';
import { Props } from './types';
import {
  useDeleteMemeMutation,
  useFetchUgcMemes,
  usePinMemeMutation,
} from '@hooks';
import usePinMeme from '../../../../utils/usePinMeme';

export const assetsMapping = {
  select: {
    icon: <SelectIcon color={colors.black} size={dimensions[4]} />,
    label: 'Select',
  },
  delete: {
    icon: (
      <DeleteIcon color={colors.red} size={dimensions[5]} strokeWidth={2} />
    ),
    label: 'Delete',
  },
  settings: {
    icon: <SettingsIcon color={colors.black} size={dimensions[4]} />,
    label: 'Privacy settings',
  },
  pin: {
    icon: <PinIcon color={colors.black} size={dimensions[4]} />,
    label: 'Pin',
  },
  unpin: {
    icon: <UnpinIcon color={colors.black} size={dimensions[4]} />,
    label: 'Unpin',
  },
};

const MemeOptions = ({
  index,
  onClose,
  item,
  onPressPrivacySettings,
  keys,
}: Props) => {
  const { data: memes } = useFetchUgcMemes();
  const pinnedCount = useMemo(() => {
    if (!memes) return 0;
    return memes.pages
      .flatMap((page) => page.memes)
      .filter((meme) => meme.isPinned).length;
  }, [memes]);
  const { pinMeme } = usePinMeme();
  const navigation = useNavigation<MemeProfileNavigationProp>();
  // for the meme delete modal
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);

  const { mutate: pinMutate } = usePinMemeMutation({
    onMutate: () => setIsLoading(true),
    onError: () => {
      onClose();
      setTimeout(() => {
        setIsLoading(false);
      }, 100);
    },
    onSuccess: () => {
      setIsLoading(false);
      setTimeout(() => {
        handleLocalPinning();
      }, 10);
    },
  });

  const firePinMutation = useCallback(() => {
    pinMutate({
      payload: {
        ugc_meme_id_to_pin: item.ugcMemeId,
        ugc_meme_id_to_unpin: 0,
      },
    });
  }, [item.ugcMemeId, pinMutate]);

  const handleLocalPinning = useCallback(() => {
    onClose();
    setTimeout(() => {
      pinMeme(item.ugcMemeId, pinnedCount);
    }, 100);
  }, [item.ugcMemeId, onClose, pinMeme, pinnedCount]);

  const throwPinLimitAlert = useCallback(() => {
    const alertTitle = 'Pin limit reached';
    const alertDesc =
      'Are you sure you want to pin this post? You can only pin up to four posts to your profile. Pinning this post will replace your oldest pinned post.';
    Alert.alert(alertTitle, alertDesc, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'OK', onPress: () => firePinMutation() },
    ]);
  }, [firePinMutation]);

  const onPressPin = useCallback(() => {
    if (pinnedCount < 4) {
      firePinMutation();
    } else {
      throwPinLimitAlert();
      return;
    }
  }, [firePinMutation, pinnedCount, throwPinLimitAlert]);

  const [isLoading, setIsLoading] = useState(false);

  const navigateToUgcActions = useCallback(() => {
    onClose();
    setTimeout(() => {
      navigation.navigate('UgcActions', { index });
    }, 200);
  }, [index, navigation, onClose]);

  const openDeleteModal = () => {
    setIsDeleteModalVisible(true);
  };

  const { mutate } = useDeleteMemeMutation({
    onMutate: () => setIsLoading(true),
    onError: () => setIsLoading(false),
    onSuccess: () => {
      setIsLoading(false);
      setTimeout(() => {
        onClose();
      }, 10);
    },
  });
  const deleteMeme = () => {
    mutate({ ugc_meme_ids: [item.ugcMemeId] });
  };

  const functionsMap = useMemo(() => {
    return {
      select: navigateToUgcActions,
      delete: openDeleteModal,
      settings: onPressPrivacySettings,
      pin: onPressPin,
    };
  }, [navigateToUgcActions, onPressPin, onPressPrivacySettings]);
  const renderedOptions = keys.map((option, index) => {
    const { icon, label } = assetsMapping[option];
    const isLast = index === keys.length - 1;
    return (
      <Fragment key={option}>
        <Pressable style={styles.optionWrapper} onPress={functionsMap[option]}>
          <StyledText variant="b2-m">{label}</StyledText>
          {icon}
        </Pressable>
        <Show when={!isLast}>
          <Divider />
        </Show>
      </Fragment>
    );
  });
  return (
    <View style={styles.wrapper}>
      {renderedOptions}
      <DeleteMemeModal
        deleteMeme={deleteMeme}
        ids={[item.ugcMemeId]}
        isLoading={isLoading}
        isVisible={isDeleteModalVisible ? !isLoading : false}
        onClose={onClose}
      />
      <Modal transparent animationType="fade" visible={isLoading}>
        <LoadingModal />
      </Modal>
    </View>
  );
};

export default MemeOptions;
