import { Slider, StyledText } from '@components';
import { centimetersToFeetAndInches, feetAndInchesToCentimeters } from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileEdit/utils';

import { View } from 'react-native';
import { useState } from 'react';

const HeightField = () => {
  const [height, setHeight] = useState<number>(180);
  const [localHeight, setLocalHeight] = useState(
    feetAndInchesToCentimeters(height ?? `5' 0"`) ?? 152.5
  );

  const renderHeight = centimetersToFeetAndInches(localHeight);
  return (
    <View>
      <Slider
        liveUpdate
        initialValue={localHeight}
        max={213.5} // 7ft
        min={91.75} // 3ft
        variant="experimental"
        onChange={setLocalHeight}
      />
    </View>
  );
};

export default HeightField;
