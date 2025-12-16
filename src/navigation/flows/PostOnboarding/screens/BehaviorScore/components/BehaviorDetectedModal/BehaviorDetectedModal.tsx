import {
  ArrowIcon,
  BottomSheet,
  BottomSheetRef,
  CircularTimer,
  StyledText,
  VideoContent,
} from '@components';
import FastImage, { Source } from '@d11/react-native-fast-image';
import { colors, dimensions } from '@foundation';
import {
  BottomSheetView,
  useBottomSheetDynamicSnapPoints,
} from '@gorhom/bottom-sheet';
import { LinearGradient } from 'expo-linear-gradient';
import LottieView, { AnimationObject } from 'lottie-react-native';
import { forwardRef, useEffect, useState } from 'react';
import {
  Dimensions,
  Image,
  ImageStyle,
  StyleProp,
  TextStyle,
  TouchableOpacity,
  View,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import GradientProgressRing from '../GradientProgressRing';
import styles from './styles';

type BehaviorDetectedModalProps = {
  onDismiss?: () => void;
  heading: string;
  title: StyleText[];
  media: Media;
  action: Action;
  Review: BehaviorScoreToastCapsuleProps;
};
type Media =
  | {
      type: 'image';
      source: Source;
    }
  | {
      type: 'video';
      source: { uri: string };
    }
  | {
      type: 'lottie';
      source: AnimationObject | { uri: string };
    };
type Action = {
  title: string;
  onPress?: () => void;
};
type StyleText = {
  text: string;
  style?: StyleProp<TextStyle>;
};

const BehaviorDetectedModal = forwardRef<
  BottomSheetRef,
  BehaviorDetectedModalProps
>(({ onDismiss, heading, title, media, action, Review }, ref) => {
  const [isDismissible, setIsDismissible] = useState(false);
  const {
    animatedHandleHeight,
    animatedSnapPoints,
    animatedContentHeight,
    handleContentLayout,
  } = useBottomSheetDynamicSnapPoints(['CONTENT_HEIGHT']);
  return (
    <BottomSheet
      ref={ref}
      disableBottomPadding
      contentHeight={animatedContentHeight}
      enableHandlePanningGesture={isDismissible}
      enablePanDownToClose={isDismissible}
      handleHeight={animatedHandleHeight}
      paddingBottom={0}
      pressBehaviour={isDismissible ? 'close' : 'none'}
      snapPoints={animatedSnapPoints.value}
      style={{ marginTop: 0, paddingTop: 0 }}
      backgroundStyle={{
        marginTop: 0,
        paddingTop: 0,
        backgroundColor: colors.common.transparent,
      }}
      handleIndicatorStyle={{
        display: 'none',
        height: 0,
        width: 0,
        opacity: 0,
      }}
      onDismiss={isDismissible ? onDismiss : () => {}}
    >
      <BottomSheetView style={styles.container} onLayout={handleContentLayout}>
        <View style={styles.lottieContainer}>
          <View style={styles.timerWrapper}>
            <CircularTimer
              seconds={5}
              onClose={isDismissible ? onDismiss : () => {}}
              onTimeout={() => setIsDismissible(true)}
            />
          </View>
          <MediaPlayer media={media} />
        </View>
        <View style={{ height: dimensions[4] }} />
        <View style={{ marginHorizontal: dimensions[4], flex: 1 }}>
          <StyledText style={{ textAlign: 'center' }} variant="h3">
            {heading}
          </StyledText>
          <View style={{ height: dimensions[4] }} />
          <StyledText style={{ textAlign: 'center' }}>
            {title.map((item, index) => (
              <StyledText
                key={index + item.text}
                style={item.style}
                variant="h4"
              >
                {item.text}
              </StyledText>
            ))}
          </StyledText>
          <View style={{ height: dimensions[4] }} />
          {!!action && (
            <TouchableOpacity
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              onPress={action.onPress}
            >
              <StyledText
                style={{ textAlign: 'center', color: colors.primary.yaleBlue }}
                variant="h4"
              >
                {action.title}
              </StyledText>
              <Svg fill="none" style={styles.arrowSvg} viewBox="0 0 24 24">
                <Path
                  d="M9 18L15 12L9 6"
                  stroke={colors.primary.yaleBlue}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                />
              </Svg>
            </TouchableOpacity>
          )}
          <View style={{ height: dimensions[4] }} />
          {!!Review && <BehaviorScoreToastCapsule {...Review} />}
        </View>
      </BottomSheetView>
    </BottomSheet>
  );
});

export default BehaviorDetectedModal;

const MediaPlayer = ({ media }: { media: Media }) => {
  const [videoHeight, setVideoHeight] = useState<number | null>(null);
  const [imageHeight, setImageHeight] = useState<number | null>(null);
  const screenWidth = Dimensions.get('window').width;

  useEffect(() => {
    if (media.type === 'image') {
      const source = media.source as Source | { uri: string };

      if (typeof source === 'number') {
        try {
          const resolvedSource = Image.resolveAssetSource(source);
          if (resolvedSource) {
            const imageAspectRatio =
              resolvedSource.width / resolvedSource.height;
            const calculatedHeight = screenWidth / imageAspectRatio;
            setImageHeight(calculatedHeight);
          }
        } catch (error) {
          console.error('Failed to resolve local image:', error);
          setImageHeight(screenWidth);
        }
      } else if (source.uri) {
        Image.getSize(
          source.uri,
          (width, height) => {
            const imageAspectRatio = width / height;
            const calculatedHeight = screenWidth / imageAspectRatio;
            setImageHeight(calculatedHeight);
          },
          (error) => {
            console.error('Failed to get image size:', error);
            setImageHeight(screenWidth);
          }
        );
      }
    }
  }, [media, screenWidth]);

  if (media.type === 'image') {
    return (
      <FastImage
        resizeMode="cover"
        source={media.source}
        style={[
          styles.mediaStyle,
          imageHeight ? { height: imageHeight, width: screenWidth } : {},
        ]}
      />
    );
  } else if (media.type === 'video') {
    return (
      <VideoContent
        muted
        repeat
        contentFit="cover"
        paused={false}
        source={media.source}
        style={[
          styles.mediaStyle,
          videoHeight ? { height: videoHeight, width: screenWidth } : {},
        ]}
        onLoad={() => {
          // Note: expo-video doesn't provide naturalSize in onLoad
          // You may need to set a default height or get dimensions another way
          setVideoHeight(screenWidth * 0.75); // Default 4:3 aspect ratio
        }}
      />
    );
  } else if (media.type === 'lottie') {
    return (
      <LottieView
        autoPlay
        loop
        source={media.source}
        style={styles.lottieAnimation}
      />
    );
  }
  return null;
};
type BehaviorScoreToastCapsuleProps = {
  title: string;
  localImage: number;
  remoteImage: string;
  progress: number;
  imageIconStyle?: StyleProp<ImageStyle>;
};

const BehaviorScoreToastCapsule = ({
  title,
  localImage,
  remoteImage,
  progress,
  imageIconStyle,
}: BehaviorScoreToastCapsuleProps) => {
  return (
    <View style={styles.outerContainer}>
      <View style={styles.toastContainer}>
        <View style={styles.progressRingContainer}>
          <LinearGradient
            colors={['#03253A', '#093B5D']}
            end={{ x: 0, y: 0 }}
            start={{ x: 0, y: 1 }}
            style={styles.gradientBackground}
          />

          <GradientProgressRing
            color={colors.greenShades.gShadesGreen_1}
            completePercent={progress}
          />

          <View style={styles.centerContent}>
            {remoteImage ? (
              <FastImage
                resizeMode="contain"
                source={{ uri: remoteImage }}
                style={[styles.imageStyle, imageIconStyle]}
              />
            ) : localImage ? (
              <FastImage
                resizeMode="contain"
                source={localImage}
                style={[styles.imageStyle, imageIconStyle]}
              />
            ) : null}
          </View>
        </View>
        <View
          style={{
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <StyledText style={styles.titleText} variant="b2-b">
            {title}
          </StyledText>
          <ArrowIcon color={colors.primary.yaleBlue} size={16} />
        </View>
        <View style={styles.spacer} />
      </View>
    </View>
  );
};
