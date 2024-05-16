import { useCallback, useMemo, useRef, useState } from 'react';
import { Dimensions, Platform, Pressable, View } from 'react-native';
import { FlatList } from 'react-native-gesture-handler';

import styles from './styles';
import EditProfileTip from '../EditProfileTip';
import PremiumNudge from '../PremiumNudge';
import Pagination from './Pagination';
import { colors } from '@foundation';
import { useUserDetailsQuery, useFetchAvailableItems } from '@hooks';
import { Show } from '@components';
import ConsumablesNudge from '../ConsumablesNudge';
import { Props } from './types';

const screenWidth = Dimensions.get('screen').width;
const itemWidth = screenWidth - 72 - 24;
const carouselData = ['premium', 'editProfile'];
const TipsCarousel = ({ navigateToPremiumScreen, openProfileEdit }: Props) => {
  const [index, setIndex] = useState(0);
  const { data: profileCompletionPercentage = 0 } = useUserDetailsQuery({
    select: (data) => data.profileCompletionPercentage,
  });
  const { data: hasPremium } = useFetchAvailableItems({
    select: (data) => data.hasPremium,
  });
  const isProfileComplete = profileCompletionPercentage == 100;

  const carouselRef = useRef<FlatList>(null);
  const componentMap = useMemo(() => {
    return {
      premium: {
        component: hasPremium ? <ConsumablesNudge /> : <PremiumNudge />,
        onPress: !hasPremium ? navigateToPremiumScreen : null,
      },
      editProfile: {
        component: <EditProfileTip />,
        onPress: openProfileEdit,
      },
    };
  }, [hasPremium, navigateToPremiumScreen, openProfileEdit]);

  const onScroll = useCallback(
    (event) => {
      const totalWidth = event.nativeEvent.layoutMeasurement.width;
      const xPosition = event.nativeEvent.contentOffset.x;
      const newIndex = Math.round(xPosition / totalWidth);
      if (newIndex !== index) {
        setIndex(newIndex);
      }
    },
    [index]
  );
  const renderItem = ({ item }) => {
    return (
      <Pressable
        style={{ width: itemWidth + 12 }}
        onPress={componentMap[item].onPress}
      >
        {componentMap[item].component}
      </Pressable>
    );
  };

  return (
    <View style={{ gap: 12 }}>
      <FlatList
        ref={carouselRef}
        disableIntervalMomentum
        horizontal
        pagingEnabled
        bounces={false}
        data={carouselData}
        decelerationRate={Platform.OS === 'ios' ? 0 : 'normal'}
        keyboardShouldPersistTaps="handled"
        renderItem={renderItem}
        scrollEnabled={!isProfileComplete}
        showsHorizontalScrollIndicator={false}
        snapToInterval={itemWidth}
        onScroll={onScroll}
      />

      <Show when={!isProfileComplete}>
        <View style={styles.paginationWrapper}>
          {carouselData.map((item, i) => (
            <Pagination
              key={item}
              backgroundColor={colors._newColors.primary.yaleBlue}
              currentIndex={index}
              index={i}
            />
          ))}
        </View>
      </Show>
    </View>
  );
};

export default TipsCarousel;
