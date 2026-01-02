import { StyledText, Switch } from '@components';
import ModalWrapper from '@components/oasis/ModalWrapper';
import FastImage from '@d11/react-native-fast-image';
import { colors } from '@foundation';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import {
  IncognitoOffModal,
  IncognitoOnModal,
} from '@navigation/flows/PostOnboarding/components';
import { useQueryClient } from '@providers';
import { UserProfile } from '@types';
import { QueryKeyGenerator } from '@utils';
import { useState } from 'react';
import { View } from 'react-native';
import styles from './styles';

const IncognitoTile = () => {
  const [isOffModalVisible, setIsOffModalVisible] = useState(false);
  const [isOnModalVisible, setIsOnModalVisible] = useState(false);
  const { mutateAsync } = useUserDetailsMutation({});

  const queryClient = useQueryClient();
  const { data: incognitoStatus } = useUserDetailsQuery({
    select: (data) => data.incognitoStatus,
  });
  const openModal = (isSelected: boolean) => {
    if (isSelected) {
      setIsOnModalVisible(true);
    } else {
      setIsOffModalVisible(true);
    }
    AnalyticsManager.logEvent({
      eventType: EventEnum.IncognitoPrompt,
      eventName: 'Appeared',
      properties: { incognito_mode: isSelected ? 'on' : 'off' },
    });
  };
  const onPreferenceChange = async (isSelected: boolean) => {
    queryClient.setQueryData(
      QueryKeyGenerator.SelfUser(),
      (oldData: UserProfile) => {
        return {
          ...oldData,
          incognitoStatus: isSelected,
        };
      }
    );
    mutateAsync({ incognitoStatus: isSelected });
    openModal(isSelected);
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.PreferencesScreen,
    //   eventName: 'Incognito toggle button',
    //   properties: { toggle_button_output: isSelected ? 'on' : 'off' },
    // });
  };
  const closeOnModal = () => setIsOnModalVisible(false);
  return (
    <>
      <View style={styles.wrapper}>
        <FastImage
          resizeMode={'contain'}
          source={require('@images/incognito/incognito.webp')}
          style={styles.image}
        />
        <View style={styles.textView}>
          <StyledText variant="h4">Incognito mode</StyledText>
          <StyledText style={{ color: colors.typography.onyx }} variant="b2-m">
            Be seen only by people you like in Incognito mode
          </StyledText>
        </View>
        <View style={styles.switch}>
          <Switch
            isSelected={!!incognitoStatus}
            variant="experimental"
            onChange={onPreferenceChange}
          />
        </View>
      </View>
      <ModalWrapper transparent animationType="fade" visible={isOnModalVisible}>
        <IncognitoOnModal
          screen="preferences"
          onClose={closeOnModal}
          onPressCTA={closeOnModal}
        />
      </ModalWrapper>
      <ModalWrapper
        transparent
        animationType="fade"
        visible={isOffModalVisible}
      >
        <IncognitoOffModal onClose={() => setIsOffModalVisible(false)} />
      </ModalWrapper>
    </>
  );
};

export default IncognitoTile;
