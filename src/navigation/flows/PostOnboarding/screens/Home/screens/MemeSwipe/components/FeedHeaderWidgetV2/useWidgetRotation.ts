import { useEffect, useState, useRef, useCallback } from 'react';
import { FeedWidgetType, ProductNugdeProps } from './types';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';

const INTERRUPT_DURATION = 8;
const REGULAR_WIDGET_DURATION_MALE = 20;
const REGULAR_WIDGET_DURATION_FEMALE = 15;

const getWidgetDuration = (userGender?: string) => {
  return userGender === 'Female'
    ? REGULAR_WIDGET_DURATION_FEMALE
    : REGULAR_WIDGET_DURATION_MALE;
};

const WIDGET_ROTATION_STATE_KEY = MetaInfoStorageKeys.MemeScreenWidgetStateKey;
const SHOWN_WIDGETS_KEY = MetaInfoStorageKeys.MemeScreenShownWidgetKey;

interface RotationState {
  currentWidgetType: FeedWidgetType | null;
  remainingTime: number;
}

interface UseWidgetRotationProps {
  eligibleWidgets: ProductNugdeProps[];
  interruptWidget: ProductNugdeProps | null; // UNDO or Personality Insight (Overwrite)
  userGender?: string; //gender based rotation duration
}

export const useWidgetRotation = ({
  eligibleWidgets,
  interruptWidget,
  userGender,
}: UseWidgetRotationProps) => {
  const REGULAR_WIDGET_DURATION = getWidgetDuration(userGender);
  const [currentWidgetIndex, setCurrentWidgetIndex] = useState(0);
  const [shownWidgets, setShownWidgets] = useState<Set<FeedWidgetType>>(
    new Set()
  );
  const [remainingTime, setRemainingTime] = useState(() =>
    getWidgetDuration(userGender)
  );

  const currentIndexRef = useRef(0);
  const shownWidgetsRef = useRef<Set<FeedWidgetType>>(new Set());
  const interruptTimerRef = useRef(0);
  const lastInterruptTypeRef = useRef<FeedWidgetType | null>(null);

  useEffect(() => {
    currentIndexRef.current = currentWidgetIndex;
  }, [currentWidgetIndex]);

  useEffect(() => {
    shownWidgetsRef.current = shownWidgets;
  }, [shownWidgets]);

  const initialSkipDoneRef = useRef(false);
  const [isReady, setIsReady] = useState(false);

  //when it appears mark as shown
  useEffect(() => {
    if (eligibleWidgets.length > 0 && isReady) {
      const currentWidget = eligibleWidgets[currentWidgetIndex];
      if (currentWidget && !shownWidgets.has(currentWidget.type)) {
        setShownWidgets((prev) => {
          const next = new Set(prev);
          next.add(currentWidget.type);
          return next;
        });
      }
    }
  }, [currentWidgetIndex, eligibleWidgets, shownWidgets, isReady]);

  //load state from storage
  useEffect(() => {
    if (initialSkipDoneRef.current || eligibleWidgets.length === 0) return;
    const loadState = () => {
      try {
        const rotationState = primitiveStorage.getString(
          WIDGET_ROTATION_STATE_KEY
        );
        const shownWidgetsData = primitiveStorage.getString(SHOWN_WIDGETS_KEY);
        let loadedShownWidgets = new Set<FeedWidgetType>();
        if (shownWidgetsData) {
          const shown = JSON.parse(shownWidgetsData);
          loadedShownWidgets = new Set(shown);
          setShownWidgets(loadedShownWidgets);
        }

        if (rotationState) {
          const state: RotationState = JSON.parse(rotationState);
          const index = eligibleWidgets.findIndex(
            (w) => w.type === state.currentWidgetType
          );

          if (index !== -1) {
            // skip the one that was shown previously and move to the next available one.
            let nextIndex = (index + 1) % eligibleWidgets.length;
            let attempts = 0;

            // next widget that has not been shown in this cycle
            while (
              attempts < eligibleWidgets.length &&
              loadedShownWidgets.has(eligibleWidgets[nextIndex].type)
            ) {
              nextIndex = (nextIndex + 1) % eligibleWidgets.length;
              attempts++;
            }

            // if all eligible widgets have been shown, reset the cycle
            if (attempts >= eligibleWidgets.length) {
              setShownWidgets(new Set());
              setCurrentWidgetIndex(0);
            } else {
              setCurrentWidgetIndex(nextIndex);
            }

            initialSkipDoneRef.current = true;
            setRemainingTime(REGULAR_WIDGET_DURATION);
          } else {
            // if the saved widget is no longer eligible, start from the first eligible one
            setCurrentWidgetIndex(0);
            setRemainingTime(REGULAR_WIDGET_DURATION);
            initialSkipDoneRef.current = true;
          }
        } else {
          // no previous state, start fresh
          initialSkipDoneRef.current = true;
        }
        setIsReady(true);
      } catch (err) {
        console.error('Error loading widget state', err);
        setIsReady(true);
      }
    };
    loadState();
  }, [eligibleWidgets, eligibleWidgets.length, REGULAR_WIDGET_DURATION]);

  const moveToNextWidget = useCallback(
    (forcedWidgets?: ProductNugdeProps[]) => {
      const list = forcedWidgets || eligibleWidgets;
      if (list.length === 0) return;

      const currentWidget = list[currentIndexRef.current];
      const newShownWidgets = new Set(shownWidgetsRef.current);
      if (currentWidget) {
        newShownWidgets.add(currentWidget.type);
      }

      setShownWidgets(newShownWidgets);

      let nextIndex = (currentIndexRef.current + 1) % list.length;
      let attempts = 0;
      while (
        attempts < list.length &&
        newShownWidgets.has(list[nextIndex].type)
      ) {
        nextIndex = (nextIndex + 1) % list.length;
        attempts++;
      }

      if (attempts >= list.length) {
        setShownWidgets(new Set());
        nextIndex = 0;
      }

      setCurrentWidgetIndex(nextIndex);
      setRemainingTime(REGULAR_WIDGET_DURATION);
      console.log(
        '🔄 OG Cycle: Moving to next widget ->',
        list[nextIndex].type
      );
    },
    [eligibleWidgets, REGULAR_WIDGET_DURATION]
  );

  //handle interrupt logic (Overwrite Logic)
  useEffect(() => {
    if (
      interruptWidget &&
      interruptWidget.type !== lastInterruptTypeRef.current
    ) {
      console.log('overwrite triggered: =>', interruptWidget.type);
      lastInterruptTypeRef.current = interruptWidget.type;
      interruptTimerRef.current = INTERRUPT_DURATION;
    } else if (!interruptWidget) {
      lastInterruptTypeRef.current = null;
      interruptTimerRef.current = 0;
    }
  }, [interruptWidget]);

  // Combined timer : Regular widgets consume timer in background even during overwrite
  useEffect(() => {
    const staticWidget = eligibleWidgets.find((w) => w.isStatic);
    const timer = setInterval(() => {
      // consume interrupt timer if active
      if (interruptTimerRef.current > 0) {
        interruptTimerRef.current -= 1;
        if (interruptTimerRef.current === 0) {
          console.log('==> overwrite finished. Resuming normal display.');
        }
      }

      // Only consume OG Cycle Timer if no interrupt and no static widget
      if (interruptTimerRef.current === 0 && !staticWidget) {
        setRemainingTime((prev) => {
          if (prev <= 1) {
            moveToNextWidget();
            return REGULAR_WIDGET_DURATION;
          }
          return prev - 1;
        });
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [moveToNextWidget, eligibleWidgets, REGULAR_WIDGET_DURATION]);

  // Persistent saving
  useEffect(() => {
    const save = () => {
      if (!isReady) return;
      const currentWidget = eligibleWidgets[currentWidgetIndex];
      const state: RotationState = {
        currentWidgetType: currentWidget?.type || null,
        remainingTime,
      };
      primitiveStorage.set(WIDGET_ROTATION_STATE_KEY, JSON.stringify(state));
      primitiveStorage.set(
        SHOWN_WIDGETS_KEY,
        JSON.stringify(Array.from(shownWidgets))
      );
    };
    save();
  }, [
    currentWidgetIndex,
    eligibleWidgets,
    remainingTime,
    shownWidgets,
    isReady,
  ]);

  const staticWidget = eligibleWidgets.find((w) => w.isStatic);

  return {
    currentWidget: isReady
      ? interruptWidget || staticWidget || eligibleWidgets[currentWidgetIndex]
      : null,
    remainingTime:
      interruptTimerRef.current > 0
        ? interruptTimerRef.current
        : staticWidget
        ? 0
        : remainingTime,
    isInterrupted: !!interruptWidget || !!staticWidget,
  };
};
