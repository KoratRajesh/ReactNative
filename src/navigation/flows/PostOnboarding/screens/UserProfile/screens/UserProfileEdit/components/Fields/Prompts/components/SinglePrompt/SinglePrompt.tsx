import { Divider, EditIcon, IconButton, Show, StyledText } from '@components';
import { Pressable, View } from 'react-native';
import { colors, dimensions } from '@foundation';

import FastImage from 'react-native-fast-image';
import { Props } from './types';
import styles from './styles';
import { useAIPromptCache } from '@hooks';
import { useMemo } from 'react';

const SinglePrompt = ({ prompt, onPressEdit, onPressAi }: Props) => {
  const { data: aiCache } = useAIPromptCache();
  const showAiNudge = useMemo(() => {
    const isSuperbAnswer = aiCache?.cache.some(
      (item) =>
        item.prompt === prompt.prompt && item.response === prompt.response
    );
    return !isSuperbAnswer;
  }, [aiCache?.cache, prompt.prompt, prompt.response]);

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
          <FastImage
            source={require('@images/ai-bot-screen/ai-bot-icon-square.webp')}
            style={{
              height: 20,
              width: 20,
            }}
          />
          <StyledText style={styles.aiText} variant="b2-m">
            {`Make it better with Schmooze AI`}
          </StyledText>
        </Pressable>
      </Show>
    </View>
  );
};

export default SinglePrompt;
