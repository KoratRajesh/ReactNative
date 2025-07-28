import { Show, StyledText } from '@components';
import { useState } from 'react';

import { ActivityIndicator, Pressable, View } from 'react-native';
import styles from './styles';
import { Props } from './types';
import { colors } from '@foundation';

const BottomMenuSheetContent = ({
  onPressArchive,
  onPressDelete,
  onPressReport,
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
          {isArchived ? 'Unarchive' : 'Archive'}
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
      <View style={styles.divider} />
      <Pressable
        style={styles.buttonWrapper}
        onPress={() => {
          onPressReport();
          setLoading(true);
        }}
      >
        <Show when={loading}>
          <ActivityIndicator />
        </Show>
        <StyledText
          style={{ color: colors.semantics.cinnamonRed }}
          variant="b1-m"
        >
          {loading ? 'Reporting...' : 'Report'}
        </StyledText>
      </Pressable>
    </View>
  );
};

export default BottomMenuSheetContent;
