import {
  BackWithShaftIcon,
  MenuHorizontalIcon,
  StyledText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';

import { useState, useEffect, useRef } from 'react';
import {
  Dimensions,
  Image,
  ImageStyle,
  Modal,
  Pressable,
  View,
} from 'react-native';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import EditInfoModal from '../EditInfoModal';
import styles from './styles';
import { Props } from './types';

const AnimatedImage = Animated.createAnimatedComponent(Image);
const AnimatedText = Animated.createAnimatedComponent(StyledText);
const width = Dimensions.get('screen').width;

const uri =
  'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/chat/women-group-1.webp';

const Header = ({
  navigateToPrevScreen,
  onPressMoreOptions,
  height,
}: Props) => {
  const animatedHeight = useSharedValue(0);
  const modalViewRef = useRef<View>(null);
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);

  useEffect(() => {
    const listener = height.addListener(({ value }) => {
      animatedHeight.value = interpolate(value, [-162, 0], [40, 200]);
    });
    return () => {
      height.removeListener(listener);
    };
  }, [animatedHeight, height]);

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
      opacity: interpolate(
        animatedHeight.value,
        [40, 80, 120, 200],
        [1, 0, 0, 1]
      ),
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

  // const openModal = () => setIsEditModalVisible(true);
  const closeModal = () => setIsEditModalVisible(false);
  const onPressMenuInModal = () => {
    closeModal();
    setTimeout(() => {
      onPressMoreOptions();
    }, 10);
  };

  return (
    <>
      <Animated.View style={styles.header}>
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
          <View style={styles.smallTitleContainer}>
            <CommunityLogo style={imageStyles} />
            <AnimatedText style={[styles.title, titleStyles]} variant="h4">
              Beauty, Brains, and Beyond
            </AnimatedText>
          </View>
          <Pressable
            ref={modalViewRef}
            style={styles.menu}
            onPress={onPressMoreOptions}
          >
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
          Be anonymous and share stories, seek advice, or just gossip about
          dating life, self-care, and more!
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
      <Modal statusBarTranslucent transparent visible={isEditModalVisible}>
        <EditInfoModal
          onClose={closeModal}
          onPressMenuInModal={onPressMenuInModal}
        />
      </Modal>
    </>
  );
};

export default Header;

const CommunityLogo = ({ style }: { style: ImageStyle }) => {
  return <AnimatedImage source={{ uri }} style={[styles.logo, style]} />;
};
