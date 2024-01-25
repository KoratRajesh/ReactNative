import { Fragment, useCallback, useMemo, useState } from 'react';
import { Alert, Pressable, View } from 'react-native';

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
} from '@components';
import { colors, dimensions } from '@foundation';

import styles from './styles';
import { useNavigation } from '@react-navigation/native';
import { MemeProfileNavigationProp } from '../../types';
import { Props } from './types';
import { useDeleteMemeMutation, useFetchUgcMemes } from '@hooks';
import usePinMeme from '../../../../utils/usePinMeme';

const assetsMapping = {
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

const throwPinLimitAlert = () => {
  const alertTitle = 'Pin limit reached';
  const alertDesc =
    'Are you sure you want to pin this post? You can only pin up to four posts to your profile. Pinning this post will replace your oldest pinned post.';
  Alert.alert(alertTitle, alertDesc, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'OK', onPress: () => console.log('OK Pressed') },
  ]);
};

const MemeOptions = ({
  index,
  onClose,
  item,
  onPressPrivacySettings,
}: Props) => {
  const optionsToRender = useMemo(() => {
    const commonOptions = ['select', 'pin', 'settings', 'delete'];
    if (item.isPinned) {
      commonOptions[1] = 'unpin';
    }
    return commonOptions;
  }, [item.isPinned]);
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
  const onPressPin = useCallback(() => {
    onClose();
    setTimeout(() => {
      if (pinnedCount == 4) {
        throwPinLimitAlert();
        return;
      }
      pinMeme(item.ugcMemeId);
    }, 100);
  }, [item.ugcMemeId, onClose, pinMeme, pinnedCount]);
  const { mutate } = useDeleteMemeMutation({
    onMutate: () => setIsLoading(true),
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
  const renderedOptions = optionsToRender.map((option, index) => {
    const { icon, label } = assetsMapping[option];
    const isLast = index === optionsToRender.length - 1;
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
        isVisible={isDeleteModalVisible}
        onClose={onClose}
      />
    </View>
  );
};

export default MemeOptions;
