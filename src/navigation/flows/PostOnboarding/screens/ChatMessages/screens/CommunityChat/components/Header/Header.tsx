import {
  BackWithShaftIcon,
  MenuHorizontalIcon,
  StyledText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import { View, Pressable } from 'react-native';
import { Props } from './types';
import styles from './styles';
import FastImage from 'react-native-fast-image';
import Animated, {
  interpolate,
  useDerivedValue,
} from 'react-native-reanimated';

const uri =
  'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/chat/women-group-1.webp';
const headerHeight = 128;
const headerFinalHeight = 20;
console.log(headerHeight, headerFinalHeight);
const Header = ({
  navigateToPrevScreen,
  onPressMoreOptions,
  smallHeaderOpacity,
  headerHeight,
}: Props) => {
  const mappedValue = useDerivedValue(() => {
    // Map sharedValue from [0, -172] to [20, 128]
    const inputRange = [-172, 0];
    const outputRange = [128, 20];

    // Interpolating the value
    return interpolate(headerHeight.value, inputRange, outputRange);
  });

  return (
    <Animated.View style={[styles.header, { height: mappedValue }]}>
      <View style={styles.smallHeader}>
        <TopNavIconButton
          icon={
            <BackWithShaftIcon
              color={colors.primary.yaleBlue}
              size={dimensions[6]}
            />
          }
          onPress={navigateToPrevScreen}
        />
        <View
          style={[styles.smallTitleContainer, { opacity: smallHeaderOpacity }]}
        >
          <CommunityLogo size="sm" />
          <StyledText style={styles.title} variant="h4">
            Beauty, Brains, and Beyond
          </StyledText>
        </View>
        <Pressable style={styles.menu} onPress={onPressMoreOptions}>
          <MenuHorizontalIcon
            color={colors.common.white}
            size={dimensions[5]}
          />
        </Pressable>
      </View>
      <View
        style={styles.largeHeader}
        onLayout={(e) => console.log(e.nativeEvent.layout.height)}
      >
        <CommunityLogo size="lg" />
        <View style={styles.textHeader}>
          <StyledText style={styles.title} variant="h3">
            Beauty, Brains, and Beyond
          </StyledText>
          <StyledText style={styles.description} variant="b2">
            Be anonymous and share stories, seek advice, or just gossip about
            dating life, self-care, and more!
          </StyledText>
        </View>
      </View>
    </Animated.View>
  );
};

export default Header;

const CommunityLogo = ({ size }: { size: 'sm' | 'lg' }) => {
  return (
    <FastImage
      source={{ uri }}
      style={[
        styles.logo,
        { height: size === 'sm' ? dimensions[8] : dimensions[16] },
      ]}
    />
  );
};
