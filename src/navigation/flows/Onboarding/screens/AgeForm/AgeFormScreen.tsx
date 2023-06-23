import { useEffect, useRef, useState } from 'react';
import { Alert, KeyboardAvoidingView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, dimensions } from '@foundation';
import {
  ArrowIcon,
  Experimental_IconButton as ExperimentalIconButton,
  ScreenFrame,
  StyledText,
} from '@components';
import { AgeInput, Calendar } from './components';
import { ProfileProgressBar } from '../../components';

import { styles } from './styles';

import type { AgeData } from './components';
import type { AgeRefProps, ProfessionRoute, Props } from './types';
import { useProfileProgress } from '../../hooks';
import { getAge } from '@utils';
import { formatNumber } from './utils';

const DISABLED_BACKGROUND_COLOR = '#7FC3F2';
const DISABLED_ICON_COLOR = '#5993BA';

const AgeFormScreen = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const contentWrapperStyle = { paddingTop: Math.max(top, dimensions[13]) };
  const ageRef = useRef<AgeRefProps>(null);
  const [showOnCalendar, setShowOnCalendar] = useState(true);
  const [ageData, setAgeData] = useState<AgeData>({
    day: '',
    month: '',
    year: '',
  });
  const handleInvalid = () => {
    ageRef.current?.setIsValid(true);
    setShowOnCalendar(true);
  };

  const { day, month, year } = ageData;
  const hasMaxLengthReached =
    formatNumber(day).length === 2 &&
    parseInt(month) <= 12 &&
    year.length === 4;

  useEffect(() => {
    const { day, month, year } = ageData;
    const currentAgeRef = ageRef.current;

    if (day.length === 2 && month.length === 2 && year.length === 4) {
      const valid = currentAgeRef?.getIsValid();
      if (!valid) {
        setShowOnCalendar(false);
        currentAgeRef?.setIsValid(false);
      }
    }
  }, [ageData]);

  const increaseProgress = useProfileProgress(
    (state) => state.increaseProgress
  );
  const onSubmit = () => {
    if (ageRef.current) {
      const dob = ageRef.current?.getDob();
      const routeObj: ProfessionRoute = {
        ...route.params,
        dob: dob.toISOString(),
      };
      const age = getAge(dob);

      Alert.alert(
        `Your age is ${age}`,
        'Make sure this is your correct age as you can’t change this later',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Confirm',
            onPress: () => {
              increaseProgress();
              navigation.navigate('Profession', routeObj);
            },
          },
        ]
      );
    }
  };

  const isDisabled = !hasMaxLengthReached || !showOnCalendar;

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
      <ScreenFrame shouldCloseKeyboard={false}>
        <View style={[styles.contentWrapper, contentWrapperStyle]}>
          <ProfileProgressBar />
          <View style={styles.metaText}>
            <StyledText variant="h3">🎂 When is your birthday</StyledText>
            <StyledText variant="b2">We use it to show your age</StyledText>
          </View>
          <Calendar ageData={ageData} showOnCalendar={showOnCalendar} />
          <AgeInput
            ref={ageRef}
            ageData={ageData}
            handleInvalidInput={handleInvalid}
            setAgeData={setAgeData}
          />
          <View style={styles.buttonContainer}>
            <ExperimentalIconButton
              disabledBackground={DISABLED_BACKGROUND_COLOR}
              isDisabled={isDisabled}
              icon={
                <ArrowIcon
                  color={isDisabled ? DISABLED_ICON_COLOR : colors.white}
                />
              }
              onPress={onSubmit}
            />
          </View>
        </View>
      </ScreenFrame>
    </KeyboardAvoidingView>
  );
};

export default AgeFormScreen;
