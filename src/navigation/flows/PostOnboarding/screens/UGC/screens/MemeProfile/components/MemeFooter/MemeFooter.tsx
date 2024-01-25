import { View } from 'react-native';

import { PinIcon, UserIcon } from '@components';
import { colors } from '@foundation';
import styles from './styles';
import { Props } from './types';
import { useMemo } from 'react';

const MemeFooter = ({ item }: Props) => {
  const leftElement = useMemo(() => {
    if (item.isPinned) {
      return <PinIcon color={colors.white} fillColor={colors.white} />;
    }
  }, [item.isPinned]);
  const rightElement = <UserIcon color={colors.transparent} />;
  return (
    <View style={styles.wrapper}>
      <View style={styles.leftElement}>{leftElement}</View>
      <View style={styles.rightElement}>{rightElement}</View>
    </View>
  );
};

export default MemeFooter;
