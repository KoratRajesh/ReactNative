import { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';

import { Show, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { useUserDetailsQuery } from '@hooks';

import { BottomSheets, PickPrompt, SinglePrompt } from './components';
import { BottomSheetsRef } from './types';
import { Prompt } from '@types';
import { FieldRef } from '../types';

const MAX_PROMPTS = 2;

const PromptsField = (props, ref) => {
  const bottomSheetsRef = useRef<BottomSheetsRef>(null);
  const [localPrompt, setLocalPrompt] = useState<Prompt>();
  const [index, setIndex] = useState(0);

  const onPressPickPrompt = () => {
    setLocalPrompt({ prompt: '', response: '' });
    setIndex(totalPrompts);
    bottomSheetsRef.current?.openPrompts();
  };

  const { data: prompts = [] } = useUserDetailsQuery({
    select: (data) => data.bioPromptResponses,
  });
  const totalPrompts = prompts.length;
  const header =
    totalPrompts > 0
      ? 'Add another prompt'
      : 'Pick a prompt & write your answer';
  const onPressEdit = (item: Prompt, index: number) => {
    setIndex(index);
    setLocalPrompt(item);
    bottomSheetsRef.current?.openMenu();
  };
  const renderPrompts = prompts.map((prompt, index) => {
    return (
      <SinglePrompt
        key={prompt.prompt}
        prompt={prompt}
        onPressEdit={() => onPressEdit(prompt, index)}
      />
    );
  });

  useImperativeHandle(ref, () => ({ onAddField: onPressPickPrompt }));
  return (
    <>
      <View style={styles.wrapper}>
        <View style={{ gap: dimensions[2] }}>
          <StyledText variant="h3">Written prompts</StyledText>
          <StyledText
            style={{ color: colors._newColors.typography.onyx }}
            variant="b2-m"
          >
            Stand out with a bio or some witty responses
          </StyledText>
        </View>
        {renderPrompts}
        <Show when={totalPrompts < MAX_PROMPTS}>
          <Pressable onPress={onPressPickPrompt}>
            <PickPrompt header={header} />
          </Pressable>
        </Show>
      </View>
      <BottomSheets
        ref={bottomSheetsRef}
        index={index}
        prompt={localPrompt}
        setLocalPrompt={setLocalPrompt}
      />
    </>
  );
};

export default forwardRef<FieldRef>(PromptsField);

const styles = StyleSheet.create({
  wrapper: {
    gap: dimensions[5],
  },
});
