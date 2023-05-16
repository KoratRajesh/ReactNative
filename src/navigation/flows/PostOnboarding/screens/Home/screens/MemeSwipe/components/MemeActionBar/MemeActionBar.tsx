import { TouchableOpacity, View } from 'react-native';
import { BookmarkIcon, ShareIcon } from '@components';
import { colors, dimensions } from '@foundation';
import { Props } from './types';
import { styles } from './styles';

const MemeAction = ({ onPressShare }: Props) => {
  return (
    <View style={styles.actionBar}>
      <TouchableOpacity onPress={onPressShare}>
        <ShareIcon color={colors.white} size={dimensions[8]} />
      </TouchableOpacity>
      <TouchableOpacity onPress={onPressShare}>
        <BookmarkIcon color={colors.white} size={dimensions[8]} />
      </TouchableOpacity>
    </View>
  );
};

export default MemeAction;
