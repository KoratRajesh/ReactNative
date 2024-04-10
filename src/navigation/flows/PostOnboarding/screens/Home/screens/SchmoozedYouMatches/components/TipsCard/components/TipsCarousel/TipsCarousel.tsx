import { useMemo, useRef, useState } from 'react';
import { Dimensions, Pressable, View } from 'react-native';
import Carousel, { ICarouselInstance } from 'react-native-reanimated-carousel';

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
const carouselData = ['premium', 'editProfile'];
const TipsCarousel = ({ navigateToPremiumScreen, openProfileEdit }: Props) => {
  const [index, setIndex] = useState(0);
  const { data: profileCompletionPercentage = 0 } = useUserDetailsQuery({
    select: (data) => data.profileCompletionPercentage,
  });
  const { data: hasPremium } = useFetchAvailableItems({
    select: (data) => data.hasPremium,
  });
  const isProfileComplete = profileCompletionPercentage > 70;

  const carouselRef = useRef<ICarouselInstance>(null);
  const componentMap = useMemo(() => {
    return {
      premium: {
        component: hasPremium ? <ConsumablesNudge /> : <PremiumNudge />,
        onPress: navigateToPremiumScreen,
      },
      editProfile: {
        component: <EditProfileTip />,
        onPress: openProfileEdit,
      },
    };
  }, [hasPremium, navigateToPremiumScreen, openProfileEdit]);
  const renderItem = ({ item }) => {
    return (
      <Pressable
        style={styles.carouselWrapper}
        onPress={componentMap[item].onPress}
      >
        {componentMap[item].component}
      </Pressable>
    );
  };

  return (
    <View>
      <Carousel
        ref={carouselRef}
        data={carouselData}
        enabled={!isProfileComplete}
        loop={false}
        renderItem={renderItem}
        vertical={false}
        width={screenWidth - 40 - 32}
        onProgressChange={(_, absoluteProgress: number) => {
          if (
            carouselRef.current &&
            (absoluteProgress > 0.5 ||
              carouselRef.current?.getCurrentIndex() === 0)
          ) {
            setIndex(carouselRef.current.getCurrentIndex());
          }
        }}
      />
      <Show when={!isProfileComplete}>
        <View style={styles.paginationWrapper}>
          {carouselData.map((item, i) => (
            <Pagination
              key={item}
              backgroundColor={colors.steelBlue}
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
