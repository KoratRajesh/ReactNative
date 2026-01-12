import styles from './styles';
import { Props } from './types';
import { View } from 'react-native';
import { StyledText } from '@components';

const IncludedInfoSheet = ({ title, description, openFrom }: Props) => {
  console.log('===>', openFrom);
  return (
    <View style={styles.wrapper}>
      <View style={styles.headerWrapper}>
        <StyledText style={styles.header} variant="h3">
          {title}
        </StyledText>
        <StyledText style={styles.subtitle} variant="b2-m">
          {description}
        </StyledText>
      </View>
    </View>
  );
};

export default IncludedInfoSheet;
