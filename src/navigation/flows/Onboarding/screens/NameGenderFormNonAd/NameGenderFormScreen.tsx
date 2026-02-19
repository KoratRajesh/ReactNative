import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, dimensions } from '@foundation';

import { PrimaryButton, ScreenFrame, StyledText } from '@components';
import { ProfileProgressBar } from '../../components';

import { useOnboardingStepsCompletion, useUserDetailsMutation } from '@hooks';
import { useProfileProgress } from '../../hooks';
import { NameField } from './components';
import { styles } from './styles';
import type { FieldRef, FormFieldRef, Props } from './types';

import { FlowName, OldUnderAgeDetails } from '@api/v1/auth/types';
import { AnalyticsManager, EventEnum } from '@managers';
import { KeyboardAdjustableFrame } from '@navigation/flows/PostOnboarding/screens/ChatMessages/components';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { useQueryClient } from '@tanstack/react-query';
import { QueryKeyGenerator } from '@utils';
import Toast from 'react-native-toast-message';

const NameGenderFormScreen = ({ navigation }: Props) => {
  const { top, bottom } = useSafeAreaInsets();
  const contentWrapperStyle = { paddingTop: Math.max(top, dimensions[13]) };

  const { setSuccessStatus, storeStepStatusLocally } =
    useOnboardingStepsCompletion();
  const { isLoading, mutateAsync, isPaused } = useUserDetailsMutation({
    onSuccess: () => {
      setSuccessStatus('firstName');
    },
  });

  useEffect(() => {
    if (isPaused) {
      Toast.show({
        type: 'customToast',
        autoHide: false,
        props: {
          imageSource: require('@images/common/no-internet.webp'),
        },
        text1: 'Please check your internet connection!',
      });
    } else {
      Toast.hide();
    }
  }, [isPaused]);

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
  const client = useQueryClient();

  const onProceed = async () => {
    const name = await validateAndRetrieveValue(nameFieldRef);
    const underageDetails = primitiveStorage.getString(
      MetaInfoStorageKeys.UnderageDetails
    );
    const parsedDetails: OldUnderAgeDetails = JSON.parse(
      underageDetails ?? '{}'
    );
    const hasUnderageDetails =
      Object.keys(parsedDetails).length > 0
        ? parsedDetails.isOldUnderageAccount
        : false;

    if (!name) {
      return;
    }
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingBasicDetails,
      eventName: 'Name saved',
      properties: {
        whether_showing_only_initials: nameFieldRef.current?.isCheckboxSelected,
      },
    });
    increaseProgress(hasUnderageDetails ? 2 : 1);
    storeStepStatusLocally('firstName', {
      firstName: name,
      isNameHidden: nameFieldRef.current?.isCheckboxSelected,
    });
    mutateAsync({
      isOnboarding: true,
      firstName: name,
      isNameHidden: nameFieldRef.current?.isCheckboxSelected,
      onboardingStatus: hasUnderageDetails ? 'AGE' : 'NAME',
      ...(hasUnderageDetails && {
        dob: new Date(parsedDetails.previousDataTs),
      }),
    }).then(() => {
      client.invalidateQueries(QueryKeyGenerator.SelfUser());
    });
    //TODO add conditional onboarding based on invite flow
    navigation.navigate('GenderForm');
  };

  const isDisabled = (isLoading && !isPaused) || disabled;
  return (
    <KeyboardAdjustableFrame>
      <ScreenFrame screenName="Onboarding">
        <View style={[styles.contentWrapper, contentWrapperStyle]}>
          <ProfileProgressBar
            flowName={FlowName.DEFAULT}
            stepName="NameGenderFormNonAd"
          />
          <View style={styles.metaText}>
            <StyledText variant="h3">👋🏽 {`What's your first name?`}</StyledText>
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
          </View>
          <View
            style={{
              flexDirection: 'row',
              alignSelf: 'center',
              gap: 8,
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              backgroundColor: colors.common.white,
              borderRadius: 12,
              padding: 12,
              paddingBottom: 0,
              flexWrap: 'wrap',
            }}
          >
            <View style={{ flex: 1, paddingBottom: bottom + dimensions[4] }}>
              <PrimaryButton
                isDisabled={isDisabled}
                isLoading={!isPaused && isLoading}
                label="Continue"
                onPress={onProceed}
              />
            </View>
          </View>
          {/* <View style={styles.buttonContainer}>
            <TopNavIconButton
              withBackground
              colorScheme="blue"
              isDisabled={isDisabled}
              isLoading={!isPaused && isLoading}
              size="xl"
              icon={
                <ArrowIcon
                  size={dimensions[5]}
                  color={
                    isDisabled
                      ? colors.divider.dividerBlueDiv
                      : colors.common.white
                  }
                />
              }
              onPress={onProceed}
            />
          </View> */}
        </View>
      </ScreenFrame>
    </KeyboardAdjustableFrame>
  );
};

export default NameGenderFormScreen;
