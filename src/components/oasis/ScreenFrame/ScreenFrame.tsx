import { Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import styles from './styles';
import { colors as foundationColors } from '@foundation';

import type { Props } from './types';

const DEFAULT_BACKGROUND_GRADIENT = [
  foundationColors.cyan,
  foundationColors.jordyBlue,
];

/**
 * TODO: Change background doodle image.
 *
 * {@link "https://www.figma.com/file/YjrGkfSrjzMmevzSlIDp7D/%F0%9F%8F%9D%EF%B8%8F-Oasis-Design-system?node-id=855%3A4012&t=gVupCYkKnt23Y0hb-0"}
 *
 * The above background image is not repeating the pattern. To use this, either the
 * full resolution image needs to be used (which will increase the app size) or ask
 * the design team to make it repeatable (so that the smallest portion can be saved)
 */
const ScreenFrame = ({
  children,
  bgSource = require('@images/common/background.webp'),
  colors = DEFAULT_BACKGROUND_GRADIENT,
  showBgImage = false,
}: Props) => {
  return (
    <LinearGradient colors={colors} style={styles.wrapper}>
      {showBgImage ? (
        <Image
          resizeMode="repeat"
          source={bgSource}
          style={styles.background}
        />
      ) : null}
      {children}
    </LinearGradient>
  );
};

export default ScreenFrame;
