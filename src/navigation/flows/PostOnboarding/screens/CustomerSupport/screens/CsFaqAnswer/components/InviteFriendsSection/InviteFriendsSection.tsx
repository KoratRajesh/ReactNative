import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { ArrowIcon, StyledText, BottomSheetRef } from '@components';
import { colors } from '@foundation';

import styles from '../FaqCta/styles';
import { useRef } from 'react';
import { InviteConnectionsBottomSheet } from '@navigation/flows/PostOnboarding/components';

const InviteFriendsSection = () => {
  const referralSheetRef = useRef<BottomSheetRef>(null);
  const onPressInvite = () => {
    referralSheetRef.current?.present();
  };

  return (
    <Pressable onPress={onPressInvite}>
      <View style={styles.ctaWrapper}>
        <FastImage
          resizeMode="contain"
          source={require('@images/user-profile/ThunderCircle.webp')}
          style={styles.ctaIcon}
        />
        <StyledText
          style={{ flex: 1, color: colors.primary.yaleBlue }}
          variant="b2-m"
        >
          Invite friends to Schmooze
        </StyledText>
        <ArrowIcon color={colors.primary.yaleBlue} />
      </View>
      <InviteConnectionsBottomSheet
        ref={referralSheetRef}
        showRewardCard={false}
      />
    </Pressable>
  );
};

export default InviteFriendsSection;
