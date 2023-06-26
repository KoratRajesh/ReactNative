import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';

import {
  BottomMenuSheet,
  BottomMenuSheetRef,
  BottomSheet,
  BottomSheetRef,
} from '@components';
import MenuSheetContent from '../MenuSheetContent';
import PromptSheetContent from '../PromptSheetContent';
import AnswerSheetContent from '../AnswerSheetContent';

import type { Props, Ref } from './types';
import { AnalyticsManager, EventEnum } from '@managers';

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

    const answerSheetRef = useRef<BottomSheetRef>(null);
    const menuSheetRef = useRef<BottomMenuSheetRef>(null);
    const promptSheetRef = useRef<BottomSheetRef>(null);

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
      AnalyticsManager.logEvent({
        eventType: EventEnum.EditProfilePrompt,
        eventName: 'Remove Button',
      });
    };

    const closeMenuAndOpenPromptSheet = () => {
      menuSheetRef.current?.dismiss();
      setTimeout(() => {
        promptSheetRef.current?.present();
      }, 250);
      AnalyticsManager.logEvent({
        eventType: EventEnum.EditProfilePrompt,
        eventName: 'Edit Prompt Button',
      });
    };

    const closeMenuAndOpenAnswerSheet = () => {
      menuSheetRef.current?.dismiss();
      setTimeout(() => {
        answerSheetRef.current?.present();
      }, 250);
      AnalyticsManager.logEvent({
        eventType: EventEnum.EditProfilePrompt,
        eventName: 'Update Answer Button',
      });
    };

    const closeAnswerAndOpenPromptSheet = () => {
      answerSheetRef.current?.dismiss();
      setTimeout(() => {
        promptSheetRef.current?.present();
      }, 250);
    };

    const selectPromptAndCloseSheet = (newPrompt: string) => {
      setAnswerPromptData(() => ({
        answer: '',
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
      AnalyticsManager.logEvent({
        eventType: EventEnum.EditProfilePrompt,
        eventName: 'Save Button',
        properties: { prompt, answer: newAnswer },
      });
    };

    return (
      <>
        <BottomMenuSheet ref={menuSheetRef}>
          <MenuSheetContent
            onChangePromptPress={closeMenuAndOpenPromptSheet}
            onRemovePress={closeMenuAndDeleteResponses}
            onUpdateAnswerPress={closeMenuAndOpenAnswerSheet}
          />
        </BottomMenuSheet>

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
