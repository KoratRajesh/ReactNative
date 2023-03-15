import { View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';

import { convertBase100ToHex } from '@utils';

import styles from './styles';
import { colors } from '@foundation';

import type { Props } from './types';

const COLORS = [
  colors.transparent,
  colors.black + convertBase100ToHex(72),
  colors.black + convertBase100ToHex(88),
];

const ProfilePicCard = ({ children, url }: Props) => {
  return (
    <View style={styles.wrapper}>
      <Image source={url} style={styles.image} />
      <LinearGradient colors={COLORS} style={styles.gradient}>
        {children}
      </LinearGradient>
    </View>
  );
};

export default ProfilePicCard;
