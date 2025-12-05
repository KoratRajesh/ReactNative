import { View } from 'react-native';
import { StyledText } from '@components';
import { colors } from '@foundation';
import styles from './styles';

const SaveChip = ({ percentage }: { percentage: number }) => {
  return (
    <View style={styles.saveChip}>
      <StyledText style={{ color: colors.common.white }} variant="c1-m">
        {`SAVE ${percentage}%`}
      </StyledText>
    </View>
  );
};
export default SaveChip;
