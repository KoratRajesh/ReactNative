import { PrimaryButton, StyledText } from '@components';
import { View } from 'react-native';
import styles from './styles';

interface Props {
  onPressGotIt: () => void;
  nsfwInterests: string[];
}

const InterestNotAllowedSheet = ({ onPressGotIt, nsfwInterests }: Props) => {
  return (
    <View style={styles.wrapper}>
      <StyledText style={styles.title} variant="h4">
        We removed these tags as they’re not appropriate. Add another
      </StyledText>
      <View style={styles.chipsContainer}>
        {nsfwInterests.map((item) => (
          <View key={item} style={styles.chip}>
            <StyledText style={styles.chipText} variant="b2-m">
              {item}
            </StyledText>
          </View>
        ))}
      </View>
      <PrimaryButton label="Ok, got it" size="lg" onPress={onPressGotIt} />
    </View>
  );
};

export default InterestNotAllowedSheet;
