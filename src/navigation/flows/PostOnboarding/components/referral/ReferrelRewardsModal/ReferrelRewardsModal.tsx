import { PrimaryButton, Show, StyledText } from '@components';
import { Pressable, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { styles } from './styles';
import React, { useMemo } from 'react';
import { colors } from '@foundation';
import { useToPokeProfiles } from '@hooks';

export type Props = {
  onClose: () => void;
  onPokeThemNow: () => void;
  title: string;
  subtitle: string;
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
  const buttonTitle =
    identifier === 'REFERRAL__REFEREE_WON_REWARD'
      ? 'Start swiping to see profiles'
      : pokeProfiles.length > 0
      ? 'Poke them now'
      : 'Got it';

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
            variant="b2-m"
          >
            {cleanText}
          </StyledText>
        );
      }
      return <React.Fragment key={`text-${part}`}>{part}</React.Fragment>;
    });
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
          <StyledText style={styles.subtitle}>
            {renderTextWithHighlight(subtitle)}
          </StyledText>
        </View>
        <Show when={body.length > 0}>
          <View style={styles.infoWrap}>
            <StyledText style={styles.greenInfo} variant="b2-m">
              {body}
            </StyledText>
          </View>
        </Show>
        <PrimaryButton
          label={buttonTitle}
          onPress={pokeProfiles?.length > 0 ? onPokeThemNow : onClose}
        />
      </View>
    </View>
  );
};

export default React.memo(ReferrelRewardsModal);
