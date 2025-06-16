import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, dimensions } from '@foundation';

import { ArrowIcon, IconButton, ScreenFrame, StyledText } from '@components';
import { ProfileProgressBar } from '../../components';

import type { FieldRef, FormFieldRef, Props } from './types';
import { styles } from './styles';
import { useProfileProgress } from '../../hooks';
import { NameField } from './components';
import { useOnboardingStepsCompletion, useUserDetailsMutation } from '@hooks';

import Toast from 'react-native-toast-message';
import { useQueryClient } from '@tanstack/react-query';
import { QueryKeyGenerator } from '@utils';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { OldUnderAgeDetails } from '@api/v1/auth/types';
import { AnalyticsManager, EventEnum } from '@managers';

const NameGenderFormScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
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

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1 }}
    >
      <ScreenFrame screenName="Onboarding">
        <View style={[styles.contentWrapper, contentWrapperStyle]}>
          <ProfileProgressBar progress={1} />
          <View style={styles.metaText}>
            <StyledText variant="h3">👋🏽 {`What's your first name?`}</StyledText>
            <StyledText
              style={{ color: colors.typography.onyx }}
              variant="b2-m"
            >
              You won’t be able to change this later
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

          {/* <View style={[styles.buttonWrapper, buttonWrapperStyle]}>
          <BaseButton
            isDisabled={isLoading || disabled}
            isLoading={isLoading}
            label="Continue"
            onPress={onProceed}
          />
        </View> */}
          <View style={styles.buttonContainer}>
            <IconButton
              showShadow
              icon={<ArrowIcon size={dimensions[5]} />}
              isDisabled={(isLoading && !isPaused) || disabled}
              // eslint-disable-next-line react/jsx-no-leaked-render
              isLoading={isLoading && !isPaused}
              size="xl"
              onPress={onProceed}
            />
          </View>
        </View>
      </ScreenFrame>
    </KeyboardAvoidingView>
  );
};

export default NameGenderFormScreen;
