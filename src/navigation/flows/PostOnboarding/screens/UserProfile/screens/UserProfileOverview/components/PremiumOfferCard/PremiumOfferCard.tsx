import { CrossIcon, StyledText } from '@components';
import { colors, ICON_MAP } from '@foundation';
import { Pressable, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import styles from './styles';
import { Props } from './types';
import AnimatedLottieView from 'lottie-react-native';

const PremiumOfferCard = ({
  dismissModal,
  discount,
  subTitle,
  bgUrl,
  offerGroupType,
  offerDisplayText,
}: Props) => {
  const offerName =
    offerGroupType === 'SUBSCRIPTION_VIP'
      ? 'Premium MAX'
      : offerGroupType === 'SUBSCRIPTION_PLUS'
      ? 'Premium PRO'
      : offerGroupType === 'ALL'
      ? 'All Premium'
      : 'Premium LITE';
  return (
    <View style={styles.wrapper}>
      <LinearGradient
        colors={['#000000', '#0B2C46']}
        style={styles.insideWrapper}
      >
        {bgUrl ? (
          <View style={styles.bgImage}>
            <FastImage source={{ uri: bgUrl }} style={styles.bgImage} />
            <View style={styles.scrim} />
          </View>
        ) : null}
        <View style={styles.innerWrapper}>
          <FastImage
            resizeMode="contain"
            source={ICON_MAP[offerGroupType]}
            style={styles.premiumLogo}
          />
          <StyledText style={styles.title} variant="h3">
            {offerDisplayText ??
              `${discount ? discount + '%' : '10%'} off ${offerName}`}
          </StyledText>
          {subTitle}
        </View>
        <Pressable
          hitSlop={32}
          style={styles.crossIconWrapper}
          onPress={dismissModal}
        >
          <CrossIcon color={colors.common.white} size={16} />
        </Pressable>
      </LinearGradient>
      <AnimatedLottieView
        autoPlay
        cacheComposition
        loop
        source={require('@lottie/common/red-blinker.json')}
        style={{
          height: 12,
          aspectRatio: 1,
          position: 'absolute',
          top: 20,
          left: 20,
        }}
      />
    </View>
  );
};

export default PremiumOfferCard;
