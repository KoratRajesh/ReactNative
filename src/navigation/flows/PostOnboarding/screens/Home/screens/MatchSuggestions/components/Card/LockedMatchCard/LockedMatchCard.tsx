import { View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Image } from 'expo-image';

import { Show, StyledText } from '@components';

import { useUserDetailsQuery } from '@hooks';

import styles from './styles';
import { colors } from '@foundation';

import type { Props } from './types';

const LockedMatchCard = ({ backgroundImageUrl }: Props) => {
  // TODO: Integrate with meme swipe percent.
  const progressPercent = 10;
  const progressBarStyle = { width: `${progressPercent}%` };

  return (
    <View style={styles.wrapper}>
      <Image
        blurRadius={30}
        source={backgroundImageUrl}
        style={styles.overlay}
      />
      <LinearGradient
        colors={[colors.transparent, colors.darkBlueLight]}
        style={styles.overlay}
      />

      <View style={styles.contentCard}>
        <StyledText style={styles.title} variant="h4">
          Reveal your meme-cutes 💕
        </StyledText>
        <View style={styles.captionWrapper}>
          <StyledText style={styles.caption} variant="c1-m">
            Swipe memes & get closer to your meme-cutes on our Humor
            Compatibility Meter
          </StyledText>
        </View>
        <View style={styles.barSection}>
          <View style={styles.barWrapper}>
            <View style={styles.bar}>
              {/* Circular area at the beginning of bar */}
              <View style={[styles.barEnd, styles.barLeftEnd]} />

              <View style={styles.barRect}>
                <View style={styles.barMarkerWrapper}>
                  {/* Vertical marker to indicate 75% boundary */}
                  <View style={styles.barMarker} />

                  <StyledText
                    style={[styles.barText, styles.barPercentText]}
                    variant="c1-m"
                  >
                    75%
                  </StyledText>
                </View>

                {/* Semi transparent green rectangle till 75% */}
                <View style={styles.barMinFillIndicator} />

                {/* Actual progress indicator with avatar */}
                <View style={[styles.barIndicator, progressBarStyle]}>
                  <View style={styles.avatarContainer}>
                    <AvatarCircle />
                  </View>
                </View>
              </View>

              {/* Circular area at the end of bar */}
              <View style={[styles.barEnd, styles.barRightEnd]} />
            </View>
          </View>
          <StyledText style={styles.barText} variant="c1-m">
            Humor compatibility meter
          </StyledText>
        </View>
      </View>
    </View>
  );
};

const AvatarCircle = () => {
  const { data: profilePhotoUrl } = useUserDetailsQuery({
    select: (data) => data.profilePhotoUrl,
    notifyOnChangeProps: ['data'],
  });

  return (
    <Show when={!!profilePhotoUrl}>
      <View style={styles.avatarWrapper}>
        <Image source={profilePhotoUrl} style={styles.avatar} />
      </View>
    </Show>
  );
};

export default LockedMatchCard;
