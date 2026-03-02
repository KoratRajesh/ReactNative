import { StyleSheet, View } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';
import FieldHeader from './FieldHeader';
// import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';
import { useUserDetailsQuery } from '@hooks';
// import Toast from 'react-native-toast-message';
import {
  centimetersToFeetAndInches,
  feetAndInchesToCentimeters,
} from '../../UserProfileEdit/utils';
import { useState } from 'react';
import { Slider, StyledText } from '@components';

// type Props = {
// onTapClose: () => void;
// };

const HeightField = () => {
  const { data: height = '' } = useUserDetailsQuery({
    select: (data) => data.height,
  });
  // const hasData = height ? height.length > 0 : false;
  const [localHeight, setLocalHeight] = useState(
    feetAndInchesToCentimeters(height ?? `5' 0"`) ?? 152.5
  );
  const renderHeight = centimetersToFeetAndInches(localHeight);

  // const onSaveHeight = (label: number) => {
  //   // saveButtonAnalyticsFn(field, label.toString(), flowName ?? '');
  //   const heightStr = centimetersToFeetAndInches(label);
  //   mutateAsync({ height: heightStr });
  //   if (!label) {
  //     //   menuSheetRef.current?.dismiss();
  //   }
  // };

  // const { mutateAsync, isLoading } = useUserDetailsMutation({
  //   onSuccess: () => {
  //     //   bottomSheetRef.current?.dismiss();
  //     //   if (hasData) onSave();
  //   },
  //   onError: () => {
  //     Toast.show({
  //       text1: 'Failed to save religious beliefs. Please try again later.',
  //       type: 'warningToast',
  //     });
  //   },
  // });

  // const onSaveHomeTown = (label: string) => {
  //   // saveButtonAnalyticsFn(field, label, flowName ?? '');
  //   mutateAsync({ hometown: label });
  //   if (label == '') {
  //     //   menuSheetRef.current?.dismiss();
  //   }
  // };

  // const dismissKeyboard = () => Keyboard.dismiss();

  return (
    <View style={styles.wrap}>
      <FieldHeader field="height" />
      <View style={styles.innerWrapper}>
        <View style={styles.height}>
          <StyledText style={styles.heightValue} variant="h2">
            {renderHeight}
          </StyledText>
        </View>
        <View style={styles.sliderWrapper}>
          <Slider
            liveUpdate
            initialValue={localHeight}
            max={213.5} // 7ft
            min={91.75} // 3ft
            variant="experimental"
            onChange={setLocalHeight}
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  height: {
    alignSelf: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: borderRadii.full,
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[1],
  },
  heightValue: {
    color: colors.primary.yaleBlue,
  },
  innerWrapper: { gap: dimensions[8] },
  sliderWrapper: {
    gap: dimensions[12],
  },
  wrap: { flex: 1, gap: dimensions[6], padding: dimensions[5] },
});

export default HeightField;
