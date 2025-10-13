import { Pressable, View, ViewStyle } from 'react-native';
import {
  ArrowIcon,
  BackWithShaftIcon,
  OutlinedText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import { Props } from './types';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const AddPromptsHeader = ({ onPressBack, onPressHeader }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle: ViewStyle = { paddingTop: Math.max(top, dimensions[12]) };

  return (
    <View style={styles.headerWrap}>
      <View style={[styles.gradient, wrapperStyle]}>
        <TopNavIconButton
          icon={<BackWithShaftIcon color={colors.primary.yaleBlue} />}
          hitSlop={{
            top: dimensions[2],
            bottom: dimensions[2],
            left: dimensions[2],
            right: dimensions[2],
          }}
          onPress={onPressBack}
        />
        <Pressable style={styles.header} onPress={onPressHeader}>
          <OutlinedText>Add prompts</OutlinedText>
          <View style={styles.arrow}>
            <ArrowIcon color={colors.primary.yaleBlue} strokeWidth={3} />
          </View>
        </Pressable>
      </View>
    </View>
  );
};

export default AddPromptsHeader;
