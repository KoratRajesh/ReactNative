import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import {
  BottomModal,
  BottomModalRef,
  BottomSheet,
  BottomSheetRef,
  CrossIcon,
  Show,
  StyledText,
  Tooltip,
} from '@components';
import { borderRadii, colors, dimensions } from '@foundation';
import {
  useFetchInitData,
  useInitDataMutation,
  useUserDetailsMutation,
  useUserDetailsQuery,
} from '@hooks';
import { PickPrompt, SinglePrompt } from './components';
import { Prompt } from '@types';
import { FieldRef } from '../types';
import AddPromptSheetContent from './components/AddPromptSheetContent';
import MenuSheetContent from './components/MenuSheetContent/MenuSheetContent';
import { useNavigation } from '@react-navigation/native';
import { EditProfileNavigationProp } from '../../../types';
import { BioPromtType } from './components/AddPromptSheetContent/types';
import { useToast } from '@providers';
import { AnalyticsManager, EventEnum } from '@managers';

const MAX_PROMPTS = 2;

const PromptsField = (props, ref) => {
  const addPromptSheetRef = useRef<BottomSheetRef>(null);
  const menuSheetRef = useRef<BottomModalRef>(null);
  const navigation = useNavigation<EditProfileNavigationProp>();
  const [localPrompt, setLocalPrompt] = useState<Prompt>();
  const [index, setIndex] = useState(0);
  const showToast = useToast();

  const { data: userConfig } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });
  const { mutate } = useInitDataMutation();
  const [showTooltip, setShowTooltip] = useState(
    (userConfig?.showPromptsTooltip ?? 0) < 2
  );

  const { mutateAsync } = useUserDetailsMutation({
    onSuccess: () => {},
    onError: () => {
      showToast({
        label: 'Failed to save prompt and answer. Please try again later.',
        type: 'warning',
      });
    },
  });

  const onPressPickPrompt = () => {
    setLocalPrompt({ prompt: '', response: '' });
    setIndex(totalPrompts);
    addPromptSheetRef.current?.present();
  };

  const { data: prompts = [] } = useUserDetailsQuery({
    select: (data) => data.bioPromptResponses,
  });

  const isBioAdded = useMemo(() => {
    const promptsMap = prompts?.map((prompt) => prompt.prompt) ?? [];
    return promptsMap.includes('Bio');
  }, [prompts]);

  const totalPrompts = prompts.length;
  const header = 'Pick a prompt to answer from the list';
  const onPressEdit = (item: Prompt, index: number) => {
    setIndex(index);
    setLocalPrompt(item);
    menuSheetRef.current?.present();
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

  const selectPromtTypeCloseSheet = (type: BioPromtType) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.PromptBottomSheet,
      eventName: 'Option selected',
      properties: {
        option: type,
      },
    });
    addPromptSheetRef.current?.dismiss();
    setTimeout(() => {
      navigation.navigate('AddPrompts', {
        type: type,
        promt: type === BioPromtType.AddBio ? 'Bio' : '',
        index: index,
        response: '',
        isExternal: false,
        onPromtSave: onPromtSave,
      });
    }, 250);
  };

  const closeMenuAndDeleteResponses = () => {
    menuSheetRef.current?.dismiss();
    const newPrompts = [...prompts];
    newPrompts.splice(index, 1);
    mutateAsync({ bioPromptResponses: newPrompts });
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfilePrompt,
      eventName: 'Option Selected',
      properties: {
        option: 'Remove this section',
      },
    });
  };

  const closeTooltip = () => {
    setShowTooltip(false);
    mutate({ showPromptsTooltip: 2 });
  };

  const closeMenuAndOpenPromptTypeSheet = () => {
    menuSheetRef.current?.dismiss();
    setTimeout(() => {
      addPromptSheetRef.current?.present();
    }, 250);
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfilePrompt,
      eventName: 'Option Selected',
      properties: {
        option: 'Change prompt',
      },
    });
  };

  const closeMenuAndOpenAnswerScreen = () => {
    let type = BioPromtType.AddPromtAnswer;
    const prompt = localPrompt?.prompt ?? '';
    if (prompt === 'Bio') {
      type = BioPromtType.AddBio;
    } else if (localPrompt?.is_external) {
      type = BioPromtType.CreatePrompt;
    }
    menuSheetRef.current?.dismiss();
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfilePrompt,
      eventName: 'Option Selected',
      properties: {
        option: 'Edit answer',
      },
    });
    setTimeout(() => {
      navigation.navigate('AddPrompts', {
        type: type,
        promt: prompt,
        index: index,
        response: localPrompt?.response ?? '',
        isExternal: localPrompt?.is_external,
        onPromtSave: onPromtSave,
      });
    }, 500);
  };

  const onPromtSave = (isDataSave: boolean) => {
    if (isDataSave) {
      if ((userConfig?.showPromptsTooltip ?? 0) < 2) {
        closeTooltip();
      }
    } else {
      if (!localPrompt?.prompt) {
        addPromptSheetRef.current?.present();
      }
    }
  };

  useEffect(() => {
    if ((userConfig?.showPromptsTooltip ?? 0) < 2) {
      mutate({ showPromptsTooltip: (userConfig?.showPromptsTooltip ?? 0) + 1 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useImperativeHandle(ref, () => ({ onAddField: onPressPickPrompt }));
  return (
    <>
      <View style={styles.wrapper}>
        <View>
          <Show when={showTooltip}>
            <Tooltip
              headingWrapExtraStyle={styles.toolTipHeadingWrap}
              innerWrapExtraStyle={styles.toolTipInnerWrap}
              label={'New selection of prompts just dropped!'}
              size="sm"
              textVariant="b2-m"
              tipSize={8}
              trailingIcon={
                <Pressable onPress={closeTooltip}>
                  <CrossIcon
                    color={colors.typography.tDisabled}
                    size={dimensions[4]}
                  />
                </Pressable>
              }
            />
          </Show>
          <View style={{ gap: dimensions[2] }}>
            <StyledText variant="h3">Written prompts</StyledText>
            <StyledText
              style={{ color: colors.typography.onyx }}
              variant="b2-m"
            >
              {
                "Drop truth bombs, get faster matches. Write something they'd swipe right for ;)"
              }
            </StyledText>
          </View>
        </View>
        {renderPrompts}
        <Show when={totalPrompts < MAX_PROMPTS}>
          <Pressable onPress={onPressPickPrompt}>
            <PickPrompt header={header} />
          </Pressable>
        </Show>
      </View>
      <BottomSheet ref={addPromptSheetRef}>
        <AddPromptSheetContent
          showAddBio={isBioAdded}
          onSelect={selectPromtTypeCloseSheet}
        />
      </BottomSheet>
      <BottomModal ref={menuSheetRef}>
        <MenuSheetContent
          onChangePromptPress={closeMenuAndOpenPromptTypeSheet}
          onRemovePress={closeMenuAndDeleteResponses}
          onUpdateAnswerPress={closeMenuAndOpenAnswerScreen}
        />
      </BottomModal>
    </>
  );
};

export default forwardRef<FieldRef>(PromptsField);

const styles = StyleSheet.create({
  toolTipHeadingWrap: {
    justifyContent: 'space-between',
  },
  toolTipInnerWrap: {
    alignItems: 'stretch',
    borderRadius: borderRadii['full'],
  },
  wrapper: {
    gap: dimensions[5],
  },
});
