import { BackWithShaftIcon, MenuHorizontalIcon, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import {
  Dimensions,
  Image,
  ImageStyle,
  Pressable,
  View,
  ViewStyle,
} from 'react-native';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import { CommunityHeaderRef, Props } from './types';

import ModalWrapper from '@components/oasis/ModalWrapper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import EditInfoModal from '../EditInfoModal';
import styles from './styles';

const AnimatedImage = Animated.createAnimatedComponent(Image);
const AnimatedText = Animated.createAnimatedComponent(StyledText);
const width = Dimensions.get('screen').width;

const Header = forwardRef<CommunityHeaderRef, Props>(
  (
    { navigateToPrevScreen, onPressMoreOptions, height, communityData },
    ref
  ) => {
    const { top } = useSafeAreaInsets();

    const wrapperStyles: ViewStyle = {
      paddingTop: Math.max(dimensions[12], top),
    };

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
      // const minLength = 14; // Corresponds to translateX of 46
      // const maxLength = 26; // Corresponds to translateX of -24
      // const minTranslateX = 48;
      // const maxTranslateX = -8;
      // const length = (communityData?.title ?? '').length;

      // Linear interpolation to find translateX
      // const translateX =
      //   minTranslateX +
      //   ((length - minLength) / (maxLength - minLength)) *
      //     (maxTranslateX - minTranslateX);
      const translateX = 48;

      return {
        opacity: interpolate(
          animatedHeight.value,
          [40, 80, 120, 200],
          [1, 0, 0, 1]
        ),
        transform: [
          {
            translateX: interpolate(
              animatedHeight.value,
              [40, 200],
              [0, translateX]
            ),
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
              [0, width / 4 + 13]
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

    const openModal = () => setIsEditModalVisible(true);
    const closeModal = () => setIsEditModalVisible(false);
    const onPressMenuInModal = () => {
      closeModal();
      setTimeout(() => {
        onPressMoreOptions();
      }, 10);
    };

    useImperativeHandle(
      ref,
      () => {
        return {
          openEditModal: openModal,
        };
      },
      []
    );

    return (
      <>
        <Animated.View style={styles.header}>
          <View style={[styles.smallHeader, wrapperStyles]}>
            {/* <TopNavIconButton
              icon={
                <BackWithShaftIcon
                  color={colors.primary.yaleBlue}
                  size={dimensions[6]}
                />
              }
              onPress={navigateToPrevScreen}
            /> */}
            <Pressable style={styles.backButton} onPress={navigateToPrevScreen}>
              <BackWithShaftIcon
                color={colors.common.white}
                size={dimensions[4]}
              />
            </Pressable>
            <View style={styles.smallTitleContainer}>
              <CommunityLogo
                style={imageStyles}
                uri={communityData?.mainImage ?? ''}
              />
              <AnimatedText style={[styles.title, titleStyles]} variant="h4">
                {communityData?.title ?? ''}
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
            {communityData?.headerDescription ?? ''}
          </AnimatedText>
        </Animated.View>
        <ModalWrapper
          statusBarTranslucent
          transparent
          animationType="fade"
          visible={isEditModalVisible}
        >
          <EditInfoModal
            onClose={closeModal}
            onPressMenuInModal={onPressMenuInModal}
          />
        </ModalWrapper>
      </>
    );
  }
);

export default Header;

const CommunityLogo = ({ style, uri }: { style: ImageStyle; uri: string }) => {
  return <AnimatedImage source={{ uri }} style={[styles.logo, style]} />;
};
