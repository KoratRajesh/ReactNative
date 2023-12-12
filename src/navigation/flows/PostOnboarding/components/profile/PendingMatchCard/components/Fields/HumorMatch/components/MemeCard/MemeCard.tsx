import { Pressable, View, ViewStyle, StyleSheet } from 'react-native';
import { FullScreenIcon, IconButton, Show, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { LinearGradient } from 'expo-linear-gradient';
import { Image } from 'react-native';
import FastImage from 'react-native-fast-image';
import styles from './styles';
import type { Props } from './types';
import { useUserDetailsQuery } from '@hooks';
import { IPovMeta } from '@api/v3/matches/types';
import { ReactNode } from 'react';

const extraBorderStyles: ViewStyle = {
  borderBottomLeftRadius: 12,
  borderBottomRightRadius: 12,
};

// POV Meme Card

const MemeCard = ({
  prompt,
  contentUrl,
  variant,
  showModal,
  onPressPrev,
  onPressNext,
  matchProfilePhoto,
  meta,
  cardType,
  oldFlow,
}: Props) => {
  console.log(contentUrl, cardType);
  let footer: ReactNode = null;
  switch (cardType) {
    case 'common_insights':
      footer = (
        <CommonInsightsFooter
          matchProfilePhoto={matchProfilePhoto}
          meta={meta}
          variant={variant}
        />
      );
      break;
    case 'schmooze_predicts':
      footer = (
        <GenericFooter
          prompt={oldFlow ? prompt : meta.schmoozePredicts?.prompt ?? ''}
          variant={variant}
        />
      );
      break;
  }

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.povContainer}>
        <Pressable
          style={[styles.actionButtons, styles.previousButton]}
          onPress={onPressPrev}
        />
        <Pressable
          style={[styles.actionButtons, styles.nextButton]}
          onPress={onPressNext}
        />
        <View style={styles.fullScreenIcon}>
          <IconButton
            colorScheme="white"
            icon={<FullScreenIcon color={colors.black} size={dimensions[4]} />}
            size="sm"
            onPress={showModal}
          />
        </View>
        <Image
          blurRadius={75}
          resizeMode="cover"
          source={{ uri: contentUrl }}
          style={styles.gradient}
        />
        {/* Add video here */}
        <FastImage
          resizeMode="contain"
          source={{ uri: contentUrl }}
          style={styles.povMeme}
        />
        <LinearGradient
          end={[0, 1]}
          locations={[0, 0.0727, 0.1197, 0.1627]}
          start={[0, 0]}
          colors={[
            'rgba(0, 0, 0, 0.40)',
            'rgba(0, 0, 0, 0.08)',
            'rgba(0, 0, 0, 0.02)',
            'rgba(0, 0, 0, 0.00)',
          ]}
          style={{
            ...StyleSheet.absoluteFillObject,
            borderRadius: 12,
          }}
        />
      </View>
      {footer}
      <Show when={cardType === 'schmooze_predicts'}>
        <View style={styles.predictionTooltip}>
          <HeaderTooltip header={meta.schmoozePredicts?.header ?? ''} />
        </View>
      </Show>
    </View>
  );
};

export default MemeCard;

export const GenericFooter = ({
  variant,
  prompt,
}: {
  variant: 'blue' | 'green';
  prompt: string;
}) => {
  return (
    <LinearGradient
      colors={['#102E42', '#000000']}
      style={[
        styles.upperDodgeContainer,
        variant == 'blue' ? extraBorderStyles : null,
      ]}
    >
      <StyledText numberOfLines={2} style={styles.dodgeText} variant="b2-m">
        {prompt}
      </StyledText>
    </LinearGradient>
  );
};

export const CommonInsightsFooter = ({
  variant,
  meta,
  matchProfilePhoto,
}: {
  variant: 'blue' | 'green';
  meta: IPovMeta;
  matchProfilePhoto: string;
}) => {
  const { data: userMedia } = useUserDetailsQuery({
    select: (data) => data.userMedia,
  });
  const profilePicture = userMedia?.[0]?.photoUrl ?? '';

  return (
    <View style={[styles.footer, variant == 'blue' ? extraBorderStyles : null]}>
      <LinearGradient colors={['#102E42', '#000000']} style={styles.insights}>
        <FastImage
          source={{ uri: matchProfilePhoto }}
          style={styles.profilePicture}
        />
        <StyledText numberOfLines={2} style={styles.footerText} variant="b2-m">
          {meta.commonInsights?.prompt ?? ''}
        </StyledText>
        <FastImage
          source={{ uri: profilePicture }}
          style={styles.profilePicture}
        />
      </LinearGradient>
    </View>
  );
};

const HeaderTooltip = ({ header }: { header: string }) => (
  <View
    style={{
      paddingHorizontal: 8,
      paddingVertical: 6,
      backgroundColor: colors.tidalGreen,
      alignItems: 'center',
      borderRadius: 12,
    }}
  >
    <StyledText
      style={{ textAlign: 'center', fontWeight: 'bold' }}
      variant="b2-m"
    >
      {header}
    </StyledText>
  </View>
);
