import { View } from 'react-native';

import styles from './styles';

import type { Props } from './types';

const AvatarRow = ({ firstAvatar, secondAvatar }: Props) => {
  return (
    <View style={styles.circleWrapper}>
      <View style={styles.circle}>{firstAvatar}</View>
      <View style={[styles.circle, styles.secondCircle]}>{secondAvatar}</View>
    </View>
  );
};

export default AvatarRow;
