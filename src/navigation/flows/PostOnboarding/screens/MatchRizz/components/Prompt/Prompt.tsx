import { View } from 'react-native';

import { StyledText } from '@components';
import { Props } from './types';
import styles from './styles';
import Compliment from '../Compliment';

const QUOTES_URL =
  'https://res.cloudinary.com/schmooze/image/upload/v1690888806/Frame_3466942_admjex.png';

const Prompt = ({ answer, name, prompt, onFocused, reactToMatch }: Props) => {
  const onPressSend = (message: string) => {
    reactToMatch({
      complimentedOnAsset: {
        id: 0,
        meta: {
          bio: answer,
          prompt,
        },
      },
      message,
      section: 'PROMPTS',
    });
  };
  return (
    <View style={styles.wrapper}>
      <StyledText variant="h4">{`${name}'s prompt`}</StyledText>
      <View style={styles.promptWrapper}>
        <StyledText style={styles.answer} variant="b2-m">
          {answer}
        </StyledText>
        <StyledText variant="h4">{prompt}</StyledText>
      </View>

      <View style={styles.compliment}>
        <Compliment
          photo={QUOTES_URL}
          section="prompts"
          onFocused={(name) => onFocused(name, 'PROMPTS')}
          onPressSend={onPressSend}
        />
      </View>
    </View>
  );
};

export default Prompt;

// @images/common/quoteBlue.webp
