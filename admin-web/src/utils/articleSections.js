export const ARTICLE_SECTIONS = Object.freeze({
  encyclopedia: Object.freeze({
    collection: 'encyclopedia',
    path: '/encyclopedia',
    title: '난임백과',
    description: '난임 관련 정보를 확인하세요',
    adminDescription: '난임 관련 정보를 작성하고 관리하세요',
  }),
  maleInfertility: Object.freeze({
    collection: 'male_infertility',
    path: '/male-infertility',
    title: '남성난임',
    description: '남성난임 관련 정보를 확인하세요',
    adminDescription: '남성난임 관련 정보를 작성하고 관리하세요',
  }),
  pregnancyJourney: Object.freeze({
    collection: 'pregnancy_journey',
    path: '/pregnancy-journey',
    title: '난임에서 임신으로',
    description: '임신을 준비하는 분들께 힘이 되는 글을 모았습니다.',
    adminDescription: '임신을 준비하는 분들에게 힘이 되는 글을 작성하고 관리하세요.',
  }),
});

export const ARTICLE_COLLECTIONS = Object.freeze([
  'news', ...Object.values(ARTICLE_SECTIONS).map(section => section.collection),
]);
