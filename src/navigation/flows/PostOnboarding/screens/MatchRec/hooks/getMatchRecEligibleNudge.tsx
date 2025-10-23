// import { Gender } from "@types";

// enum NudgeName {
//   AI_COMPLIMENT = 'AI_COMPLIMENT',
//   DROPOFF_OFFER = 'DROPOFF_OFFER',
//   COMMON_INTEREST_COMPLIMENT = 'COMMON_INTEREST_COMPLIMENT',
//   POPULAR_PROFILE = 'POPULAR_PROFILE',
//   FREE_COMPLIMENT = 'FREE_COMPLIMENT',
// }

// interface ProfileContext {
//   profilerecId: string;
//   droppedFrom?: 'compliment_flow' | 'purchase_screen';
//   hasGeneratedAIComplimentForProfile?: boolean;
//   hasCommonBingeList?: boolean;
//   hasCommonPlaylist?: boolean;
//   isPopularProfile?: boolean;
//   action?: 'schmooze' | string;
//   userGender?: Gender;
//   profileBrowseTime?: number;
//   hasFreeCompliment?: boolean;
//   isDropOffEligible?: boolean;
// }

// interface NudgeRule {
//   name: NudgeName;
//   priority: number;
//   isEligible: (ctx: ProfileContext) => boolean;
// }

// const NUDGE_RULES: NudgeRule[] = [
//   {
//     name: NudgeName.AI_COMPLIMENT,
//     priority: 1,
//     isEligible: (ctx) =>
//       ctx.droppedFrom === 'compliment_flow' &&
//       !ctx.hasGeneratedAIComplimentForProfile,
//   },
//   {
//     name: NudgeName.DROPOFF_OFFER,
//     priority: 2,
//     isEligible: (ctx) =>
//       ctx.droppedFrom === 'compliment_flow' &&
//       ctx.isDropOffEligible,
//   },
//   {
//     name: NudgeName.COMMON_INTEREST_COMPLIMENT,
//     priority: 3,
//     isEligible: (ctx) =>
//       ctx.droppedFrom === 'compliment_flow' &&
//       (ctx.hasCommonBingeList || ctx.hasCommonPlaylist),
//   },
//   {
//     name: NudgeName.POPULAR_PROFILE,
//     priority: 4,
//     isEligible: (ctx) =>
//       ctx.isPopularProfile && ctx.action === 'schmooze',
//   },
//   {
//     name: NudgeName.FREE_COMPLIMENT,
//     priority: 5,
//     isEligible: (ctx) =>
//       ctx.userGender === 'female' &&
//       ctx.profileBrowseTime !== undefined &&
//       ctx.profileBrowseTime >= 20 &&
//       ctx.action === 'schmooze' &&
//       ctx.hasFreeCompliment,
//   },
// ];

// // 3️⃣ Track already-shown nudges (per profilerec)
// const shownNudges = new Set<string>(); // e.g. profilerecId list

// // 4️⃣ Main resolver enforcing "only 1 per profilerec"
// const getMatchRecEligibleNudge = ({context: ProfileContext}: NudgeName) = {
//   // If already shown for this profilerec, return null (enforce constraint)
//   if (shownNudges.has(context.profilerecId)) return null;

//   const eligible = NUDGE_RULES.filter((rule) => rule.isEligible(context));
//   if (eligible.length === 0) return null;

//   // Pick top priority
//   const top = eligible.sort((a, b) => a.priority - b.priority)[0];

//   // Mark as shown for this profilerec
//   shownNudges.add(context.profilerecId);

//   return top.name;
// }

// export default getMatchRecEligibleNudge;

// // openPopularModal
// // openFreeCompModal
// // const handleComplimentNudge // complimentNudgeRef.current?.present(); // common bingelist / playlist
// // aiComplimentGuideSheetRef.current?.present();
// // PremiumDiscount == SUPERLIKE / COMPLIMENT
// // const shownNudges = new Set<MatchRecShownNudge>();

// export type MatchRecShownNudge =
//   | 'AI_COMPLIMENT'
//   | 'DROPOFF_OFFER'
//   | 'COMMON_INTEREST_COMPLIMENT'
//   | 'POPULAR_PROFILE'
//   | 'FREE_COMPLIMENT';
