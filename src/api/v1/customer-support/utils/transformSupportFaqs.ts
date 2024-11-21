import { CustomerSupportFaq, CustomerSupportFaqRaw } from '../types';

const transformSupportFaqs = (
  faqs: CustomerSupportFaqRaw[]
): CustomerSupportFaq[] => {
  return faqs.map((item) => ({
    answer: item.answer,
    category: item.category,
    ctaDetails: item.cta_details,
    emoji: item.emoji,
    onlyForSearch: item.only_for_search,
    question: item.question,
    showChatWithUs: item.show_chat_with_us,
    tagId: item.tag_id,
    ctaText: item.cta_text,
    htmlContent: item.html_content,
    orderId: item.order_id,
  }));
};

export default transformSupportFaqs;
