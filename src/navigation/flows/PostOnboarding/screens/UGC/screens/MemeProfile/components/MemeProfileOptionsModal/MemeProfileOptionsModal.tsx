import { Fragment, useCallback, useMemo } from 'react';
import { Pressable, View } from 'react-native';

import { useFetchUgcProfile } from '@hooks';
import { Divider, Show, StyledText } from '@components';

import { Props } from './types';
import styles from './styles';
import { MemeProfileNavigationProp } from '../../types';
import { useNavigation } from '@react-navigation/native';

const MemeProfileOptionsModal = ({
  onClose,
  presentEditHandleSheet,
  presentPrivacySheet,
}: Props) => {
  const navigation = useNavigation<MemeProfileNavigationProp>();
  const navigateToFaq = useCallback(() => {
    onClose();
    setTimeout(() => {
      navigation.navigate('UgcFaq');
    }, 100);
  }, [navigation, onClose]);

  const navigateSelectionScreen = useCallback(() => {
    onClose();
    setTimeout(() => {
      navigation.navigate('UgcActions', { ugcMemeId: -1 });
    }, 100);
  }, [navigation, onClose]);

  const navigateToUgcGuidelines = useCallback(() => {
    onClose();
    setTimeout(() => {
      navigation.navigate('UgcGuidelines');
    }, 100);
  }, [navigation, onClose]);

  const commonOptions = useMemo(() => {
    return [
      {
        title: 'Select',
        onPress: navigateSelectionScreen,
      },
      {
        title: 'Privacy Settings',
        onPress: presentPrivacySheet,
      },
      {
        title: 'FAQs',
        onPress: navigateToFaq,
      },
      {
        title: 'Schmooze guidelines',
        onPress: navigateToUgcGuidelines,
      },
    ];
  }, [
    navigateSelectionScreen,
    navigateToFaq,
    navigateToUgcGuidelines,
    presentPrivacySheet,
  ]);

  const { data: ugcUser } = useFetchUgcProfile({
    select: (data) => data.ugcUser,
  });

  const isFeaturedCreator = ugcUser?.type === 'UGC_FEATURED_CREATOR' ?? false;

  const optionsToRender = useMemo(() => {
    if (isFeaturedCreator) {
      return [
        ...commonOptions.slice(0, 1),
        { title: 'Edit Handle', onPress: presentEditHandleSheet },
        ...commonOptions.slice(1),
      ];
    }
    return commonOptions;
  }, [commonOptions, isFeaturedCreator, presentEditHandleSheet]);

  const renderedOptions = useMemo(() => {
    return optionsToRender.map((option, i) => {
      const isLast = i === optionsToRender.length - 1;

      return (
        <Fragment key={option.title}>
          <Pressable style={styles.item} onPress={option.onPress}>
            <StyledText style={{ textAlign: 'center' }}>
              {option.title}
            </StyledText>
          </Pressable>
          <Show when={!isLast}>
            <Divider />
          </Show>
        </Fragment>
      );
    });
  }, [optionsToRender]);

  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.backgroundWrapper} onPress={onClose} />
      <View style={styles.innerWrapper}>{renderedOptions}</View>
    </View>
  );
};

export default MemeProfileOptionsModal;
