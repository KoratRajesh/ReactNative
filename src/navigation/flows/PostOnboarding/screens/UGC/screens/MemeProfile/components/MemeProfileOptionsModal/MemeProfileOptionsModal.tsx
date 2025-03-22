import { Fragment, useCallback, useMemo } from 'react';
import { Pressable, View } from 'react-native';

import { useFetchUgcProfile } from '@hooks';
import { Divider, Show, StyledText } from '@components';

import { Props } from './types';
import styles from './styles';
import { MemeProfileNavigationProp } from '../../types';
import { useNavigation } from '@react-navigation/native';
import { AnalyticsManager, EventEnum } from '@managers';
import { colors } from '@foundation';

const MemeProfileOptionsModal = ({
  onClose,
  presentEditHandleSheet,
  presentPrivacySheet,
}: Props) => {
  const navigation = useNavigation<MemeProfileNavigationProp>();
  const { data: ugcUser } = useFetchUgcProfile({
    select: (data) => data.ugcUser,
  });
  const isFeaturedCreator = ugcUser?.type === 'UGC_FEATURED_CREATOR';
  const navigateToFaq = useCallback(() => {
    onClose();
    setTimeout(() => {
      navigation.navigate('UgcFaq');
    }, 100);
  }, [navigation, onClose]);

  const navigateToUgcGuidelines = useCallback(() => {
    onClose();
    setTimeout(() => {
      console.log('====> ');
      if (isFeaturedCreator) {
        navigation.navigate('UGC', {
          screen: 'FcTnC',
          params: { showTnC: false },
        });
      } else {
        navigation.navigate('UgcGuidelines');
      }
    }, 100);
  }, [isFeaturedCreator, navigation, onClose]);

  const navigateToUgcFTUE = useCallback(() => {
    onClose();
    setTimeout(() => {
      navigation.navigate('UgcFTUE');
    }, 100);
  }, [navigation, onClose]);

  const navigateToFcTnC = useCallback(() => {
    onClose();
    setTimeout(() => {
      navigation.navigate('UGC', {
        screen: 'FcTnC',
        params: { showTnC: true },
      });
    }, 100);
  }, [navigation, onClose]);

  const commonOptions = useMemo(() => {
    return [
      {
        title: 'Privacy Settings',
        onPress: presentPrivacySheet,
      },
      {
        title: 'How it works?',
        onPress: navigateToUgcFTUE,
      },
      {
        title: 'FAQs',
        onPress: navigateToFaq,
      },
      {
        title: 'Content guidelines',
        onPress: navigateToUgcGuidelines,
      },
    ];
  }, [
    navigateToFaq,
    navigateToUgcFTUE,
    navigateToUgcGuidelines,
    presentPrivacySheet,
  ]);

  const optionsToRender = useMemo(() => {
    if (isFeaturedCreator) {
      commonOptions.unshift({
        title: 'Edit Handle',
        onPress: presentEditHandleSheet,
      });
      commonOptions.push({
        title: 'Terms & Conditions',
        onPress: navigateToFcTnC,
      });
    }
    return commonOptions;
  }, [
    commonOptions,
    isFeaturedCreator,
    navigateToFcTnC,
    presentEditHandleSheet,
  ]);
  const onPressOption = (title: string, onPress: () => void) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.UGCMoreOptions,
      eventName: 'More options',
      properties: { option: title },
    });

    onPress();
  };

  const renderedOptions = useMemo(() => {
    return optionsToRender.map((option, i) => {
      const isLast = i === optionsToRender.length - 1;

      return (
        <Fragment key={option.title}>
          <Pressable
            style={styles.item}
            onPress={() => onPressOption(option.title, option.onPress)}
          >
            <StyledText style={{ textAlign: 'center' }}>
              {option.title}
            </StyledText>
          </Pressable>
          <Show when={!isLast}>
            <View style={{ paddingHorizontal: 20 }}>
              <Divider color={colors.divider.dividerWhiteDiv} />
            </View>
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
