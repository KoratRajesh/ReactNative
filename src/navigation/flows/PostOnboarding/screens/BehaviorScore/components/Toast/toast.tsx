import { LinearGradient } from 'expo-linear-gradient';
import { View, StyleProp } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@foundation';
import { StyledText } from '@components';
import GradientProgressRing from '../GradientProgressRing';
import FastImage, { ImageStyle } from '@d11/react-native-fast-image';
import { styles } from './styles';

type BehaviorScoreToastProps = {
  title: string;
  localImage: number;
  remoteImage: string;
  progress: number;
  imageIconStyle?: StyleProp<ImageStyle>;
};
const BehaviorScoreToast = ({
  title,
  localImage,
  remoteImage,
  progress,
  imageIconStyle,
}: BehaviorScoreToastProps) => {
  const { top } = useSafeAreaInsets();
  return (
    <LinearGradient
      locations={[0, 0.5635, 0.7628, 0.921, 1]}
      colors={[
        'rgba(0, 0, 0, 0.9)',
        'rgba(0, 0, 0, 0.8)',
        'rgba(0, 0, 0, 0.5)',
        'rgba(0, 0, 0, 0.1)',
        'rgba(0, 0, 0, 0)',
      ]}
    >
      <View style={[styles.outerContainer, { marginTop: top }]}>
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

            {/* Content inside the progress ring */}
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
    </LinearGradient>
  );
};

export default BehaviorScoreToast;
