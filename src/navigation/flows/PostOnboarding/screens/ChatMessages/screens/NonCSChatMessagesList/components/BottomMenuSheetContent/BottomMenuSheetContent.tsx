import { StyledText } from '@components';
import { colors } from '@foundation';

import { Pressable, View } from 'react-native';
import styles from './styles';
import { Props } from './types';

const BottomMenuSheetContent = ({
  onPressViewProfile,
  onPressArchive,
  onPressUnmatch,
  onPressReport,
  isArchived,
}: Props) => {
  return (
    <View
      style={{
        paddingHorizontal: 20,
      }}
    >
      <Pressable style={styles.buttonWrapper} onPress={onPressViewProfile}>
        <StyledText>View Profile</StyledText>
      </Pressable>
      <View style={styles.divider} />
      <Pressable style={styles.buttonWrapper} onPress={onPressArchive}>
        <StyledText>{isArchived ? 'Restore' : 'Archive'}</StyledText>
      </Pressable>
      <View style={styles.divider} />
      <Pressable style={styles.buttonWrapper} onPress={onPressUnmatch}>
        <StyledText>Unmatch</StyledText>
      </Pressable>
      <View style={styles.divider} />
      <Pressable style={styles.buttonWrapper} onPress={onPressReport}>
        <StyledText
          style={{
            color: colors.cinnabarRed,
          }}
        >
          Report & Unmatch
        </StyledText>
      </Pressable>
    </View>
  );
};

export default BottomMenuSheetContent;
