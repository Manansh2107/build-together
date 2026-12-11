import bookmarksReducer, {
  toggleBookmark,
  clearAllBookmarks,
  selectSavedProjectIds,
  selectIsBookmarked,
  selectSavedBookmarksCount,
} from './bookmarksSlice';

describe('bookmarksSlice', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('toggles a project bookmark on and off and persists to localStorage', () => {
    let state = { savedProjectIds: [] };

    state = bookmarksReducer(state, toggleBookmark('proj-1'));
    expect(state.savedProjectIds).toEqual(['proj-1']);
    expect(JSON.parse(localStorage.getItem('bt_saved_bookmarks'))).toEqual(['proj-1']);

    state = bookmarksReducer(state, toggleBookmark('proj-1'));
    expect(state.savedProjectIds).toEqual([]);
    expect(JSON.parse(localStorage.getItem('bt_saved_bookmarks'))).toEqual([]);
  });

  it('clears all saved bookmarks', () => {
    let state = { savedProjectIds: ['proj-1', 'proj-2'] };
    state = bookmarksReducer(state, clearAllBookmarks());
    expect(state.savedProjectIds).toEqual([]);
    expect(localStorage.getItem('bt_saved_bookmarks')).toBeNull();
  });

  it('computes bookmark selectors accurately', () => {
    const rootState = { bookmarks: { savedProjectIds: ['proj-1', 'proj-3'] } };
    expect(selectSavedProjectIds(rootState)).toEqual(['proj-1', 'proj-3']);
    expect(selectIsBookmarked(rootState, 'proj-1')).toBe(true);
    expect(selectIsBookmarked(rootState, 'proj-2')).toBe(false);
    expect(selectSavedBookmarksCount(rootState)).toBe(2);
  });
});
