// import {
//   BehaviorScoreData,
//   RecentImpactsResponse,
//   ScoreItem,
// } from '@api/v2/users/behaviourScore/types';

// export const getBehaviorScoreData = (
//   behaviourScoreData?: BehaviorScoreData
// ) => {
//   let score = '';
//   let title = '';
//   let highlightedWords: string[] = [];
//   let isGood = false;

//   const negativeImpacts = behaviourScoreData?.recentImpacts?.filter(
//     (impact: RecentImpactsResponse) =>
//       impact.checklistState?.toLowerCase() !== 'good'
//   );

//   if (negativeImpacts?.length) {
//     const recent = negativeImpacts[0];
//     title = recent?.tileText ?? 'Profile rating';
//     score = recent?.checklistScore ?? '0';
//     highlightedWords = recent?.highlightedWords ?? [];
//     isGood = recent?.checklistState?.toUpperCase() === 'GOOD';
//   } else {
//     const profileQuality =
//       behaviourScoreData?.sectionWiseScores?.profileQuality;
//     const memeSwipe = behaviourScoreData?.sectionWiseScores?.memeSwipe;
//     const trustSafety = behaviourScoreData?.sectionWiseScores?.trustSafety;

//     const candidates: ScoreItem[] = [
//       profileQuality?.profileCompletion,
//       profileQuality?.matchAgeRange,
//       profileQuality?.facePhotoUpload,
//       memeSwipe?.normalMemeSwipe,
//       trustSafety?.profileVerificationSuccess,
//     ].filter(Boolean) as ScoreItem[];

//     const improvableCandidate = candidates.find((item) => item.improvable > 0);

//     if (improvableCandidate) {
//       score = improvableCandidate.checklistScore;
//       title = improvableCandidate.tileText;
//       highlightedWords = improvableCandidate.highlightedWords;
//       isGood = improvableCandidate.checklistState?.toUpperCase() === 'GOOD';
//     } else {
//       const fallback = behaviourScoreData?.recentImpacts?.[0];
//       if (fallback) {
//         score = fallback.checklistScore ?? '0';
//         title = fallback.tileText ?? 'Profile rating';
//         highlightedWords = fallback.highlightedWords ?? [];
//         isGood = fallback.checklistState?.toUpperCase() === 'GOOD';
//       }
//     }
//   }

//   return { score, title, highlightedWords, isGood };
// };
