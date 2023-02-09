import { forwardRef, useImperativeHandle, useRef } from 'react';
import { View } from 'react-native';

import {
  Divider,
  EditIcon,
  IconButton,
  Show,
  Stack,
  StyledText,
} from '@components';
import BottomSheets, { BottomSheetsRef } from './BottomSheets';

import { useToast } from '@providers';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';

import styles from './styles';
import { dimensions } from '@foundation';

import { FieldRef } from '../types';

const PromptAnswerField = forwardRef<FieldRef>((_, ref) => {
  const { data: answer = '' } = useUserDetailsQuery({
    select: (userData) => userData.bio ?? '',
    notifyOnChangeProps: ['data'],
  });
  const { data: prompt = '' } = useUserDetailsQuery({
    select: (userData) => userData.prompt ?? '',
    notifyOnChangeProps: ['data'],
  });

  const hasData = prompt.length > 0 && answer.length > 0;

  const showToast = useToast();
  const { mutate } = useUserDetailsMutation({
    onError: () => {
      showToast({
        label: 'Failed to save prompt and answer. Please try again later.',
        type: 'warning',
      });
    },
  });
  const updateData = (data: { answer?: string; prompt?: string }) => {
    /**
     * `undefined` is used here instead of `null` because `undefined` signifies the
     * absemce of the thing someone/something is referring to (in this context, the key
     * `bio` and `prompts` are perceived to be not present in the `mutationData` object).
     */
    const mutationData: Record<'bio' | 'prompt', string | undefined> = {
      bio: undefined,
      prompt: undefined,
    };

    if (typeof data.answer === 'string') {
      mutationData.bio = data.answer;
    }

    if (typeof data.prompt === 'string') {
      mutationData.prompt = data.prompt;
    }

    mutate(mutationData);
  };

  const bottomSheetsRef = useRef<BottomSheetsRef>(null);
  const openMenu = () => {
    bottomSheetsRef.current?.openMenu();
  };

  useImperativeHandle(ref, () => ({
    onAddField: () => {
      bottomSheetsRef.current?.openPrompts();
    },
  }));

  return (
    <>
      <Show when={hasData}>
        <Stack gap={dimensions[7]} style={styles.wrapper}>
          <Divider />

          <Stack gap={dimensions[1]} style={styles.cardWrapper}>
            <View style={styles.header}>
              <StyledText style={styles.headerText} variant="b2-m">
                {prompt}
              </StyledText>

              <View style={styles.buttonWrapper}>
                <IconButton
                  colorScheme="yellow"
                  icon={<EditIcon size={dimensions[3]} />}
                  size="sm"
                  onPress={openMenu}
                />
              </View>
            </View>

            <StyledText style={styles.answer} variant="h4">
              {answer}
            </StyledText>
          </Stack>
        </Stack>
      </Show>

      <BottomSheets
        ref={bottomSheetsRef}
        defaultAnswer={answer}
        defaultPrompt={prompt}
        onUpdate={updateData}
      />
    </>
  );
});

export default PromptAnswerField;
