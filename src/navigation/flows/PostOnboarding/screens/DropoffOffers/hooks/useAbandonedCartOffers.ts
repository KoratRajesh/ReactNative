import { primitiveStorage, MetaInfoStorageKeys } from '@storage';
import { PurchasableGroupTypes } from '@types';

const STORAGE_KEY = MetaInfoStorageKeys.AbandonedCartOffersMeta;

type FlowKey =
  | 'u1_profile_rec'
  | 'popular_profile_nudge'
  | 'profile_landing'
  | 'purchase_screen';

type FeatureState = {
  dropsToday: number; // total dropoffs today (resets daily)
  shownToday: number; // offer shown today for this feature (<=2)
};
//FOR POKR INSTEAD OF 2 ITS 3

type GlobalState = {
  dayKey: string; // YYYY-MM-DD
  visitedProfileIds: number[]; // unique profile ids seen today
  lastOfferProfileId: number | null; // last profile id where offer was shown
  u1ReactionsSinceLastOffer: number; // gap counter (>=2 required)
  perFeature: Partial<Record<PurchasableGroupTypes, FeatureState>>;
  globalShownToday: number; // total offers shown today across all features (<=10)
  // twoXExhaustionTimestamps: string[]; // lifetime list - we keep for logic
  // lastTwoXOfferTimestamp?: string; //when last 2x offer shown to enforce 2hr gap
};

type DropOffContext = {
  flow: FlowKey;
  action?:
    | 'clicked_send'
    | 'typed'
    | 'ai_generated'
    | 'attempted_send'
    | 'opened_only';
  profileId?: number | null;
  // timestamp?: string;
};

type UserMeta = {
  userId: number;
  daysSinceOnboard?: number; // D0 = onboard day
  hasAnyPurchaseHistory?: boolean; // ever purchased anything
  isPremium?: boolean; // active premium
  uniqueProfileCount?: number; // for 2xProfiles card visibility (>=15)
  activePremiumMinus?: boolean; // "Premium MINUS" state mentioned
};

/* ------------ Default state and helpers ------- */
function defaultFeatureState(): FeatureState {
  return { dropsToday: 0, shownToday: 0 };
}

function defaultGlobalState(): GlobalState {
  const todayDate = new Date().toISOString().split('T')[0];
  const perFeature: Partial<Record<PurchasableGroupTypes, FeatureState>> = {
    SUPERLIKE: defaultFeatureState(),
    COMPLIMENT: defaultFeatureState(),
    POKE: defaultFeatureState(),
    SHORTCUT_PROFILE: defaultFeatureState(),
    TWO_X_MEMES: defaultFeatureState(),
    AI_MESSAGE: defaultFeatureState(),
  };
  return {
    dayKey: todayDate,
    visitedProfileIds: [],
    lastOfferProfileId: null,
    u1ReactionsSinceLastOffer: 0,
    perFeature,
    globalShownToday: 0,
    // twoXExhaustionTimestamps: [],
    // lastTwoXOfferTimestamp: undefined,
  };
}

