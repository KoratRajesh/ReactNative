import { View } from 'react-native';
import { CrossIcon, OutlinedText, TopNavIconButton } from '@components';
import { colors, dimensions } from '@foundation';
import styles from './styles';
import type { Props } from './types';

const Header = ({ title, navigateToPrevScreen }: Props) => {
  return (
    <View style={styles.titleView}>
      <TopNavIconButton
        hitSlop={{
          top: dimensions[2],
          bottom: dimensions[2],
          left: dimensions[2],
          right: dimensions[2],
        }}
        icon={
          <CrossIcon
            color={colors.primary.yaleBlue}
            size={dimensions[6]}
            strokeWidth={1.2}
          />
        }
        onPress={navigateToPrevScreen}
      />
      <View style={styles.titleWrapper}>
        <OutlinedText variant="h2-pro">{title}</OutlinedText>
      </View>
      <View style={{ height: 36, aspectRatio: 1 }} />
    </View>
  );
};

export default Header;
