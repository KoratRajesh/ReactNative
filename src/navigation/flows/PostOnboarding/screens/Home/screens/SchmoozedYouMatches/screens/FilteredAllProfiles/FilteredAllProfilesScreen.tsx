import {
  BackWithShaftIcon,
  OutlinedText,
  ScreenFrame,
  StyledText,
  TopNavIconButton,
} from '@components';
import { ScrollView, View } from 'react-native';
import { colors, dimensions } from '@foundation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import styles from './styles';
import { Props } from './types';

const FilteredAllProfilesScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingTop: Math.max(top, dimensions[14]),
  };

  // const onPressProfile = () => {
  //   console.log('====> onPressProfile');
  //   if (navigation.canGoBack()) {
  //     navigation.goBack();
  //   }
  // };

  const onPressBack = () => {
    console.log('====> onPressProfile');
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyle]}>
        <TopNavIconButton
          icon={
            <BackWithShaftIcon
              color={colors.typography.vampireBlack}
              strokeWidth={2}
            />
          }
          onPress={onPressBack}
        />
        <OutlinedText>Filter your likes</OutlinedText>
      </View>
      <ScrollView
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
        style={styles.scrollView}
      >
        <StyledText>Hello</StyledText>
      </ScrollView>
    </ScreenFrame>
  );
};

export default FilteredAllProfilesScreen;
