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
import { useRef } from 'react';

const IncognitoModeOffNudgeCard = ({
  bgColor,
  onPressOff,
}: {
  bgColor?: string;
  onPressOff: () => void;
}) => {
  const { mutateAsync: mutateAsyncUserDetails } = useUserDetailsMutation({});
  const queryClient = useQueryClient();

  const onPressTurnOffIncognito = () => {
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

  return (
    <>
      <View
        style={[styles.incognitoWrap, bgColor && { backgroundColor: bgColor }]}
      >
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
          showOffWarning
          openFrom="settings"
          onPress={onPressTurnOff}
        />
      </BottomSheet>
    </>
  );
};

export default IncognitoModeOffNudgeCard;
