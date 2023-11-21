import { useRef, useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { dimensions } from '@foundation';

import { BaseButton, ScreenFrame, StyledText } from '@components';
import { ProfileProgressBar } from '../../components';

import type { FieldRef, FormFieldRef, Props } from './types';
import { styles } from './styles';
import { useProfileProgress } from '../../hooks';
import { NameField } from './components';
import { useUserDetailsMutation } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';

const NameGenderFormScreen = ({ navigation }: Props) => {
  const { top, bottom } = useSafeAreaInsets();
  const contentWrapperStyle = { paddingTop: Math.max(top, dimensions[13]) };
  const buttonWrapperStyle = { paddingBottom: Math.max(bottom, dimensions[6]) };

  const { isLoading, mutateAsync } = useUserDetailsMutation();

  const nameFieldRef = useRef<FormFieldRef<'NAME'>>(null);

  const increaseProgress = useProfileProgress(
    (state) => state.increaseProgress
  );

  const [disabled, setDisabled] = useState(true);

  // TODO: See if this function can be generalized and moved to utils. (in case if it is declared and used multiple times)
  const validateAndRetrieveValue = async (fieldRef: FieldRef) => {
    const field = fieldRef.current;
    const isValid = field?.getIsValid();

    if (!isValid) {
      field?.setIsValid(false);
      return null;
    }
    const fieldValue = await field?.getValue();
    return fieldValue;
  };

  const onProceed = async () => {
    const name = await validateAndRetrieveValue(nameFieldRef);

    if (!name) {
      return;
    }
    increaseProgress(1);
    await mutateAsync({
      firstName: name,

      isNameHidden: nameFieldRef.current?.isCheckboxSelected,
    });

    //TODO add conditional onboarding based on invite flow
    navigation.navigate('GenderForm');
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingBasicDetails,
      eventName: 'Name & Gender Continue Button',
      properties: {
        name,
      },
    });
  };

  return (
    <ScreenFrame screenName="Onboarding">
      <View style={[styles.contentWrapper, contentWrapperStyle]}>
        <ProfileProgressBar />
        <View style={styles.metaText}>
          <StyledText variant="h3">👋🏽 Say who you are</StyledText>
          <StyledText variant="b2">
            Introduce yourself to other schmoozers
          </StyledText>
        </View>
        <View style={styles.form}>
          <View style={styles.name}>
            <NameField
              ref={nameFieldRef}
              onChange={(val) => {
                if (!!val && val.trim().length > 0) {
                  setDisabled(false);
                } else {
                  setDisabled(true);
                }
              }}
            />
          </View>
          {/* <View style={styles.gender}>
            <GenderField ref={genderFieldRef} />
          </View> */}
        </View>

        <View style={[styles.buttonWrapper, buttonWrapperStyle]}>
          <BaseButton
            isDisabled={isLoading || disabled}
            isLoading={isLoading}
            label="Continue"
            onPress={onProceed}
          />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default NameGenderFormScreen;
