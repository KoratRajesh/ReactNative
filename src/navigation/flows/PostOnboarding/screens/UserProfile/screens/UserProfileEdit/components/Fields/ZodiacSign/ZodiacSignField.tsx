import {
  BottomSheet,
  BottomSheetRef,
  Divider,
  StyledText,
  Switch,
} from '@components';
import {
  deleteButtonAnalyticsFn,
  editTileAnalyticsFn,
  saveButtonAnalyticsFn,
} from '../utils';
import { forwardRef, useImperativeHandle, useRef } from 'react';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';

import { BasicDetailsTile } from '../../BasicDetailsTile';
import { FieldRef } from '../types';
import { FlowName } from '@api/v1/auth/types';
import Toast from 'react-native-toast-message';
import { View } from 'react-native';
import styles from './styles';
import FastImage from '@d11/react-native-fast-image';
import { colors, getZodiacIcon } from '@foundation';

const field = 'Zodiac sign';
type Props = {
  onSave: () => void;
};

type SunSign =
  | 'Aries'
  | 'Taurus'
  | 'Gemini'
  | 'Cancer'
  | 'Leo'
  | 'Virgo'
  | 'Libra'
  | 'Scorpio'
  | 'Sagittarius'
  | 'Capricorn'
  | 'Aquarius'
  | 'Pisces';

const getSunSignFromDob = (dob: Date | string | null): SunSign | null => {
  if (!dob) {
    return null;
  }
  const dateObj = typeof dob === 'string' ? new Date(dob) : dob;
  const month = dateObj.getMonth() + 1; // getMonth() returns 0-11
  const day = dateObj.getDate();

  if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) {
    return 'Aries';
  } else if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) {
    return 'Taurus';
  } else if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) {
    return 'Gemini';
  } else if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) {
    return 'Cancer';
  } else if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) {
    return 'Leo';
  } else if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) {
    return 'Virgo';
  } else if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) {
    return 'Libra';
  } else if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) {
    return 'Scorpio';
  } else if ((month === 11 && day >= 22) || (month === 12 && day <= 21)) {
    return 'Sagittarius';
  } else if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) {
    return 'Capricorn';
  } else if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) {
    return 'Aquarius';
  } else if ((month === 2 && day >= 19) || (month === 3 && day <= 20)) {
    return 'Pisces';
  } else {
    return null;
  }
};

//============================================================//
const ZodiacSignField = ({ onSave }, ref) => {
  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const { data: zodiacSign = '' } = useUserDetailsQuery({
    select: (data) => data.sunsign,
  });

  const { data: dob } = useUserDetailsQuery({
    select: (data) => data.dob,
  });

  const { data: flowName } = useUserDetailsQuery({
    select: (data) => data.flowName ?? FlowName.DEFAULT.toString(),
  });

  console.log('======>>>> zodiacSign: ', zodiacSign);
  const hasData = zodiacSign ? zodiacSign.length > 0 : false;
  const localZodiacValue = dob ? getSunSignFromDob(dob) : null;
  const displayZodiacSign = hasData ? zodiacSign : localZodiacValue ?? '';

  const { mutateAsync } = useUserDetailsMutation({
    onSuccess: () => {
      bottomSheetRef.current?.dismiss();
      if (hasData) onSave();
    },
    onError: () => {
      Toast.show({
        text1: 'Failed to update Zodiac sign. Please try again later.',
        type: 'warningToast',
      });
    },
  });

  const openBottomSheet = () => {
    editTileAnalyticsFn('Zodiac sign', hasData, flowName ?? '');
    bottomSheetRef.current?.present();
  };

  useImperativeHandle(ref, () => ({ onAddField: openBottomSheet }));

  const togglePreference = (value: boolean) => {
    if (value) {
      deleteButtonAnalyticsFn('Zodiac sign', flowName ?? '');
    } else {
      saveButtonAnalyticsFn('Zodiac sign', displayZodiacSign, flowName ?? '');
    }
    mutateAsync({ sunsign: value ? null : displayZodiacSign });
    bottomSheetRef.current?.dismiss();
  };

  const iconUrl = displayZodiacSign
    ? getZodiacIcon(displayZodiacSign, 'blue')
    : 'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/zodiac-signs/libra-b.webp';

  return (
    <>
      <BasicDetailsTile
        field={field}
        value={displayZodiacSign}
        onPress={openBottomSheet}
      />
      <BottomSheet ref={bottomSheetRef}>
        <View style={styles.wrapper}>
          <View style={styles.headerWrapper}>
            <StyledText variant="h4">Zodiac sign</StyledText>
            <View style={styles.headerIconWrapper}>
              <FastImage
                resizeMode="contain"
                source={{ uri: iconUrl }}
                style={styles.subsignIcon}
              />
              <StyledText style={styles.sunsignTitle}>
                {displayZodiacSign ?? ''}
              </StyledText>
            </View>
          </View>
          <Divider color={colors.divider.dividerWhiteDiv} />
          <View style={styles.dontShowWrapper}>
            <StyledText
              style={styles.dontShowText}
            >{`Don’t show my Zodiac sign on my profile`}</StyledText>
            <Switch
              isSelected={!hasData}
              variant="experimental"
              onChange={togglePreference}
            />
          </View>
        </View>
      </BottomSheet>
    </>
  );
};

export default forwardRef<FieldRef, Props>(ZodiacSignField);
