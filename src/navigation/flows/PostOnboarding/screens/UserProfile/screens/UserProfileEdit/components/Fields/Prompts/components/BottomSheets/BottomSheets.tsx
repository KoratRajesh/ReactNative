import { forwardRef, useImperativeHandle, useRef } from 'react';

import {
  BottomMenuSheet,
  BottomMenuSheetRef,
  BottomSheet,
  BottomSheetRef,
} from '@components';

import PromptSheetContent from '../PromptSheetContent';
import AnswerSheetContent from '../AnswerSheetContent';

import { BottomSheetsRef } from '../../types';
import { Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';
import MenuSheetContent from '../MenuSheetContent';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';

const PROMPT_SHEET_SNAP_POINTS = ['90%'];

const BottomSheets = forwardRef<BottomSheetsRef, Props>(
  ({ prompt, setLocalPrompt, index }, ref) => {
    const answerSheetRef = useRef<BottomSheetRef>(null);
    const menuSheetRef = useRef<BottomMenuSheetRef>(null);
    const promptSheetRef = useRef<BottomSheetRef>(null);
    const { mutateAsync, isLoading } = useUserDetailsMutation({
      onSuccess: () => {
        answerSheetRef.current?.dismiss();
        promptSheetRef.current?.dismiss();
      },
    });
    const { data: bioPromptResponses = [] } = useUserDetailsQuery({
      select: (data) => data.bioPromptResponses,
    });
    const closeAnswerAndOpenPromptSheet = () => {
      answerSheetRef.current?.dismiss();
      promptSheetRef.current?.present();
    };

    const closeMenuAndDeleteResponses = () => {
      menuSheetRef.current?.dismiss();
      const newPrompts = [...bioPromptResponses];
      newPrompts.splice(index, 1);
      mutateAsync({ bioPromptResponses: newPrompts });
      AnalyticsManager.logEvent({
        eventType: EventEnum.EditProfilePrompt,
        eventName: 'Remove Button',
        properties: { index },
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
        properties: { index },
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
        properties: { index },
      });
    };

    const saveAnswerAndCloseSheet = (answer: string) => {
      const formattedText = answer.replace(/\s/g, '');
      if (formattedText.length === 0) return;

      const newPrompts = [...bioPromptResponses];
      newPrompts[index] = { prompt: prompt?.prompt ?? '', response: answer };
      mutateAsync({ bioPromptResponses: newPrompts });
      AnalyticsManager.logEvent({
        eventType: EventEnum.EditProfilePrompt,
        eventName: 'Save Button',
        properties: { prompt, answer, index },
      });
    };

    const selectPromptAndCloseSheet = (newPrompt: string) => {
      setLocalPrompt({ prompt: newPrompt, response: '' });
      promptSheetRef.current?.dismiss();
      setTimeout(() => {
        answerSheetRef.current?.present();
      }, 250);
    };

    useImperativeHandle(
      ref,
      () => ({
        openMenu: () => menuSheetRef.current?.present(),
        openPrompts: () => promptSheetRef.current?.present(),
      }),
      []
    );

    return (
      <>
        <BottomSheet ref={promptSheetRef} snapPoints={PROMPT_SHEET_SNAP_POINTS}>
          <PromptSheetContent
            index={index}
            initialValue={prompt?.prompt}
            onSelect={selectPromptAndCloseSheet}
          />
        </BottomSheet>
        <BottomSheet ref={answerSheetRef}>
          <AnswerSheetContent
            initialAnswer={prompt?.response}
            isLoading={isLoading}
            selectedPrompt={prompt?.prompt ?? ''}
            onBackPress={closeAnswerAndOpenPromptSheet}
            onSubmit={saveAnswerAndCloseSheet}
          />
        </BottomSheet>
        <BottomMenuSheet ref={menuSheetRef}>
          <MenuSheetContent
            onChangePromptPress={closeMenuAndOpenPromptSheet}
            onRemovePress={closeMenuAndDeleteResponses}
            onUpdateAnswerPress={closeMenuAndOpenAnswerSheet}
          />
        </BottomMenuSheet>
      </>
    );
  }
);

export default BottomSheets;