function loadState(): GlobalState {
  const data = primitiveStorage.getString(STORAGE_KEY);
  const raw: GlobalState | null = data ? JSON.parse(data) : null;
  const todayKey = new Date().toISOString().split('T')[0];

  if (!raw) return defaultGlobalState();

  // safe parse with defaults
  const s: GlobalState = {
    dayKey: raw.dayKey || todayKey,
    visitedProfileIds: Array.isArray(raw.visitedProfileIds)
      ? raw.visitedProfileIds
      : [],
    lastOfferProfileId: raw.lastOfferProfileId ?? null,
    u1ReactionsSinceLastOffer: Number(raw.u1ReactionsSinceLastOffer) || 0,
    perFeature: {
      SUPERLIKE: raw.perFeature?.SUPERLIKE
        ? {
            dropsToday: Number(raw.perFeature.SUPERLIKE.dropsToday) || 0,
            shownToday: Number(raw.perFeature.SUPERLIKE.shownToday) || 0,
          }
        : defaultFeatureState(),
      COMPLIMENT: raw.perFeature?.COMPLIMENT
        ? {
            dropsToday: Number(raw.perFeature.COMPLIMENT.dropsToday) || 0,
            shownToday: Number(raw.perFeature.COMPLIMENT.shownToday) || 0,
          }
        : defaultFeatureState(),
      POKE: raw.perFeature?.POKE
        ? {
            dropsToday: Number(raw.perFeature.POKE.dropsToday) || 0,
            shownToday: Number(raw.perFeature.POKE.shownToday) || 0,
          }
        : defaultFeatureState(),
      SHORTCUT_PROFILE: raw.perFeature?.SHORTCUT_PROFILE
        ? {
            dropsToday: Number(raw.perFeature.SHORTCUT_PROFILE.dropsToday) || 0,
            shownToday: Number(raw.perFeature.SHORTCUT_PROFILE.shownToday) || 0,
          }
        : defaultFeatureState(),
      TWO_X_MEMES: raw.perFeature?.['2xProfiles']
        ? {
            dropsToday: Number(raw.perFeature['2xProfiles'].dropsToday) || 0,
            shownToday: Number(raw.perFeature['2xProfiles'].shownToday) || 0,
          }
        : defaultFeatureState(),
    },
    globalShownToday: Number(raw.globalShownToday) || 0,
    // twoXExhaustionTimestamps: Array.isArray(raw.twoXExhaustionTimestamps)
    //   ? raw.twoXExhaustionTimestamps
    //   : [],
    // lastTwoXOfferTimestamp: raw.lastTwoXOfferTimestamp || undefined,
  };

  // if (s.dayKey !== todayKey) {
  //   const fresh = defaultGlobalState();
  //   // preserve lifetime twoXExhaustionTimestamps (spec says lifetime counts for n>=2)
  //   fresh.twoXExhaustionTimestamps = s.twoXExhaustionTimestamps || [];
  //   // preserve lastTwoXOfferTimestamp for 2hr cooldown across days
  //   fresh.lastTwoXOfferTimestamp = s.lastTwoXOfferTimestamp;
  //   saveState(fresh);
  //   return fresh;
  // }

  return s;
}

function saveState(state: GlobalState) {
  primitiveStorage.set(STORAGE_KEY, JSON.stringify(state));
}

/* -------------------------  Public Hook Implementation ------------------------- */
/*
 * - reportDropOff(feature, ctx)  // call when purchase screen dropoff happens
 * - recordOfferShown(feature, profileId) // call when you display an offer
 * - isEligible(feature, profile, userMeta) => { eligible, reason, abVariant? }
 * - reportPurchase(feature) // call when user purchases feature (individual or via Premium)
 * - reportProfileReaction() // call when user reacts a U1 profile (increments gap counter)
 * - registerTwoXExhaustion(iso) // call when they exhaust memes (timestamp optional)
 * - setUserMeta(meta) // set user facts for decisions
 * - getDebugState() // helpful for QA
 */

