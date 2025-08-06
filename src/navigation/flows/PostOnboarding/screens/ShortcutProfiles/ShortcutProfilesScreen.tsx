// import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, dimensions } from '@foundation';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  GradientText,
  PrimaryButton,
  ScreenFrame,
  StyledText,
} from '@components';
import Svg, { Path } from 'react-native-svg';
import FastImage from '@d11/react-native-fast-image';
import styles from './styles';
// import { Props } from './types';

// const ShortcutProfilesScreen = ({ navigation }: Props) => {
const ShortcutProfilesScreen = () => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };

  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyle]}>
        <View style={styles.cardTopWrap}>
          <LinearGradient
            colors={['#EDF6FF', '#B5DDF7']}
            style={styles.topGradientBg}
          />
          {/* <FastImage
            resizeMode="contain"
            source={require('@images/shortcut/purchase-shortcut.webp')}
            style={styles.headerImage}
          /> */}
          <View style={styles.arcWrap}>
            <Svg
              height="100%"
              preserveAspectRatio="none"
              viewBox="0 0 1 1"
              width="100%"
            >
              <Path
                d="M 0,1 Q 0.5,0 1,1"
                fill={colors.background.arcticBlue}
                strokeWidth={0.01}
              />
            </Svg>
          </View>
          <FastImage
            resizeMode="contain"
            source={require('@images/shortcut/shortcut-with-bg.webp')}
            style={styles.shortcutCenterLogo}
          />
        </View>
        <View style={styles.infoWrap}>
          <View style={styles.titleInfo}>
            <StyledText style={styles.introducing} variant={'b1'}>
              Introducing
            </StyledText>
            <GradientText
              gradientColors={['#0E5E91', '#0D3B5C']}
              variant={'h-bold'}
              style={{
                overflow: 'visible',
                alignSelf: 'center',
                width: 220,
              }}
            >
              SHORTCUT
            </GradientText>
          </View>
          <StyledText style={styles.infoText} variant={'h2-r'}>
            Skip the meme swiping. Directly see profile suggestions
          </StyledText>
          <View style={{ alignItems: 'center', gap: 12 }}>
            <PrimaryButton
              borderWidth={0}
              label="Get profiles now"
              size="md"
              // onPress={onPressCheckOutNow}
            />
          </View>
        </View>
      </View>
    </ScreenFrame>
  );
};

export default ShortcutProfilesScreen;
