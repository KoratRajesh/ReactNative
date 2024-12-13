import { Pressable, View } from 'react-native';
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
  const wrapperStyles = { paddingTop: Math.max(dimensions[12], top) };

  return (
    <View style={[styles.headerWrap, wrapperStyles]}>
      <View style={styles.gradient}>
        <TopNavIconButton
          icon={<BackWithShaftIcon color={colors.primary.yaleBlue} />}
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
