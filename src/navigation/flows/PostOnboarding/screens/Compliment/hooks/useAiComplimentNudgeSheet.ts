import { useEffect, useState, useCallback, useRef, useMemo } from 'react';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { useUserDetailsQuery } from '@hooks';

const STORAGE_KEY = MetaInfoStorageKeys.AiComplimentNudgeSheet;
const PROFILE_INFO_KEY = MetaInfoStorageKeys.AiComplimentProfileInfo;
const AI_CLICKED_KEY = MetaInfoStorageKeys.AiComplimentClickedProfiles;

const DAILY_MAX_LIMIT = 2;
const MAX_DAYS = 20;
const PROFILE_SHOW_GAP = 2;

interface NudgeState {
  daysShown: number;
  dailyCount: number;
  lastShownDate: string;
}
interface ProfileInfoState {
  profileCount: number;
  viewedProfileIds: number[];
}
interface AiClickedState {
  clickedProfileIds: number[];
}

const todayKey = () => new Date().toISOString().split('T')[0];

const useAiComplimentNudgeSheet = () => {
  const { data: userDetails } = useUserDetailsQuery({});
  const isMale = useMemo(
    () => userDetails?.gender === 'Male',
    [userDetails?.gender]
  );

  const [state, setState] = useState<NudgeState>({
    daysShown: 0,
    dailyCount: 0,
    lastShownDate: todayKey(),
  });

  const profileCountRef = useRef(0);
  const viewedProfilesRef = useRef<Set<number>>(new Set());
  const aiClickedProfilesRef = useRef<Set<number>>(new Set());

  const saveState = useCallback((newState: NudgeState) => {
    setState(newState);
    primitiveStorage.set(STORAGE_KEY, JSON.stringify(newState));
  }, []);

  const saveAiClickedProfiles = useCallback(() => {
    const aiClicked: AiClickedState = {
      clickedProfileIds: Array.from(aiClickedProfilesRef.current),
    };
    primitiveStorage.set(AI_CLICKED_KEY, JSON.stringify(aiClicked));
  }, []);

  const saveProfileInfo = useCallback(() => {
    const profileInfo: ProfileInfoState = {
      profileCount: profileCountRef.current,
      viewedProfileIds: Array.from(viewedProfilesRef.current),
    };
    primitiveStorage.set(PROFILE_INFO_KEY, JSON.stringify(profileInfo));
  }, []);

  const updateProfileView = useCallback(
    (profileId: number) => {
      if (!profileId) {
        return;
      }

      if (!viewedProfilesRef.current.has(profileId)) {
        viewedProfilesRef.current.add(profileId);
        profileCountRef.current += 1;
        saveProfileInfo();
      }
    },
    [saveProfileInfo]
  );

  useEffect(() => {
    const saved = primitiveStorage.getString(STORAGE_KEY);
    if (saved) {
      const parsed: NudgeState = JSON.parse(saved);
      setState(parsed);
    }

    const savedProfileInfo = primitiveStorage.getString(PROFILE_INFO_KEY);
    if (savedProfileInfo) {
      const parsedProfileInfo: ProfileInfoState = JSON.parse(savedProfileInfo);
      profileCountRef.current = parsedProfileInfo.profileCount || 0;
      viewedProfilesRef.current = new Set(parsedProfileInfo.viewedProfileIds);
    }

    const savedAiClicked = primitiveStorage.getString(AI_CLICKED_KEY);
    if (savedAiClicked) {
      const parsedAiClicked: AiClickedState = JSON.parse(savedAiClicked);
      aiClickedProfilesRef.current = new Set(parsedAiClicked.clickedProfileIds);
    }
  }, []);

  const canShowNudge = useCallback(
    (profileId?: number) => {
      if (!isMale) return false;
      if (profileId && aiClickedProfilesRef.current.has(profileId)) {
        return false;
      }
      const currentDate = todayKey();
      const { daysShown, dailyCount, lastShownDate } = state;
      const todayCount = lastShownDate === currentDate ? dailyCount : 0;
      if (daysShown >= MAX_DAYS) return false;
      if (todayCount >= DAILY_MAX_LIMIT) return false;

      const shouldShow =
        (profileCountRef.current - 1) % (PROFILE_SHOW_GAP + 1) === 0;

      return shouldShow;
    },
    [isMale, state]
  );

  const markNudgeShown = useCallback(() => {
    const currentDate = todayKey();
    const { daysShown, dailyCount, lastShownDate } = state;

    const isSameDay = lastShownDate === currentDate;
    const newState: NudgeState = {
      daysShown: isSameDay ? daysShown : daysShown + 1,
      dailyCount: (isSameDay ? dailyCount : 0) + 1,
      lastShownDate: currentDate,
    };
    saveState(newState);
  }, [state, saveState]);

  const markAiButtonClicked = useCallback(
    (profileId: number) => {
      aiClickedProfilesRef.current.add(profileId);
      saveAiClickedProfiles();
    },
    [saveAiClickedProfiles]
  );

  const reset = useCallback(() => {
    saveState({
      daysShown: 0,
      dailyCount: 0,
      lastShownDate: todayKey(),
    });
    profileCountRef.current = 0;
    viewedProfilesRef.current.clear();
    saveProfileInfo();
  }, [saveState, saveProfileInfo]);

  return {
    canShowNudge,
    markNudgeShown,
    updateProfileView,
    markAiButtonClicked,
    reset,
  };
};

export default useAiComplimentNudgeSheet;
