import { Divider, ShareIcon, Show, StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { Pressable, View } from 'react-native';

import styles from './styles';
import { useFetchReferralCard } from '@hooks';
import type { Props } from './types';
import { colors, newColors } from '@foundation';
import React from 'react';

const ReferralCard = ({ onPressInvite, forProfileLanding = false }: Props) => {
  const { data } = useFetchReferralCard();

  if (!data) return null;

  return (
    <Show
      when={!forProfileLanding}
      fallback={
        <View style={styles.plwrapper}>
          <StyledText variant="h4">Get free compliments</StyledText>
          <View style={styles.plInsideWrapper}>
            <View style={styles.innerWrapper}>
              <FastImage
                resizeMode="contain"
                source={require('@images/user-profile/invite-friends.webp')}
                style={styles.homieImage}
              />
              <View style={styles.titleTextContainer}>
                <StyledText variant="b2-m">
                  Invite 2 friends. They join. You both win.
                </StyledText>
              </View>
            </View>
            <Divider color={newColors.divider.dividerWhiteDiv} />
            <Pressable style={styles.footerWrap} onPress={onPressInvite}>
              <View style={styles.footer}>
                <ShareIcon color={colors.primary.yaleBlue} strokeWidth={2} />
                <StyledText
                  style={{ color: newColors.primary.primaryYaleBlue }}
                >
                  Invite friends
                </StyledText>
              </View>
            </Pressable>
          </View>
        </View>
      }
    >
      <View style={styles.wrapper}>
        <FastImage
          resizeMode="contain"
          source={require('@images/user-profile/plane.webp')}
          style={styles.plane}
        />
        <View style={styles.innerWrapper}>
          <FastImage
            resizeMode="contain"
            source={require('@images/user-profile/youhomey.webp')}
            style={styles.homieImage}
          />
          <View style={styles.titleTextContainer}>
            <StyledText variant="h4">{data.title}</StyledText>

            <StyledText style={styles.title} variant="b2-m">
              {data.body}
            </StyledText>
          </View>
        </View>
        <Divider color={newColors.divider.dividerWhiteDiv} />
        <Pressable style={styles.footer} onPress={onPressInvite}>
          <FastImage
            resizeMode="contain"
            source={require('@images/invite-crush/mail-invite.webp')}
            style={styles.icon}
          />
          <StyledText style={{ color: newColors.primary.primaryYaleBlue }}>
            Invite Friends{' '}
            {`(${data.progressBarDetails.invitedCount}/${data.progressBarDetails.maxCount})`}
          </StyledText>
        </Pressable>
      </View>
    </Show>
  );
};

export default React.memo(ReferralCard);
