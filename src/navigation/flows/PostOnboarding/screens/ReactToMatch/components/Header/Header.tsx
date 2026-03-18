import { Pressable, View } from 'react-native';
import {
  TopNavIconButton,
  OutlinedText,
  BackWithShaftIcon,
  UndoIcon,
  Show,
} from '@components';
import styles from './styles';
import { colors, dimensions } from '@foundation';
import type { Props } from './types';

const Header = ({
  onBackPress,
  onPressUndoSnooze,
  isUndoAvailable,
  customTitle,
  showUndo = false,
}: Props) => {
  return (
    <View style={styles.wrapper}>
      <TopNavIconButton
        icon={<BackWithShaftIcon size={dimensions[5]} />}
        size="md"
        onPress={onBackPress}
      />
      {customTitle ? (
        customTitle
      ) : (
        <OutlinedText variant="h2">Profile</OutlinedText>
      )}
      <Show when={showUndo}>
        <Pressable style={styles.undoIconWrap} onPress={onPressUndoSnooze}>
          <UndoIcon
            size={20}
            strokeWidth={1.3}
            color={
              isUndoAvailable
                ? colors.primary.yaleBlue
                : colors.typography.blueDisabled
            }
          />
        </Pressable>
      </Show>
    </View>
  );
};

export default Header;
