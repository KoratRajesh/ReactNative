import { Pressable, View } from 'react-native';
import { CrossIcon, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Props } from './types';
import styles from './styles';

const Header = ({ onTapClose, title }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };

  return (
    <View style={[styles.headerView, wrapperStyle]}>
      <View style={styles.headerInside}>
        <Pressable style={styles.closeButtonWrap} onPress={onTapClose}>
          <CrossIcon color={colors.background.white} size={dimensions[6]} />
        </Pressable>
        <StyledText style={styles.insightsCount} variant="b1-m">
          {title}
        </StyledText>
      </View>
    </View>
  );
};

export default Header;
