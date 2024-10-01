import {
  BackWithShaftIcon,
  MenuHorizontalIcon,
  StyledText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import { View, Pressable, Image, ImageStyle, Dimensions } from 'react-native';
import { Props } from './types';
import styles from './styles';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import { useEffect } from 'react';
const AnimatedImage = Animated.createAnimatedComponent(Image);
const AnimatedText = Animated.createAnimatedComponent(StyledText);
const width = Dimensions.get('screen').width;

const uri =
  'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/chat/women-group-1.webp';

const Header = ({
  navigateToPrevScreen,
  onPressMoreOptions,
  smallHeaderOpacity,
  height,
}: Props) => {
  const animatedHeight = useSharedValue(0);

  const animatedStyles = useAnimatedStyle(
    () => ({
      height: animatedHeight.value,
    }),
    []
  );

  useEffect(() => {
    const listener = height.addListener(({ value }) => {
      console.log(value);
      animatedHeight.value = interpolate(value, [-172, 0], [40, 200]);
    });
    return () => {
      height.removeListener(listener);
    };
  }, [animatedHeight, height]);

  /**
   * descOpacity
   * scale name
   * scale image
   * translate name
   * translate image
   */

  const descriptionStyles = useAnimatedStyle(() => {
    return {
      opacity: interpolate(animatedHeight.value, [40, 200], [0, 1]),
      transform: [
        {
          translateY: interpolate(animatedHeight.value, [40, 200], [0, 100]),
        },
      ],
    };
  }, []);

  const titleStyles = useAnimatedStyle(() => {
    return {
      transform: [
        {
          translateX: interpolate(animatedHeight.value, [40, 200], [0, -4]),
        },
        {
          translateY: interpolate(animatedHeight.value, [40, 200], [0, 110]),
        },
        {
          scale: interpolate(animatedHeight.value, [40, 200], [1, 17 / 14]),
        },
      ],
    };
  }, []);
  const imageStyles = useAnimatedStyle(() => {
    return {
      // opacity: interpolate(animatedHeight.value, [40, 200], [1, 0]),
      transform: [
        {
          translateX: interpolate(
            animatedHeight.value,
            [40, 200],
            [0, width / 4 + 10]
          ),
        },
        {
          scale: interpolate(animatedHeight.value, [40, 200], [1, 2]),
        },
        {
          translateY: interpolate(animatedHeight.value, [40, 200], [0, 30]),
        },
      ],
    };
  }, []);

  return (
    <Animated.View style={[styles.header, animatedStyles]}>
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
          <CommunityLogo style={imageStyles} />
          <AnimatedText style={[styles.title, titleStyles]} variant="h4">
            Beauty, Brains, and Beyond
          </AnimatedText>
        </View>
        <Pressable style={styles.menu} onPress={onPressMoreOptions}>
          <MenuHorizontalIcon
            color={colors.common.white}
            size={dimensions[5]}
          />
        </Pressable>
      </View>
      <AnimatedText
        style={[styles.description, descriptionStyles]}
        variant="b2"
      >
        Be anonymous and share stories, seek advice, or just gossip about dating
        life, self-care, and more!
      </AnimatedText>
      {/* <View style={styles.largeHeader}>
        <CommunityLogo style={imageStyles} />
        <View style={styles.textHeader}>
          <StyledText style={styles.title} variant="h3">
            Beauty, Brains, and Beyond
          </StyledText>
          <StyledText style={styles.description} variant="b2">
            Be anonymous and share stories, seek advice, or just gossip about
            dating life, self-care, and more!
          </StyledText>
        </View>
      </View> */}
    </Animated.View>
  );
};

export default Header;

const CommunityLogo = ({ style }: { style: ImageStyle }) => {
  return <AnimatedImage source={{ uri }} style={[styles.logo, style]} />;
};
