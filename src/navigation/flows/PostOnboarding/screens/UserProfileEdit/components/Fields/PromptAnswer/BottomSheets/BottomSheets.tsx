import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { BottomSheetModal } from '@gorhom/bottom-sheet';

import MenuSheetContent from '../MenuSheetContent';
import PromptSheetContent from '../PromptSheetContent';
import AnswerSheetContent from '../AnswerSheetContent';
import MenuSheet from '../../../MenuSheet';
import BottomSheet from '../../../BottomSheet';

import { Props, Ref } from './types';

const PROMPT_SHEET_SNAP_POINTS = ['60%', '90%'];

const BottomSheets = forwardRef<Ref, Props>(
  ({ defaultAnswer, defaultPrompt, onUpdate }, ref) => {
    const [answerPromptData, setAnswerPromptData] = useState({
      prompt: defaultAnswer,
      answer: defaultPrompt,
    });

    useEffect(() => {
      setAnswerPromptData({
        answer: defaultAnswer,
        prompt: defaultPrompt,
      });
    }, [defaultAnswer, defaultPrompt]);

    const { answer, prompt } = answerPromptData;

    const answerSheetRef = useRef<BottomSheetModal>(null);
    const menuSheetRef = useRef<BottomSheetModal>(null);
    const promptSheetRef = useRef<BottomSheetModal>(null);

    useImperativeHandle(
      ref,
      () => ({
        openMenu: () => menuSheetRef.current?.present(),
        openPrompts: () => promptSheetRef.current?.present(),
      }),
      []
    );

    const closeMenuAndDeleteResponses = () => {
      menuSheetRef.current?.dismiss();
      onUpdate({ answer: '', prompt: '' });
    };

    const closeMenuAndOpenPromptSheet = () => {
      menuSheetRef.current?.dismiss();
      setTimeout(() => {
        promptSheetRef.current?.present();
      }, 250);
    };

    const closeMenuAndOpenAnswerSheet = () => {
      menuSheetRef.current?.dismiss();
      setTimeout(() => {
        answerSheetRef.current?.present();
      }, 250);
    };

    const closeAnswerAndOpenPromptSheet = () => {
      answerSheetRef.current?.dismiss();
      setTimeout(() => {
        promptSheetRef.current?.present();
      }, 250);
    };

    const selectPromptAndCloseSheet = (newPrompt: string) => {
      setAnswerPromptData((data) => ({
        ...data,
        prompt: newPrompt,
      }));
      promptSheetRef.current?.dismiss();
      setTimeout(() => {
        answerSheetRef.current?.present();
      }, 250);
    };

    const saveAnswerAndCloseSheet = (newAnswer: string) => {
      onUpdate({
        prompt,
        answer: newAnswer,
      });
      answerSheetRef.current?.close();
    };

    return (
      <>
        <MenuSheet ref={menuSheetRef}>
          <MenuSheetContent
            onChangePromptPress={closeMenuAndOpenPromptSheet}
            onRemovePress={closeMenuAndDeleteResponses}
            onUpdateAnswerPress={closeMenuAndOpenAnswerSheet}
          />
        </MenuSheet>

        <BottomSheet ref={promptSheetRef} snapPoints={PROMPT_SHEET_SNAP_POINTS}>
          <PromptSheetContent
            initialValue={prompt}
            onSelect={selectPromptAndCloseSheet}
          />
        </BottomSheet>

        <BottomSheet ref={answerSheetRef}>
          <AnswerSheetContent
            initialAnswer={answer}
            selectedPrompt={prompt}
            onBackPress={closeAnswerAndOpenPromptSheet}
            onSubmit={saveAnswerAndCloseSheet}
          />
        </BottomSheet>
      </>
    );
  }
);

export default BottomSheets;
