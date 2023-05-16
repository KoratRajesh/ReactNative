import { Pressable, View } from 'react-native';
import { BookmarkIcon, ShareIcon } from '@components';
import { colors, dimensions } from '@foundation';
import { Props } from './types';
import { styles } from './styles';

const MemeAction = ({ onPressShare }: Props) => {
  return (
    <View style={styles.actionBar}>
      <Pressable onPress={onPressShare}>
        <ShareIcon color={colors.white} size={dimensions[8]} />
      </Pressable>
      <Pressable onPress={onPressShare}>
        <BookmarkIcon color={colors.white} size={dimensions[8]} />
      </Pressable>
    </View>
  );
};

export default MemeAction;
