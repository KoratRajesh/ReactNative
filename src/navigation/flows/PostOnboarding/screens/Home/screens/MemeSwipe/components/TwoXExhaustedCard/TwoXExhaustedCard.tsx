import { LinearGradient } from 'expo-linear-gradient';
import { useMemo } from 'react';
import { View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';

import { StyledText } from '@components';
import { gradients } from '@foundation';
import { useAppAssets } from '@hooks';

import CardFrame from '../CardFrame';
import styles from './styles';

/**
 1. For two_x_memes_activated, we will keep one modal
 2. After purchase [two_x_memes_exhausted], blue wala variant
 3. Common case for exhaustion_with_enough_profiles,exhaustion_with_enough_profiles,user_per_day_exhaustion,exhaustion_prompt_for_purchase
 */

const TwoXExhaustedCard = () => {
  const { data: assets } = useAppAssets({ select: (data) => data.other });
  const assetMap = useMemo(() => {
    if (!assets)
      return {
        wave: '',
        exhausted: '',
      };
    return {
      wave: assets['two-x-wave'],
      exhausted: assets['two-x-exhausted'],
    };
  }, [assets]);

  return (
    <CardFrame extraStyles={{ borderWidth: 0 }}>
      <LinearGradient
        colors={gradients.twoXMemeBlueGradient}
        style={{ flex: 1 }}
      >
        <View style={styles.sectionWrapper}>
          <FastImage
            source={{ uri: assetMap.wave }}
            style={styles.genderImage}
          />
        </View>
        <View style={styles.bottomWrapper}>
          <FastImage
            resizeMode="contain"
            source={{ uri: assetMap.exhausted }}
            style={styles.exhausted}
          />
          <View style={styles.bottomContentWrapper}>
            <View style={styles.textContainer}>
              <StyledText style={styles.bottomTitle} variant="h3">
                You’re out of memes for today!
              </StyledText>
              <StyledText style={styles.metaText} variant="b1-m">
                Swipe more memes at 12AM ⏰
              </StyledText>
            </View>
          </View>
        </View>
      </LinearGradient>
    </CardFrame>
  );
};

export default TwoXExhaustedCard;
