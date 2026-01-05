import { View } from 'react-native';
import { StyledText } from '@components';
import { colors } from '@foundation';
import styles from './styles';

const SaveChip = ({
  percentage,
  viewBackgroundColor = colors.common.black,
  textColor = colors.common.white,
}: {
  percentage: number;
  viewBackgroundColor?: string;
  textColor?: string;
}) => {
  return (
    <View style={[styles.saveChip, { backgroundColor: viewBackgroundColor }]}>
      <StyledText style={{ color: textColor }} variant="c1-m">
        {`SAVE ${percentage}%`}
      </StyledText>
    </View>
  );
};
export default SaveChip;
