import { View } from 'react-native';

import { StyledText } from '@components';
import { Props } from './types';
import styles from './styles';
import Compliment from '../Compliment';

const QUOTES_URL =
  'https://res.cloudinary.com/schmooze/image/upload/v1690888806/Frame_3466942_admjex.png';

const Prompt = ({ answer, name, prompt }: Props) => {
  return (
    <View style={styles.wrapper}>
      <StyledText variant="h4">{`${name}'s prompt`}</StyledText>
      <View style={styles.promptWrapper}>
        <StyledText
          style={styles.answer}
          variant="b2-m"
        >{`${answer}`}</StyledText>
        <StyledText variant="h4">{`${prompt}`}</StyledText>
      </View>

      <View style={styles.compliment}>
        <Compliment photo={QUOTES_URL} />
      </View>
    </View>
  );
};

export default Prompt;

// @images/common/quoteBlue.webp
