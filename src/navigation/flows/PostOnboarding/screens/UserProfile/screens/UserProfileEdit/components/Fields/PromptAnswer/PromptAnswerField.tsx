import { forwardRef, useImperativeHandle, useRef } from 'react';
import { Pressable, View } from 'react-native';
import { Image } from 'expo-image';
import { ArrowIcon, Show, StyledText } from '@components';
import BottomSheets, { BottomSheetsRef } from './BottomSheets';

import { useToast } from '@providers';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { FieldRef } from '../types';
import { AnalyticsManager, EventEnum } from '@managers';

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
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfile,
      eventName: 'Edit Prompt Button',
    });
  };

  useImperativeHandle(ref, () => ({
    onAddField: () => {
      bottomSheetsRef.current?.openPrompts();
    },
  }));

  return (
    <>
      <Show when={hasData}>
        <View style={styles.wrapper}>
          <View style={styles.cardWrapper}>
            <Pressable style={styles.header} onPress={openMenu}>
              <Image
                source={require('@assets/images/user-profile-edit-screen/prompt.webp')}
                style={{ width: 24, height: 19.2, marginRight: 8 }}
              />
              <StyledText style={styles.headerText} variant="b1-m">
                Prompt
              </StyledText>
              <StyledText
                style={{ color: colors.blueTypo, marginRight: dimensions[1] }}
                variant="b1-m"
              >
                Edit
              </StyledText>
              <ArrowIcon color={colors.blueTypo} size={12} />
              {/* <View style={styles.buttonWrapper}>
                <IconButton
                  colorScheme="yellow"
                  icon={<EditIcon size={dimensions[3]} />}
                  size="sm"
                  onPress={openMenu}
                />
              </View> */}
            </Pressable>
            <StyledText style={styles.prompt} variant="b2-m">
              {prompt}
            </StyledText>
            <StyledText style={styles.answer} variant="b1-m">
              {answer}
            </StyledText>
          </View>
        </View>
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
