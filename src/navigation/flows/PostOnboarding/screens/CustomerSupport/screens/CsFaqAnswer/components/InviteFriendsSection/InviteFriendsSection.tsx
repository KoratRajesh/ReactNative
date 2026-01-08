import { Pressable, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';

import { ArrowIcon, StyledText, BottomSheetRef } from '@components';
import { colors } from '@foundation';

import styles from '../FaqCta/styles';
import { useRef } from 'react';
import { InviteConnectionsBottomSheet } from '@navigation/flows/PostOnboarding/components';
import { AnalyticsManager, EventEnum } from '@managers';

const InviteFriendsSection = () => {
  const referralSheetRef = useRef<BottomSheetRef>(null);
  const onPressInvite = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.CustomerSupport,
      eventName: 'CTA: Invite friends',
    });
    referralSheetRef.current?.present();
  };

  return (
    <Pressable onPress={onPressInvite}>
      <View style={styles.ctaWrapper}>
        <FastImage
          resizeMode="contain"
          source={require('@images/common/poke.webp')}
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
        source="Chats"
      />
    </Pressable>
  );
};

export default InviteFriendsSection;
