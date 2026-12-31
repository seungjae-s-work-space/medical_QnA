import { httpsCallable } from 'firebase/functions';
import { getDocFromServer } from 'firebase/firestore';
import { searchArticles, readSearchArticle } from '../services/articleSearchService';

jest.mock('../firebase', () => ({ db: {}, functions: {} }));
jest.mock('firebase/functions', () => ({ httpsCallable: jest.fn() }));
jest.mock('firebase/firestore', () => ({
  doc: (_db, section, id) => ({ section, id }), getDocFromServer: jest.fn(),
}));
beforeEach(() => jest.clearAllMocks());

test('search calls the bounded server endpoint, not a Firestore collection scan', async () => {
  const call = jest.fn().mockResolvedValue({ data: { items: [], total: 0, page: 0, pageSize: 30 } });
  httpsCallable.mockReturnValue(call);
  const params = { section: 'news', query: '임신', page: 1, includeDrafts: false };
  expect(await searchArticles(params)).toEqual({ items: [], total: 0, page: 0, pageSize: 30 });
  expect(httpsCallable).toHaveBeenCalledWith({}, 'searchArticles');
  expect(call).toHaveBeenCalledWith(params);
  expect(getDocFromServer).not.toHaveBeenCalled();
});

test('details use fresh reads and reject removed or unpublished public results', async () => {
  getDocFromServer.mockResolvedValueOnce({ exists: () => false });
  await expect(readSearchArticle('news', 'gone')).rejects.toThrow('삭제');
  getDocFromServer.mockResolvedValueOnce({ exists: () => true, data: () => ({ isPublished: false }) });
  await expect(readSearchArticle('encyclopedia', 'hidden')).rejects.toThrow('비공개');
});

test.each(['male_infertility', 'pregnancy_journey'])('%s live detail returns full source; draft access still goes through Firestore rules', async section => {
  const data = { content: '<p>full text</p>', isPublished: false, title: 'draft' };
  getDocFromServer.mockResolvedValueOnce({ id: 'draft', exists: () => true, data: () => data });
  expect(await readSearchArticle(section, 'draft', true)).toEqual({ ...data, id: 'draft' });
  expect(getDocFromServer).toHaveBeenCalledWith({ section, id: 'draft' });
  getDocFromServer.mockRejectedValueOnce(new Error('permission-denied'));
  await expect(readSearchArticle(section, 'draft', true)).rejects.toThrow('permission-denied');
});

test('unexpected collections are never read', async () => {
  await expect(readSearchArticle('users', 'admin', true)).rejects.toThrow();
  expect(getDocFromServer).not.toHaveBeenCalled();
});

test('video results read the current full video and enforce public visibility', async () => {
  const data = { title: '영상', description: '설명', videoId: 'youtube1234', isPublished: true };
  getDocFromServer.mockResolvedValueOnce({ id: 'older-video', exists: () => true, data: () => data });
  expect(await readSearchArticle('videos', 'older-video')).toEqual({ ...data, id: 'older-video' });
  expect(getDocFromServer).toHaveBeenCalledWith({ section: 'videos', id: 'older-video' });
  getDocFromServer.mockResolvedValueOnce({ exists: () => true, data: () => ({ ...data, isPublished: false }) });
  await expect(readSearchArticle('videos', 'older-video')).rejects.toThrow('비공개');
});
