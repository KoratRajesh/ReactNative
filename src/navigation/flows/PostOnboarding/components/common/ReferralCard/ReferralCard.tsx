import { Divider, Show, StyledText } from '@components';
import { Pressable, View } from 'react-native';
import styles from './styles';
import { useFetchReferralCard } from '@hooks';
import type { Props } from './types';
import React from 'react';
import { colors } from '@foundation';
import { ReferEarnView } from './components';

const ReferralCard = ({ onPressInvite, forProfileLanding = false }: Props) => {
  const { data } = useFetchReferralCard();
  const showCard = data?.isUserEligibleForReferralCard ?? false;
  if (!showCard) return null;
  return (
    <Pressable style={styles.wrapper} onPress={onPressInvite}>
      <Show when={forProfileLanding}>
        <StyledText variant="h4">Invite & earn poke</StyledText>
      </Show>
      <View style={styles.plInsideWrapper}>
        <View style={styles.innerWrapper}>
          <ReferEarnView />
        </View>
        <Divider color={colors.divider.dividerWhiteDiv} />
        <View style={styles.footerWrap}>
          <StyledText style={styles.footer}>Get free poke</StyledText>
        </View>
      </View>
    </Pressable>
  );
};

export default React.memo(ReferralCard);
