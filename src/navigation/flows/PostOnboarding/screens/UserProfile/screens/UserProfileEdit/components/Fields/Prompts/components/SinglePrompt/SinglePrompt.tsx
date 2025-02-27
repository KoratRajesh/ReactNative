import { Pressable, View } from 'react-native';

import styles from './styles';
import { Props } from './types';
import {
  Divider,
  EditIcon,
  IconButton,
  Show,
  SparkleIcon,
  StyledText,
} from '@components';
import { colors, dimensions } from '@foundation';
import { useMemo } from 'react';
import { useAIPromptCache } from '@hooks';

const SinglePrompt = ({ prompt, onPressEdit, onPressAi }: Props) => {
  const { data: aiCache } = useAIPromptCache();
  const showAiNudge = useMemo(() => {
    const isSuperbAnswer = aiCache?.cache.some(
      (item) =>
        item.prompt === prompt.prompt && item.aiFeedback === 'Superb answer!'
    );
    return !isSuperbAnswer;
  }, [prompt.prompt, aiCache?.cache]);

  return (
    <View style={styles.wrapper}>
      <View style={styles.topWrapper}>
        <StyledText style={styles.prompt} variant="b2-b">
          {prompt.prompt}
        </StyledText>
        <IconButton
          icon={<EditIcon size={dimensions[3]} />}
          size="md"
          onPress={onPressEdit}
        />
      </View>
      <Divider color={colors.divider.dividerWhiteDiv} />
      <View
        style={[
          styles.bottomWrapper,
          !showAiNudge || prompt.is_external ? styles.bottomRadius : null,
        ]}
      >
        <StyledText
          style={[styles.prompt, { color: colors.typography.onyx }]}
          variant="b2-m"
        >
          {prompt.response}
        </StyledText>
      </View>
      <Show when={!prompt.is_external && showAiNudge}>
        <Pressable
          style={[styles.bottomRadius, styles.aiWrapper]}
          onPress={onPressAi}
        >
          <SparkleIcon
            color={colors.background.tidalGreen}
            size={dimensions[3]}
          />
          <StyledText style={styles.aiText} variant="b2-m">
            {`See what's missing`}
          </StyledText>
        </Pressable>
      </Show>
    </View>
  );
};

export default SinglePrompt;
