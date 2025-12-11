import { BackIcon, Divider, OutlinedText, ScreenFrame } from '@components';
import { ScrollView, View } from 'react-native';
import { colors, dimensions } from '@foundation';

import AISearchField from './components/AISearchField';
import AgeRangeField from './components/AgeRangeField';
import DatingGoalField from './components/DatingGoalField';
import DistanceField from './components/DistanceField';
import DrinkingField from './components/DrinkingField';
import HeightField from './components/HeightField';
import LanguageField from './components/LanguageField';
import ReligionField from './components/ReligionField';
import SmokingField from './components/SmokingField';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const AdvancedFiltersScreen = () => {
  const { top, bottom } = useSafeAreaInsets();

  return (
    <ScreenFrame>
      <ScrollView >
        <View
          style={{
            paddingTop: Math.max(top, dimensions[12]),
            paddingBottom: Math.max(bottom, dimensions[12]),
          }}
        >
          <View
            style={{
              flexDirection: 'row',
            }}
          >
            <BackIcon />
            <OutlinedText>Filter your likes</OutlinedText>
          </View>
          <View
            style={{
              backgroundColor: colors.common.white,
              padding: dimensions[5],
            }}
          >
            <AISearchField onPressSearch={() => {}} />
            <Divider />
            <AgeRangeField />
            <Divider />
            <HeightField />
            <Divider />
            <DistanceField />
            <Divider />
            <DatingGoalField />
            <Divider />
            <SmokingField />
            <Divider />
            <DrinkingField />
            <Divider />
            <LanguageField />
            <Divider />
            <ReligionField />
          </View>
        </View>
      </ScrollView>
    </ScreenFrame>
  );
};

export default AdvancedFiltersScreen;
