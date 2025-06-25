import { forwardRef } from 'react';
import {
  ImageStyle,
  StyleProp,
  TextStyle,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  BottomSheet,
  BottomSheetRef,
  StyledText,
  VideoContent,
} from '@components';
import {
  useBottomSheetDynamicSnapPoints,
  BottomSheetView,
} from '@gorhom/bottom-sheet';
import LottieView from 'lottie-react-native';
import styles from './styles';
import FastImage, { Source } from '@d11/react-native-fast-image';
import GradientProgressRing from '../GradientProgressRing';
import Svg, { LinearGradient, Path } from 'react-native-svg';
import { colors, dimensions } from '@foundation';
import { ReactVideoSource } from 'react-native-video';

type BehaviorDetectedModalProps = {
  onDismiss?: () => void;
  heading: string;
  title: StyleText[];
  media: Media;
  action: Action;
  Review: BehaviorScoreToastCapsuleProps;
};
type Media = {
  type: string;
  source: Source | ReactVideoSource | { uri: string };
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
      handleHeight={animatedHandleHeight}
      paddingBottom={0}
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
      onDismiss={onDismiss}
    >
      <BottomSheetView style={styles.container} onLayout={handleContentLayout}>
        <View style={styles.lottieContainer}>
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
  if (media.type === 'image') {
    return (
      <FastImage
        resizeMode="cover"
        source={media.source}
        style={styles.mediaStyle}
      />
    );
  } else if (media.type === 'video') {
    return (
      <VideoContent
        muted
        resizeMode="contain"
        source={media.source}
        style={styles.mediaStyle}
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
        <StyledText style={styles.titleText} variant="b2-b">
          {title}
        </StyledText>
        <View style={styles.spacer} />
      </View>
    </View>
  );
};
