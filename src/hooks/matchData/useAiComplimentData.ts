// import { SectionType } from '@api/v1';
// import { useQueryClient } from '@providers';
// import { QueryKeyGenerator } from '@utils';

// type FooterCache = {
//   [S in SectionType]: {
//     [itemId: number]: {
//       retryCount: number;
//       messages: string[];
//     };
//   };
// };

// const CACHE_KEY = QueryKeyGenerator.AIComplimentFooter(0);

// export function useFooterSessionCache() {
//   const queryClient = useQueryClient();

//   const getCache = (): FooterCache => {
//     return queryClient.getQueryData<FooterCache>(CACHE_KEY) ?? {};
//   };

//   const updateCache = (updater: (prev: FooterCache) => FooterCache) => {
//     queryClient.setQueryData<FooterCache>(CACHE_KEY, (oldData) =>
//       updater(oldData ?? {})
//     );
//   };

//   const setRetryCount = (
//     section: SectionType,
//     itemId: number,
//     retryCount: number
//   ) => {
//     updateCache((prev) => ({
//       ...prev,
//       [section]: {
//         ...prev[itemId],
//         [itemId]: {
//           ...prev[section]?.[itemId],
//           retryCount,
//         },
//       },
//     }));
//   };

//   const incrementRetryCount = (sectionId: string, itemIndex: number) => {
//     updateCache((prev) => {
//       const current = prev[sectionId]?.[itemIndex]?.retryCount ?? 0;
//       return {
//         ...prev,
//         [sectionId]: {
//           ...prev[sectionId],
//           [itemIndex]: {
//             ...prev[sectionId]?.[itemIndex],
//             retryCount: Math.min(current + 1, 2),
//           },
//         },
//       };
//     });
//   };

//   const setEditedText = (
//     sectionId: string,
//     itemIndex: number,
//     text: string
//   ) => {
//     updateCache((prev) => ({
//       ...prev,
//       [sectionId]: {
//         ...prev[sectionId],
//         [itemIndex]: {
//           ...prev[sectionId]?.[itemIndex],
//           editedText: text,
//         },
//       },
//     }));
//   };

//   return {
//     getCache,
//     setRetryCount,
//     incrementRetryCount,
//     setEditedText,
//   };
// }
