import { AnalyticsManager, EventEnum } from '@managers';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { Pressable, View } from 'react-native';
import { ProgressBar, StyledText } from '@components';
import { borderRadii, colors } from '@foundation';
import { useEffect, useRef, useState } from 'react';
import {
  usePaginatedMemeInsightsQuery,
  usePendingMatches,
  useSwipeableContent,
} from '@hooks';

import FastImage from '@d11/react-native-fast-image';

const LockedInsightsWidget = ({ onPress }) => {
  const { data: widgetDetails } = usePendingMatches({
    select: (data) => data.matchWidget,
  });
  const { data, refetch } = usePaginatedMemeInsightsQuery({
    insights_type: 'ALL',
    enabled: true,
  });
  const { data: memeData } = useSwipeableContent();
  const previousText = useRef('');
  const swipesFromLastChange = useRef(0);

  const [text, setText] = useState('');
  const lastPage = data?.pages?.length
    ? data.pages[data.pages.length - 1]
    : undefined;
  useEffect(() => {
    const textOptions = [
      'Keep swiping. Your schmooze insight is getting ready!',
      'Swipe mindfully. We’re building your insights',
      'Every swipe brings you closer to a unique insight',
    ];

    const getRandomText = () => {
      let newText;
      do {
        newText = textOptions[Math.floor(Math.random() * textOptions.length)];
      } while (newText === previousText.current);
      previousText.current = newText;
      return newText;
    };

    swipesFromLastChange.current += 1;
    if (
      (memeData?.list.length ?? 0) > 0 &&
      memeData?.list[0].bucket === 'first_insight_reveal'
    ) {
      refetch();
      AnalyticsManager.logEvent({
        eventType: EventEnum.MemeInsightFTUE,
        eventName: 'Meme card appeared',
      });
      setText(`Boom! Your Schmooze insight is ready`);
      return;
    }

    const remainingSwipeCount = lastPage?.remainingSwipeCount ?? 0;
    if (remainingSwipeCount <= 9) {
      setText('Just a few more memes to get your insight');
      return;
    }
    console.log(swipesFromLastChange.current, 'hello');
    if (swipesFromLastChange.current >= 2 || text === '') {
      const newText = getRandomText();

      if (newText !== text) {
        setText(newText);
        previousText.current = newText;
        swipesFromLastChange.current = 0;
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, memeData?.list, refetch]);

  useEffect(() => {
    const insightsWidgetAppear =
      primitiveStorage.getBoolean(MetaInfoStorageKeys.InsightsWidgetAppear) ??
      false;
    const isNotVisible =
      (!lastPage?.remainingSwipeCount && lastPage?.remainingSwipeCount != 0) ||
      widgetDetails?.showWidget;
    if (!isNotVisible && !insightsWidgetAppear) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.MemeInsightWidget,
        eventName: 'Appeared',
      });
      primitiveStorage.set(MetaInfoStorageKeys.InsightsWidgetAppear, true);
    }
  }, [lastPage?.remainingSwipeCount, widgetDetails?.showWidget]);

  if (
    (!lastPage?.remainingSwipeCount && lastPage?.remainingSwipeCount != 0) ||
    widgetDetails?.showWidget
  )
    return null;

  return (
    <Pressable
      style={{
        justifyContent: 'center',
        borderRadius: borderRadii.sm,
        backgroundColor: colors.primary.blueShadesBlue_11,
        borderWidth: 1.2,
        borderColor: colors.divider.dividerBlueDiv,
        overflow: 'hidden',
        paddingTop: 8,
        flex: 1,
      }}
      onPress={() => {
        onPress();
        AnalyticsManager.logEvent({
          eventType: EventEnum.MemeInsightProgressBar,
          eventName: 'Tapped',
          properties: {
            text: previousText.current,
          },
        });
      }}
    >
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0 }}>
        <ProgressBar
          backgroundColor={colors.divider.dividerWhiteDiv}
          progress={100 - (data?.pages?.[0]?.remainingSwipeCount ?? 0)}
          variant="sm"
        />
      </View>
      <View
        style={{
          paddingHorizontal: 8,
          flexDirection: 'row',
        }}
      >
        <StyledText
          variant="b2-m"
          style={{
            flex: 1,
            color: colors.typography.vampireBlack,
          }}
        >
          {text}
        </StyledText>
        {/* <TypingText key={text} text={text} /> */}
        <FastImage
          source={require('@images/meme-personality-insights/insights-body.webp')}
          style={{
            width: 38,
            height: 38,
          }}
        />
      </View>
    </Pressable>
  );
};

export default LockedInsightsWidget;

// interface TypingTextProps {
//   text: string;
//   speed?: number;
//   delay?: number;
//   // eslint-disable-next-line react/boolean-prop-naming
//   loop?: boolean;
// }
// const TypingText: React.FC<TypingTextProps> = ({
//   text,
//   speed = 50,
//   delay = 0,
//   loop = false,
// }) => {
//   const [displayedText, setDisplayedText] = useState('');
//   const rafRef = useRef<number | null>(null);
//   const startTimeRef = useRef<number | null>(null);

//   useEffect(() => {
//     if (!text) {
//       setDisplayedText('');
//       return;
//     }

//     const typingSpeed = Math.max(1, speed);

//     setDisplayedText('');
//     if (rafRef.current) {
//       cancelAnimationFrame(rafRef.current);
//     }

//     let index = 0;

//     const animate = (timestamp: number) => {
//       if (!startTimeRef.current) {
//         startTimeRef.current = timestamp + delay;
//       }

//       const elapsed = timestamp - startTimeRef.current;

//       const newIndex = Math.floor(elapsed / typingSpeed);

//       if (newIndex > index && index < text.length) {
//         setDisplayedText(text.slice(0, index + 1));
//         index++;
//       }

//       if (index < text.length) {
//         rafRef.current = requestAnimationFrame(animate);
//       } else if (loop) {
//         index = 0;
//         startTimeRef.current = timestamp + delay;
//         setDisplayedText('');
//         rafRef.current = requestAnimationFrame(animate);
//       }
//     };

//     rafRef.current = requestAnimationFrame(animate);

//     return () => {
//       if (rafRef.current) {
//         cancelAnimationFrame(rafRef.current);
//       }
//     };
//   }, [text, speed, delay, loop]);

//   return (
//     <StyledText
//       style={{ color: colors.typography.vampireBlack, flex: 1 }}
//       variant="b2-m"
//     >
//       {displayedText}
//     </StyledText>
//   );
// };
