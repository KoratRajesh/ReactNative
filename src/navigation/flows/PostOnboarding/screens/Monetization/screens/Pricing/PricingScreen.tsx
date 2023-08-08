import { useEffect, useMemo, useRef, useState } from 'react';
import { Dimensions, View } from 'react-native';
import Carousel, { ICarouselInstance } from 'react-native-reanimated-carousel';

import {
  BaseButton,
  ForwardIcon,
  ScreenFrame,
  Show,
  TextButton,
} from '@components';

import { colors, dimensions } from '@foundation';
import styles from './styles';
import PricingItem from './components/PricingItem';
import type { Props } from './types';
import { Header, Pagination } from './components';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFetchProducts } from '@hooks';
import { Baseplan } from '@types';
import { getPurchaseButtonLabel } from './utils';

const metaMap = [
  { title: 'Schmooze Premium', textButton: '', selectedItem: '' },
  {
    title: 'Superlikes',
    textButton: '★ Premium users get 5 superlikes per week',
    selectedItem: '',
  },
  {
    title: 'Compliments',
    textButton: '★ Premium users get 5 compliments per week',
    selectedItem: '',
  },
  {
    title: '2x memes',
    textButton: '★ Premium users get 2x memes daily',
    selectedItem: '',
  },
];

const PricingScreen = ({ navigation, route }: Props) => {
  const { data } = useFetchProducts({});
  const { top } = useSafeAreaInsets();
  const [index, setIndex] = useState(0);
  const [selectedPlans, setSelectedPlans] = useState<
    { id: string; label: string }[]
  >([]);

  const [bulletYOffset, setBulletYOffset] = useState(0);
  const setHeight = (height: number) => {
    setBulletYOffset(height);
  };
  const carouselRef = useRef<ICarouselInstance>(null);
  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };
  const wrapperStyles = {
    paddingTop: Math.max(top, dimensions[12]),
  };
  const orderedList = useMemo(() => {
    return data
      ? [
          data['SUBSCRIPTION'],
          data['SUPERLIKE'],
          data['COMPLIMENT'],
          data['TWO_X_MEMES'],
        ]
      : [];
  }, [data]);

  const initialIndex =
    orderedList.length > 0
      ? orderedList.findIndex(
          (group) => group[0]?.groupType === route.params.groupType
        )
      : -1;
  useEffect(() => {
    if (initialIndex >= 0) {
      setIndex(initialIndex);
    }
  }, [initialIndex]);
  useEffect(() => {
    const popularPlanIds = getPopularPlanIds(orderedList);
    console.log(popularPlanIds);
    setSelectedPlans(popularPlanIds);
  }, [orderedList]);

  function getPopularPlanIds(list) {
    const basePlansMap = new Map();
    list.forEach((itemGroup) => {
      itemGroup.forEach((item) => {
        item.baseplans.forEach((plan) => {
          if (plan.isPopular) {
            basePlansMap.set(plan.id, {
              id: plan.id,
              label: getPurchaseButtonLabel(plan, item.type === 'CONSUMABLE')
                .label,
            });
          }
        });
      });
    });

    const popularPlanIds = Array.from(basePlansMap.values());
    return popularPlanIds;
  }

  const onSelectPlan = (plan: Baseplan, label: string) => {
    setSelectedPlans((prevData) => {
      const newData = [...prevData];
      newData[index] = {
        id: plan.id,
        label,
      };
      return newData;
    });
  };

  return (
    <ScreenFrame colors={[colors.white, colors.white]}>
      <View style={styles.wrapper}>
        <Carousel
          ref={carouselRef}
          pagingEnabled
          data={orderedList}
          defaultIndex={initialIndex >= 0 ? initialIndex : 0}
          enabled={route.params.isSwipeable}
          loop={false}
          vertical={false}
          width={Dimensions.get('screen').width}
          panGestureHandlerProps={{
            activeOffsetX: [-10, 10],
          }}
          renderItem={({ item }) => (
            <PricingItem
              selectedState={selectedPlans}
              setButtonLabel={onSelectPlan}
              setHeight={setHeight}
              sku={item}
            />
          )}
          // onSnapToItem={(i) => setIndex(i)}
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
      </View>
      <View style={[styles.header, wrapperStyles]}>
        <Header
          navigateToPrevScreen={navigateToPrevScreen}
          title={metaMap[index].title}
        />
      </View>
      <Show when={route.params.isSwipeable}>
        <View
          style={[
            styles.paginationContainer,
            {
              position: 'absolute',
              left:
                Dimensions.get('window').width / 2 -
                orderedList.length * ((orderedList.length - 1) * 2.5),
              top: bulletYOffset - 25,
            },
          ]}
        >
          {Array.from({ length: orderedList.length }).map((_, i) => (
            <Pagination
              key={i}
              backgroundColor={colors.greenAccent}
              currentIndex={index}
              index={i}
            />
          ))}
        </View>
      </Show>
      <View style={styles.buttonWrapper}>
        <BaseButton
          label={selectedPlans[index] ? selectedPlans[index].label : ''}
        />
        <Show when={!route.params.isSwipeable}>
          <View style={{ alignSelf: 'center' }}>
            {/* Notes: 1. Show the button, only when premium not Bought */}
            <TextButton
              colorScheme="blue"
              icon={index > 0 ? <ForwardIcon /> : null}
              label={metaMap[index].textButton}
              size="md"
            />
          </View>
        </Show>
      </View>
    </ScreenFrame>
  );
};

export default PricingScreen;
