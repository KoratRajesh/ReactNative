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
import { useRef, useState, useImperativeHandle, forwardRef } from 'react';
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
import { AnalyticsManager, EventEnum } from '@managers';

export type IncognitoTileRef = {
  openIncognitoSheet: () => void;
};

const IncognitoTile = forwardRef<
  IncognitoTileRef,
  {
    openPurchaseScreen: () => void;
  }
>(({ openPurchaseScreen }, ref) => {
  const { mutateAsync } = useUserDetailsMutation({});
  const queryClient = useQueryClient();

  const { data: availableItems } = useFetchAvailableItems();

  const { data: incognitoStatus = false } = useUserDetailsQuery({
    select: (data) => data.incognitoStatus,
  });
  const incognitoModeInfoSheetRef = useRef<BottomSheetRef>(null);

  const [incognitoSheetSource, setIncognitoSheetSource] = useState<
    'Preferences - Toggle' | 'Preferences - Info' | 'Purchase Success'
  >('Purchase Success');
  const [incognitoModalState, setIncognitoModalState] = useState(false);

  useImperativeHandle(ref, () => ({
    openIncognitoSheet: () => {
      setIncognitoSheetSource('Purchase Success');
      incognitoModeInfoSheetRef.current?.present();
    },
  }));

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
    incognitoModeInfoSheetRef.current?.dismiss();
    if (incognitoStatus) return;
    if (isHaveIncognitoMode) {
      setTimeout(() => statusUpdate(true), 300);
    } else {
      openPurchaseScreen();
    }
  };

  const callEvent = (eventName: string) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MatchPreferences,
      eventName: eventName,
      properties: { current_state: incognitoStatus ? 'on' : 'off' },
    });
  };

  const onPreferenceChange = () => {
    callEvent('Incognito Mode Toggle');
    if (incognitoStatus) {
      statusUpdate(false);
      setTimeout(() => {
        setIncognitoModalState(true);
      }, 100);
    } else {
      setIncognitoSheetSource('Preferences - Toggle');
      incognitoModeInfoSheetRef.current?.present();
    }
  };

  const onPressInfoIcon = () => {
    callEvent('Incognito Mode Info');
    setIncognitoSheetSource('Preferences - Info');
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
              <View>
                <InfoIcon color={colors.typography.tDisabled} size={12} />
              </View>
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
          incognito_bought={isHaveIncognitoMode}
          source={incognitoSheetSource}
          onPress={onPressTurnOn}
        />
      </BottomSheet>
    </>
  );
});

export default IncognitoTile;
