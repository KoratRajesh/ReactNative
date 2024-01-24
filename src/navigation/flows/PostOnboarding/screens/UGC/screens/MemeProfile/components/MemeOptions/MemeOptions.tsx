import { Fragment, useCallback, useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';

import {
  DeleteIcon,
  Divider,
  SelectIcon,
  SettingsIcon,
  Show,
  StyledText,
  PinIcon,
  DeleteMemeModal,
} from '@components';
import { colors, dimensions } from '@foundation';

import styles from './styles';
import { useNavigation } from '@react-navigation/native';
import { MemeProfileNavigationProp } from '../../types';
import { Props } from './types';
import { useDeleteMemeMutation } from '@hooks';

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
};

const optionsToRender = ['select', 'pin', 'settings', 'delete'];

const MemeOptions = ({
  index,
  onClose,
  item,
  onPressPrivacySettings,
}: Props) => {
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
      pin: navigateToUgcActions,
    };
  }, [navigateToUgcActions, onPressPrivacySettings]);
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
