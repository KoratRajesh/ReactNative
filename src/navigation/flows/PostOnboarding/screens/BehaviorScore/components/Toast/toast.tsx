import { LinearGradient } from 'expo-linear-gradient';
import { View, StyleProp, Dimensions, LayoutAnimation } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, dimensions } from '@foundation';
import { OutlinedText, StyledText } from '@components';
import GradientProgressRing from '../GradientProgressRing';
import FastImage, { ImageStyle } from '@d11/react-native-fast-image';
import { styles } from './styles';
import { useEffect, useCallback, useState } from 'react';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  runOnJS,
  withSpring,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Svg, { Path } from 'react-native-svg';

const UpGreenArrow = ({ size = 12 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{transform: [{rotate: '-90deg'}]}}>
    <Path
      d="M5 12H19M19 12L13 6M19 12L13 18"
      stroke={colors.semantics.aquaGreenGreen_1}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const DownRedArrow = ({ size = 12 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{transform: [{rotate: '-90deg'}]}}>
    <Path
      d="M19 12H5M5 12L11 6M5 12L11 18"
      stroke={colors.semantics.cinnamonRedRed_1}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

type BehaviorScoreToastProps = {
  title: string;
  localImage: number;
  remoteImage: string;
  progress: number;
  imageIconStyle?: StyleProp<ImageStyle>;
  onDismiss?: () => void;
  duration?: number;
  increasedBy?:number;
};

const BehaviorScoreToast = ({
  title,
  localImage,
  remoteImage,
  progress,
  imageIconStyle,
  onDismiss,
  duration = 5000,
  increasedBy,
}: BehaviorScoreToastProps) => {
  const { top } = useSafeAreaInsets();
  const [showSaperator,setShowSaperator] = useState(false);
  const translateY = useSharedValue(-200);
  const opacity = useSharedValue(0);
  const textWidth = useSharedValue(dimensions[14]);
  const [progressScore,setProgressScore] = useState<number>(0);

  useEffect(() => {
    translateY.value = withSpring(0, { damping: 20, stiffness: 100 });
    opacity.value = withTiming(1, { duration: 300 });
    
    const timer = setTimeout(() => {
      setShowSaperator(true);
      const windowWidth = Dimensions.get('window').width;
      const targetWidth = windowWidth - 32;
      textWidth.value = withSpring(targetWidth, { damping: 20, stiffness: 100 });
    }, 2000);

    return () => clearTimeout(timer);
  }, [opacity, translateY, textWidth]);
  useEffect(()=>{
    const timer = setTimeout(()=>{
      progress && increasedBy && setProgressScore(progress+increasedBy)
    },1500)
    return () => clearTimeout(timer)
  },[progress])
  useEffect(() => {
    setProgressScore(progress);
  },[progress]);
  const handleDismiss = useCallback(() => {
    translateY.value = withTiming(-200, { duration: 300 });
    opacity.value = withTiming(0, { duration: 300 }, () => {
      if (onDismiss) {
        runOnJS(onDismiss)();
      }
    });
  }, [onDismiss, translateY, opacity]);

  useEffect(() => {
    const timer = setTimeout(() => {
      handleDismiss();
    }, duration);

    return () => clearTimeout(timer);
  }, [handleDismiss, duration]);

  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      if (event.translationY < 0) {
        translateY.value = event.translationY;
        opacity.value = Math.max(0, 1 + event.translationY / 100);
      }
    })
    .onEnd((event) => {
      if (event.translationY < -50 || event.velocityY < -500) {
        runOnJS(handleDismiss)();
      } else {
        translateY.value = withSpring(0);
        opacity.value = withTiming(1);
      }
    });

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: translateY.value }],
      opacity: opacity.value,
    };
  });

  const textAnimatedStyle = useAnimatedStyle(() => {
    return {
      width: textWidth.value,
    };
  });


  const renderProgressScore = () => {
    if(progressScore <= 0){
      return null
    }
    return (
      <View style={{ alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
          <OutlinedText>{progressScore}</OutlinedText>

        {increasedBy !== undefined && (
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center"}}>
            {increasedBy > 0 ? <UpGreenArrow /> : increasedBy < 0 ? <DownRedArrow /> : null}
            <StyledText variant="b2-m" style={{color: increasedBy<0?colors.semantics.cinnamonRedRed_1:colors.semantics.aquaGreenGreen_1}}>
              {Math.abs(increasedBy)}
            </StyledText>
          </View>
        )}
      </View>
    );
  };

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View style={animatedStyle}>
        <LinearGradient
          locations={[0, 0.5635, 0.7628, 0.921, 1]}
          colors={[
            'rgba(0, 0, 0, 0.9)',
            'rgba(0, 0, 0, 0.8)',
            'rgba(0, 0, 0, 0.5)',
            'rgba(0, 0, 0, 0.1)',
            'rgba(0, 0, 0, 0)',
          ]}
          style={{alignItems:"center",justifyContent:"center"}}
        >
          <View style={[styles.outerContainer, { marginTop: top }]}>
            <Animated.View style={[styles.toastContainer,textAnimatedStyle]}>
              <View style={styles.progressRingContainer}>
                
                <GradientProgressRing
                  color={colors.greenShades.gShadesGreen_1}
                  completePercent={progress}
                  increasedBy={increasedBy}
                >
                  <LinearGradient
                  colors={['#03253A', '#093B5D']}
                  end={{ x: 0, y: 0 }}
                  start={{ x: 0, y: 1 }}
                  style={styles.gradientBackground}
                >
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
                  ) : renderProgressScore()}
                </LinearGradient>
                </GradientProgressRing>
              </View> 
               {!!showSaperator && (
                 <View style={{flex: 1, paddingLeft: dimensions[2.5],paddingRight:dimensions[4]}}>
                   <StyledText variant="b2-b" numberOfLines={2} style={{textAlign: 'left'}}>
                     {title}
                   </StyledText>
                 </View>
               )}
            </Animated.View>
          </View>
        </LinearGradient>
      </Animated.View>
    </GestureDetector>
  );
};

export default BehaviorScoreToast;
