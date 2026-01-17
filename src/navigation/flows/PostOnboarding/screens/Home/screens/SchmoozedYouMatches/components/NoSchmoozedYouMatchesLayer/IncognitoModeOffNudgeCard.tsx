import FastImage from '@d11/react-native-fast-image';
import { Pressable, View } from 'react-native';
import styles from './styles';
import {
  ArrowIcon,
  BottomSheet,
  BottomSheetRef,
  StyledText,
} from '@components';
import { colors } from '@foundation';
import { useUserDetailsMutation } from '@hooks';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { UserProfile } from '@types';
import { IncognitoModeInfoSheet } from '@navigation/flows/PostOnboarding/components';
import { useCallback, useEffect, useRef } from 'react';
import { AnalyticsManager, EventEnum } from '@managers';

const IncognitoModeOffNudgeCard = ({
  onPressOff,
  isPokeProfilesPresent,
  isSyProfilesPresent,
}: {
  onPressOff: () => void;
  isPokeProfilesPresent: boolean;
  isSyProfilesPresent: boolean;
}) => {
  const { mutateAsync: mutateAsyncUserDetails } = useUserDetailsMutation({});
  const queryClient = useQueryClient();

  const onPressTurnOffIncognito = () => {
    callEvent('Incognito Nudge Clicked');
    incognitoModeInfoSheetRef.current?.present();
  };

  const onPressTurnOff = () => {
    incognitoModeInfoSheetRef.current?.dismiss();
    setTimeout(() => {
      queryClient.setQueryData(
        QueryKeyGenerator.SelfUser(),
        (oldData: UserProfile) => {
          return {
            ...oldData,
            incognitoStatus: false,
          };
        }
      );
      mutateAsyncUserDetails({ incognitoStatus: false });
      onPressOff();
    }, 300);
  };
  const incognitoModeInfoSheetRef = useRef<BottomSheetRef>(null);

  const callEvent = useCallback(
    (eventName: string) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.SchmoozedYouScreen,
        eventName,
        properties: {
          poke_profiles_present: isPokeProfilesPresent,
          sy_profiles_present: isSyProfilesPresent,
        },
      });
    },
    [isPokeProfilesPresent, isSyProfilesPresent]
  );

  const hasLogged = useRef(false);
  useEffect(() => {
    if (hasLogged.current) return;
    callEvent('Incognito Nudge Appeared');
    hasLogged.current = true;
  }, [callEvent]);

  return (
    <>
      <View style={styles.incognitoWrap}>
        <FastImage
          resizeMode="contain"
          source={require('@images/incognito/mask.webp')}
          style={styles.maskIcon}
        />
        <StyledText style={styles.incognitoText} variant="b2-m">
          Your profile is private. Turn off Incognito Mode to start getting
          likes.
        </StyledText>
        <Pressable style={styles.turnOffWrap} onPress={onPressTurnOffIncognito}>
          <StyledText style={styles.turnOff} variant="b2-m">
            Turn off
          </StyledText>
          <ArrowIcon color={colors.primary.blueShadesBlue_3} size={12} />
        </Pressable>
      </View>
      <BottomSheet ref={incognitoModeInfoSheetRef}>
        <IncognitoModeInfoSheet
          incognitoStatus
          showOffWarning
          source={'Schmoozed You'}
          onPress={onPressTurnOff}
        />
      </BottomSheet>
    </>
  );
};

export default IncognitoModeOffNudgeCard;
