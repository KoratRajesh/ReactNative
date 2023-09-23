import { Show, StyledText } from '@components';
import { useState } from 'react';

import { ActivityIndicator, Pressable, View } from 'react-native';
import styles from './styles';
import { Props } from './types';

const BottomMenuSheetContent = ({
  onPressArchive,
  onPressDelete,
  isArchived,
}: Props) => {
  const [loading, setLoading] = useState(false);
  return (
    <View
      style={{
        paddingHorizontal: 20,
        paddingVertical: 10,
      }}
    >
      <Pressable style={styles.buttonWrapper} onPress={onPressArchive}>
        <StyledText variant="b1-m">
          {isArchived ? 'Restore' : 'Archive'}
        </StyledText>
      </Pressable>
      <View style={styles.divider} />
      <Pressable
        style={styles.buttonWrapper}
        onPress={() => {
          onPressDelete();
          setLoading(true);
        }}
      >
        <Show when={loading}>
          <ActivityIndicator />
        </Show>
        <StyledText variant="b1-m">
          {loading ? 'Deleting' : 'Delete'}
        </StyledText>
      </Pressable>
    </View>
  );
};

export default BottomMenuSheetContent;
