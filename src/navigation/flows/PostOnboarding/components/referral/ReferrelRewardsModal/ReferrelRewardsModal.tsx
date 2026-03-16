import { PrimaryButton, Show, StyledText } from '@components';
import { Pressable, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { styles } from './styles';
import React, { useEffect, useMemo } from 'react';
import { colors } from '@foundation';
import { useFetchReferralCard, useToPokeProfiles } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';

export type Props = {
  onClose: () => void;
  onPokeThemNow: () => void;
  title: string;
  subtitle?: string;
  body?: string;
  identifier?: string;
};

const ReferrelRewardsModal = ({
  onClose,
  onPokeThemNow,
  title,
  subtitle,
  body = '',
  identifier,
}: Props) => {
  const { data: pokeProfilesData } = useToPokeProfiles();
  const pokeProfiles = useMemo(
    () => pokeProfilesData?.suggestions ?? [],
    [pokeProfilesData]
  );
  const { data: referralData } = useFetchReferralCard();
  const buttonTitle =
    identifier === 'REFERRAL__REFEREE_WON_REWARD'
      ? 'Start swiping to see profiles'
      : pokeProfiles.length > 0
      ? 'Poke them now'
      : 'Ok, Got it';

  const renderTextWithHighlight = (text: string) => {
    const parts = text.split(/(\$\$[^$]+\$\$)/g);
    return parts.map((part) => {
      const isHighlighted = /^\$\$[^$]+\$\$/.test(part);
      if (isHighlighted) {
        const cleanText = part.slice(2, -2); // remove $$
        return (
          <StyledText
            key={`highlight-${part}`}
            style={{ color: colors.primary.blueShadesBlue_4 }}
          >
            {cleanText}
          </StyledText>
        );
      }
      return <React.Fragment key={`text-${part}`}>{part}</React.Fragment>;
    });
  };
  const invited_count = referralData?.progressBarDetails?.invitedCount ?? 0;
  const max_count = referralData?.progressBarDetails?.maxCount ?? 0;
  const referral_ab_exp_variant = referralData?.userVariant ?? '';
  const referral_reward_eligible = referralData?.isEligible ?? false;

  const reward_type =
    identifier === 'REFERRAL__REFEREE_WON_REWARD' ? 'u2_reward' : 'u1_reward';

  const ctaValue =
    identifier === 'REFERRAL__REFEREE_WON_REWARD'
      ? 'start_swiping'
      : pokeProfiles.length > 0
      ? 'poke_now'
      : 'ok';

  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.ReferralSuccessPopup,
      eventName: 'Appeared',
      properties: {
        reward_type,
        invited_count,
        max_count,
        referral_ab_exp_variant,
        cta: ctaValue,
        referral_reward_eligible,
      },
    });
  }, [
    ctaValue,
    invited_count,
    max_count,
    referral_reward_eligible,
    referral_ab_exp_variant,
    reward_type,
  ]);

  const onPressButton = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.ReferralSuccessPopup,
      eventName: 'Clicked',
      properties: {
        reward_type,
        invited_count,
        max_count,
        referral_ab_exp_variant,
        cta: ctaValue,
        referral_reward_eligible,
      },
    });
    if (pokeProfiles.length > 0) {
      onPokeThemNow();
    } else {
      onClose();
    }
  };

  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.backgroundWrapper} onPress={onClose} />
      <View style={styles.insideWrapper}>
        <FastImage
          resizeMode="contain"
          source={require('@images/poke/poke-circle.webp')}
          style={styles.image}
        />
        <View style={styles.textGroup}>
          <StyledText style={styles.title} variant="h3">
            {title}
          </StyledText>
          {subtitle ? (
            <StyledText style={styles.subtitle}>
              {renderTextWithHighlight(subtitle)}
            </StyledText>
          ) : null}
        </View>
        <Show when={body.length > 0}>
          <View style={styles.infoWrap}>
            <StyledText style={styles.greenInfo} variant="b2-m">
              {body}
            </StyledText>
          </View>
        </Show>
        <PrimaryButton label={buttonTitle} onPress={onPressButton} />
      </View>
    </View>
  );
};

export default React.memo(ReferrelRewardsModal);
