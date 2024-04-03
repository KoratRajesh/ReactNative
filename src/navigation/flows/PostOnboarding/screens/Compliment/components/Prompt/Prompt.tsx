import { View } from 'react-native';
import FastImage from 'react-native-fast-image';

import Compliment from '../Compliment';

import { StyledText } from '@components';

import { Props } from './types';
import styles from './styles';

const Prompt = ({ answer, prompt, reactToMatch }: Props) => {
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
      meta: {
        prompts: {
          bio: answer,
          prompt,
        },
      },
    });
  };
  return (
    <View style={styles.wrapper}>
      <View style={{ justifyContent: 'flex-end', flex: 1 }}>
        <View style={styles.promptWrapper}>
          <FastImage
            resizeMode="contain"
            source={require('@images/common/quoteGreen.webp')}
            style={styles.quoteImage}
          />
          <StyledText style={styles.answer} variant="b2-m">
            {prompt}
          </StyledText>
          <StyledText numberOfLines={5} variant="h4">
            {answer}
          </StyledText>
        </View>
      </View>
      <View style={{ justifyContent: 'flex-end', flex: 1 }}>
        <View style={styles.compliment}>
          <Compliment section="prompts" onPressSend={onPressSend} />
        </View>
      </View>
    </View>
  );
};

export default Prompt;
