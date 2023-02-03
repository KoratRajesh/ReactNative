import { useRef, useState } from 'react';
import { BottomSheetModal } from '@gorhom/bottom-sheet';

import { EditIcon, IconButton, Stack, StyledText } from '@components';
import AnswerSheetContent from './AnswerSheetContent';
import BottomSheet from '../../BottomSheet';
import PromptSheetContent from './PromptSheetContent';

import styles from './styles';
import { dimensions } from '@foundation';

const PROMPT_SHEET_SNAP_POINTS = ['60%', '90%'];

const PromptAnswerField = () => {
  const answerSheetRef = useRef<BottomSheetModal>(null);
  const promptSheetRef = useRef<BottomSheetModal>(null);
  const openPromptSheet = () => {
    promptSheetRef.current?.present();
  };

  const closeAnswerAndOpenPromptSheet = () => {
    answerSheetRef.current?.dismiss();
    setTimeout(() => {
      promptSheetRef.current?.present();
    }, 250);
  };

  // TODO: Integrate with backend.
  const [selectedPrompt, setSelectedPrompt] = useState<string | null>(null);
  const [answer, setAnswer] = useState('');

  const selectPromptAndCloseSheet = (prompt: string) => {
    setSelectedPrompt(prompt);
    promptSheetRef.current?.dismiss();
    setTimeout(() => {
      answerSheetRef.current?.present();
    }, 250);
  };

  const saveAnswerAndCloseSheet = (newAnswer: string) => {
    setAnswer(newAnswer);
    answerSheetRef.current?.close();
  };

  return (
    <>
      <Stack gap={dimensions[1]} style={styles.wrapper}>
        <Stack direction="row" style={styles.header}>
          <StyledText style={styles.headerText} variant="b2-m">
            {selectedPrompt}
          </StyledText>

          <IconButton
            colorScheme="yellow"
            icon={<EditIcon size={dimensions[3]} />}
            size="sm"
            onPress={openPromptSheet}
          />
        </Stack>

        <StyledText style={styles.answer} variant="h4">
          {answer}
        </StyledText>
      </Stack>

      <BottomSheet ref={promptSheetRef} snapPoints={PROMPT_SHEET_SNAP_POINTS}>
        <PromptSheetContent
          initialValue={selectedPrompt}
          onSelect={selectPromptAndCloseSheet}
        />
      </BottomSheet>

      <BottomSheet ref={answerSheetRef}>
        <AnswerSheetContent
          initialValue={answer}
          onBackPress={closeAnswerAndOpenPromptSheet}
          onSubmit={saveAnswerAndCloseSheet}
        />
      </BottomSheet>
    </>
  );
};

export default PromptAnswerField;
