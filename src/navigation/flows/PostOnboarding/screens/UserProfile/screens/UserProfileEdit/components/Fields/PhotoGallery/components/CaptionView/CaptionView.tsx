import { Pressable, View } from 'react-native';
import {
  BotIcon,
  EditIcon,
  PlusIcon,
  StyledText,
  TopNavIconButton,
} from '@components';
import styles from './styles';
import { colors } from '@foundation';

type Props = {
  onPress: () => void;
  isEmpty?: boolean;
  caption?: string;
};

const CaptionView = ({ onPress, isEmpty = false, caption }: Props) => {
  return (
    <Pressable
      style={[styles.wrapper, isEmpty && styles.emptyWrapper]}
      onPress={onPress}
    >
      {isEmpty ? (
        <View style={styles.insideWrap}>
          <View style={styles.botIcon}>
            <BotIcon color={colors.greenShades.gShadesGreen_3} size={12} />
          </View>
          <StyledText numberOfLines={2} style={styles.text} variant="b2-mi">
            Add photo with AI..
          </StyledText>
        </View>
      ) : (
        <View style={styles.insideWrap2}>
          <StyledText numberOfLines={2} style={styles.text} variant="b2-mi">
            {caption || 'Add a caption...'}
          </StyledText>
          <TopNavIconButton
            hideBorder
            withBackground
            colorScheme="blue"
            size="sm"
            icon={
              caption ? (
                <EditIcon color={colors.common.white} size={10} />
              ) : (
                <PlusIcon color={colors.common.white} size={12} />
              )
            }
            onPress={onPress}
          />
        </View>
      )}
    </Pressable>
  );
};

export default CaptionView;
