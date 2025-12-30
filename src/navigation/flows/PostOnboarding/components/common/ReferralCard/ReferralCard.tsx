import { Divider, GiftIcon, ShareIcon, Show, StyledText } from '@components';
import { Pressable, View } from 'react-native';
import styles from './styles';
import { useFetchReferralCard } from '@hooks';
import type { Props } from './types';
import React from 'react';
import { colors } from '@foundation';
import { ReferEarnView } from './components';

const ReferralCard = ({ onPressInvite, forProfileLanding = false }: Props) => {
  const { data } = useFetchReferralCard();
  const isEligible = data?.isEligible ?? false;

  return (
    <Pressable style={styles.wrapper} onPress={onPressInvite}>
      <Show when={forProfileLanding}>
        <StyledText variant="h4">{data?.header ?? ''}</StyledText>
      </Show>
      <View style={styles.insideWrapper}>
        <View style={styles.innerWrapper}>
          <ReferEarnView />
        </View>
        <Divider color={colors.divider.dividerWhiteDiv} />
        <View style={styles.footerWrap}>
          <Show
            when={isEligible}
            fallback={
              <ShareIcon
                color={colors.primary.yaleBlue}
                size={16}
                strokeWidth={2}
              />
            }
          >
            <GiftIcon size={16} />
          </Show>
          <StyledText style={styles.footer}>{data?.cta ?? ''}</StyledText>
        </View>
      </View>
    </Pressable>
  );
};

export default React.memo(ReferralCard);
