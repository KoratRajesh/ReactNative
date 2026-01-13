import { Modal, Pressable, View } from 'react-native';
import styles from './styles';
import {
  BottomSheet,
  BottomSheetRef,
  InfoIcon,
  StyledText,
  Switch,
} from '@components';
import FastImage from '@d11/react-native-fast-image';
import { useRef, useState } from 'react';
import { useQueryClient } from '@providers';
import {
  useFetchAvailableItems,
  useUserDetailsMutation,
  useUserDetailsQuery,
} from '@hooks';
import { colors } from '@foundation';
import {
  IncognitoModeInfoSheet,
  IncognitoOffModal,
} from '@navigation/flows/PostOnboarding/components';
import { QueryKeyGenerator } from '@utils';
import { UserProfile } from '@types';

const IncognitoTile = ({
  openPurchaseScreen,
}: {
  openPurchaseScreen: () => void;
}) => {
  const { mutateAsync } = useUserDetailsMutation({});
  const queryClient = useQueryClient();

  const { data: availableItems } = useFetchAvailableItems();

  const { data: incognitoStatus = false } = useUserDetailsQuery({
    select: (data) => data.incognitoStatus,
  });
  const incognitoModeInfoSheetRef = useRef<BottomSheetRef>(null);

  const [incognitoModalState, setIncognitoModalState] = useState(false);

  const statusUpdate = (isSelected: boolean) => {
    queryClient.setQueryData(
      QueryKeyGenerator.SelfUser(),
      (oldData: UserProfile) =>
        oldData ? { ...oldData, incognitoStatus: isSelected } : oldData
    );
    mutateAsync({ incognitoStatus: isSelected }).catch(() => {});
  };

  const incognitoExpireAt = availableItems?.itemsExpireAt?.incognitoMode;
  const isHaveIncognitoMode = incognitoExpireAt
    ? incognitoExpireAt > Date.now()
    : (availableItems?.itemsAvailable.incognitoMode ?? 0) > 0;

  const onPressTurnOn = () => {
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.IncognitoPrompt,
    //   eventName: 'Appeared',
    //   properties: { incognito_mode: isSelected ? 'on' : 'off' },
    // });
    incognitoModeInfoSheetRef.current?.dismiss();
    if (incognitoStatus) return;
    if (isHaveIncognitoMode) {
      setTimeout(() => statusUpdate(true), 300);
    } else {
      openPurchaseScreen();
    }
  };

  const onPreferenceChange = (isSelected: boolean) => {
    console.log(isSelected);
    if (incognitoStatus) {
      statusUpdate(false);
      setTimeout(() => {
        setIncognitoModalState(true);
      }, 100);
    } else {
      incognitoModeInfoSheetRef.current?.present();
    }
  };

  const onPressInfoIcon = () => {
    incognitoModeInfoSheetRef.current?.present();
  };

  return (
    <>
      <View style={styles.wrapper}>
        <FastImage
          resizeMode={'contain'}
          source={require('@images/incognito/mask.webp')}
          style={styles.image}
        />
        <View style={styles.textView}>
          <View style={styles.titleWrap}>
            <StyledText variant="h4">Incognito mode</StyledText>
            <Pressable style={styles.infoIconWrap} onPressIn={onPressInfoIcon}>
              <InfoIcon color={colors.typography.tDisabled} size={12} />
            </Pressable>
          </View>
          <StyledText style={{ color: colors.typography.onyx }} variant="b2-m">
            Be seen only by people you like in Incognito mode
          </StyledText>
        </View>
        <View style={styles.switch}>
          <Switch
            initialTransitionEnabled={incognitoStatus}
            isSelected={incognitoStatus}
            variant="experimental"
            onChange={onPreferenceChange}
          />
        </View>
      </View>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={incognitoModalState}
      >
        <IncognitoOffModal onClose={() => setIncognitoModalState(false)} />
      </Modal>
      <BottomSheet ref={incognitoModeInfoSheetRef}>
        <IncognitoModeInfoSheet
          incognitoStatus={incognitoStatus}
          openFrom="settings"
          onPress={onPressTurnOn}
        />
      </BottomSheet>
    </>
  );
};

export default IncognitoTile;