export function useAbandonedCartOffers(userId?: number) {
  // local in-memory cache for user meta
  let userMeta: UserMeta = {
    userId: userId && userId > 0 ? userId : 0,
    daysSinceOnboard: 0,
    hasAnyPurchaseHistory: false,
    isPremium: false,
    uniqueProfileCount: 0,
    activePremiumMinus: false,
  };

  function setUserMeta(m: Partial<UserMeta>) {
    userMeta = { ...userMeta, ...m };
  }

  function _load() {
    return loadState();
  }

  function _save(s: GlobalState) {
    saveState(s);
  }

  // report that user visited a profile (call on U1 profile render/open)
  function reportProfileVisited(profileId: number) {
    const s = _load();
    if (!s.visitedProfileIds.includes(profileId)) {
      s.visitedProfileIds.push(profileId);
      _save(s);
    }
  }

  // report a U1 profile reaction (for gap counter)
  function reportProfileReaction() {
    const s = _load();
    s.u1ReactionsSinceLastOffer = (s.u1ReactionsSinceLastOffer || 0) + 1;
    _save(s);
  }

  // When user closes purchase screen (dropoff). Caller gives context so hook can count only valid flows.
  function reportDropOff(feature: PurchasableGroupTypes, ctx: DropOffContext) {
    const s = _load();
    // ignore profile_landing opens for features that specified "don't count profile landing"
    // For Supervibe, Compliment, Poke - profile_landing doesn't count.
    const notCountFromLanding = [
      'SUPERLIKE',
      'COMPLIMENT',
      'POKE',
    ] as PurchasableGroupTypes[];
    if (
      ctx.flow === 'profile_landing' &&
      notCountFromLanding.includes(feature)
    ) {
      return { counted: false, reason: 'profile_landing_ignored' };
    }

    // For Compliment special cases: count ai_generated or popular_profile_nudge or clicked_send attempts as valid extra triggers.
    // The spec lists various sequences; we implement counting of U1 profile rec flows and popular_profile_nudge as valid.
    // So only flows counted: u1_profile_rec, popular_profile_nudge, purchase_screen (if relevant)
    const countedFlows: FlowKey[] = [
      'u1_profile_rec',
      'popular_profile_nudge',
      'purchase_screen',
    ];
    if (!countedFlows.includes(ctx.flow)) {
      return { counted: false, reason: 'flow_not_counted' };
    }

    // increment feature drops today
    s.perFeature[feature] ??= {
      dropsToday: 0,
      shownToday: 0,
    };
    const state = s.perFeature[feature]!;
    state.dropsToday = (state.dropsToday || 0) + 1;
    _save(s);

    // D10 AB test: if user days >=10 and no purchases and feature in (supervibe,compliment,poke) then we want to mark AB assignment if not set
    if (
      (userMeta.daysSinceOnboard ?? 0) >= 10 &&
      !userMeta.hasAnyPurchaseHistory &&
      ['SUPERLIKE', 'COMPLIMENT', 'POKE'].includes(feature)
    ) {
      // persist assignment for user if not already
      // const map = getABAssignMap();
      // if (!map[userId]) {
      //   map[userId] = Math.random() < 0.5 ? '20pct' : 'oneUnit';
      //   persistABAssignMap(map);
      // }
    }

    return { counted: true, reason: 'counted' };
  }

  // mark that the offer UI was actually shown (caller should call after rendering the offer)
  function recordOfferShown(
    feature: PurchasableGroupTypes,
    shownProfileId?: string,
    variant?: string
  ) {
    const s = _load();
    // enforce per-feature per-day cap 2 and global cap 10 before incrementing (defensive)
    s.perFeature[feature] ??= {
      shownToday: 0,
      dropsToday: 0,
    };
    const state = s.perFeature[feature]!;
    if ((state.shownToday || 0) >= 2)
      return { recorded: false, reason: 'feature_cap_reached' };
    if ((s.globalShownToday || 0) >= 10)
      return { recorded: false, reason: 'global_cap_reached' };

    // increment
    state.shownToday = (state.shownToday || 0) + 1;
    s.globalShownToday = (s.globalShownToday || 0) + 1;

    // s.lastOfferProfileId = shownProfileId ?? s.lastOfferProfileId;
    s.u1ReactionsSinceLastOffer = 0;

    // if (feature === '2xProfiles') {
    //   s.lastTwoXOfferTimestamp = nowIso();
    // }
    _save(s);
    return { recorded: true, reason: 'ok', variant: variant || null };
  }

  // register a purchase (user bought the feature or Premium) -> clear feature drops and block further offers for purchased features
  function reportPurchase(feature: PurchasableGroupTypes) {
    const s = _load();
    s.perFeature[feature] ??= {
      shownToday: 0,
      dropsToday: 0,
    };
    const state = s.perFeature[feature]!;
    state.dropsToday = 0;
    state.shownToday = 0;
    _save(s);
  }

  // register meme exhaustion for 2xProfiles (caller must call when exhaustion happens; pass timestamp optional)
  /*function registerTwoXExhaustion(isoTimestamp?: string) {
    const s = _load();
    const ts = isoTimestamp || nowIso();
    // Ensure list exists
    s.twoXExhaustionTimestamps ??= [];
    s.twoXExhaustionTimestamps.push(ts);

    _save(s);
    return { registered: true, ts };
  }*/

  // Eligibility check returns object with reason
  function isEligible(
    feature: PurchasableGroupTypes,
    profileContext?: {
      id?: string;
      flow?: FlowKey;
      isDropoffEligible?: boolean;
    },
    metaOverrides?: Partial<UserMeta>
  ) {
    const s = _load();

    // --- SAFETY INITIALIZATION (Fixes: Object possibly undefined) ---
    s.perFeature[feature] ??= { shownToday: 0, dropsToday: 0 };
    s.perFeature['TWO_X_MEMES'] ??= { shownToday: 0, dropsToday: 0 };
    // s.twoXExhaustionTimestamps ??= [];

    const state = s.perFeature[feature]!;

    // apply user meta overrides if provided
    if (metaOverrides) {
      userMeta = { ...userMeta, ...metaOverrides };
    }

    // 1) user-level: must NOT have balance of feature and must not have purchased it earlier
    if (userMeta.hasAnyPurchaseHistory) {
      return { eligible: false, reason: 'user_has_purchase_history' };
    }

    // 2) per-feature/day: shownToday < 2
    if ((state.shownToday || 0) >= 2) {
      return { eligible: false, reason: 'feature_daily_shown_cap_reached' };
    }

    // 3) global cap
    if ((s.globalShownToday || 0) >= 10) {
      return { eligible: false, reason: 'global_daily_cap_reached' };
    }

    // 4) U1 profile reactions gap: must have >=2 reactions since last offer
    if ((s.u1ReactionsSinceLastOffer || 0) < 2) {
      return { eligible: false, reason: 'u1_gap_not_met' };
    }

    // 5) 2-profile gap after last offer
    if (s.lastOfferProfileId) {
      const lastIndex = s.visitedProfileIds.indexOf(s.lastOfferProfileId);
      const after =
        lastIndex >= 0
          ? s.visitedProfileIds.slice(lastIndex + 1)
          : s.visitedProfileIds;
      if (after.length < 2) {
        return { eligible: false, reason: 'profile_gap_not_met' };
      }
    }

    // --- Feature-specific high-intent rules ---
    const drops = state.dropsToday || 0;

    // SUPERLIKE
    if (feature === 'SUPERLIKE') {
      if (
        profileContext?.flow !== 'u1_profile_rec' &&
        profileContext?.flow !== 'popular_profile_nudge'
      ) {
        return { eligible: false, reason: 'supervibe_show_only_on_u1' };
      }
      if (drops >= 2)
        return { eligible: true, reason: 'supervibe_2nd_dropoff' };

      if (
        (userMeta.daysSinceOnboard ?? 0) >= 10 &&
        !userMeta.hasAnyPurchaseHistory &&
        drops >= 1
      ) {
        // const variant = getABAssignMap()[userId] ?? null;
        return {
          eligible: true,
          reason: 'D10_override_first_drop',
          // abVariant: variant,
        };
      }

      return { eligible: false, reason: `supervibe_drops_${drops}` };
    }

    // COMPLIMENT
    if (feature === 'COMPLIMENT') {
      if (
        profileContext?.flow !== 'u1_profile_rec' &&
        profileContext?.flow !== 'popular_profile_nudge'
      ) {
        return { eligible: false, reason: 'compliment_show_only_on_u1' };
      }

      if (drops >= 2)
        return { eligible: true, reason: 'compliment_2nd_dropoff' };

      if (
        (userMeta.daysSinceOnboard ?? 0) >= 10 &&
        !userMeta.hasAnyPurchaseHistory &&
        drops >= 1
      ) {
        // const variant = getABAssignMap()[userId] ?? null;
        return {
          eligible: true,
          reason: 'D10_override_first_drop',
          // abVariant: variant,
        };
      }

      return { eligible: false, reason: `compliment_drops_${drops}` };
    }

    // POKE
    if (feature === 'POKE') {
      if (drops >= 2) return { eligible: true, reason: 'poke_2nd_dropoff' };

      if (
        (userMeta.daysSinceOnboard ?? 0) >= 10 &&
        !userMeta.hasAnyPurchaseHistory &&
        drops >= 1
      ) {
        // const variant = getABAssignMap()[userId] ?? null;
        return {
          eligible: true,
          reason: 'D10_override_first_drop',
          // abVariant: variant,
        };
      }

      return { eligible: false, reason: `poke_drops_${drops}` };
    }

    // SHORTCUT_PROFILE
    if (feature === 'SHORTCUT_PROFILE') {
      if (drops >= 2) return { eligible: true, reason: 'shortcut_2nd_dropoff' };
      return { eligible: false, reason: `shortcut_drops_${drops}` };
    }

    // TWO_X_MEMES
    if (feature === 'TWO_X_MEMES') {
      const sees2x = (userMeta.uniqueProfileCount || 0) >= 15;

      if (!sees2x) {
        return {
          eligible: false,
          reason: '2x_not_applicable_user_has_less_profiles',
        };
      }

      const twoXDrops = s.perFeature['2xProfiles']?.dropsToday ?? 0;

      if (twoXDrops >= 1) {
        return { eligible: true, reason: '2x_paywall_dropoff_seen' };
      }

      return { eligible: false, reason: '2x_conditions_not_met' };
    }

    return { eligible: false, reason: 'unknown_feature' };
  }

  return {
    setUserMeta,
    reportProfileVisited,
    reportProfileReaction,
    reportDropOff,
    //registerTwoXExhaustion,
    recordOfferShown,
    reportPurchase,
    isEligible,
  };
}
