import { forwardRef, useImperativeHandle, useRef } from 'react';

import {
  BottomModal,
  BottomModalRef,
  BottomSheet,
  BottomSheetRef,
} from '@components';

import PromptSheetContent from '../PromptSheetContent';
import AnswerSheetContent from '../AnswerSheetContent';

import { BottomSheetsRef } from '../../types';
import { Props } from './types';

import MenuSheetContent from '../MenuSheetContent';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';

const PROMPT_SHEET_SNAP_POINTS = ['90%'];

const BottomSheets = forwardRef<BottomSheetsRef, Props>(
  ({ prompt, setLocalPrompt, index }, ref) => {
    const answerSheetRef = useRef<BottomSheetRef>(null);
    const menuSheetRef = useRef<BottomModalRef>(null);
    const promptSheetRef = useRef<BottomSheetRef>(null);
    const { mutateAsync, isLoading } = useUserDetailsMutation({
      onSuccess: () => {
        closeAllSheets();
      },
    });
    const { data: bioPromptResponses = [] } = useUserDetailsQuery({
      select: (data) => data.bioPromptResponses,
    });
    const closeAnswerAndOpenPromptSheet = () => {
      answerSheetRef.current?.dismiss();
      promptSheetRef.current?.present();
    };

    const closeAllSheets = () => {
      answerSheetRef.current?.dismiss();
      setTimeout(() => {
        promptSheetRef.current?.dismiss();
      }, 500);
    };

    const closeMenuAndDeleteResponses = () => {
      menuSheetRef.current?.dismiss();
      const newPrompts = [...bioPromptResponses];
      newPrompts.splice(index, 1);
      mutateAsync({ bioPromptResponses: newPrompts });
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

    const saveAnswerAndCloseSheet = (answer: string) => {
      const formattedText = answer.replace(/\s/g, '');
      if (formattedText.length === 0) return;

      const newPrompts = [...bioPromptResponses];
      newPrompts[index] = { prompt: prompt?.prompt ?? '', response: answer };
      mutateAsync({ bioPromptResponses: newPrompts });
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
        <BottomModal ref={menuSheetRef}>
          <MenuSheetContent
            onChangePromptPress={closeMenuAndOpenPromptSheet}
            onRemovePress={closeMenuAndDeleteResponses}
            onUpdateAnswerPress={closeMenuAndOpenAnswerSheet}
          />
        </BottomModal>
      </>
    );
  }
);

export default BottomSheets;
