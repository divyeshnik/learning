import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { normalizeLearningDatasets } from '../utils/learningData';

const LearningContext = createContext(null);

function getInitialTheme() {
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'light';
}

export function LearningProvider({ children }) {
  const [dataset, setDataset] = useState({
    phases: [],
    topics: [],
    topicMap: new Map(),
    difficulties: ['Beginner', 'Intermediate', 'Advanced'],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [theme, setTheme] = useLocalStorage('dlh_theme', getInitialTheme);
  const [completedIds, setCompletedIds] = useLocalStorage('dlh_completed_ids', []);
  const [bookmarkedIds, setBookmarkedIds] = useLocalStorage('dlh_bookmarked_ids', []);
  const [recentHistory, setRecentHistory] = useLocalStorage('dlh_recent_history', []);

  const loadContent = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const [reactModule, nodeModule] = await Promise.all([
        import('../../react.json'),
        import('../../node.json'),
      ]);

      const reactData = reactModule.default ?? reactModule;
      const nodeData = nodeModule.default ?? nodeModule;

      const normalized = normalizeLearningDatasets([
        { id: 'react', label: 'React', data: reactData },
        { id: 'node', label: 'Node.js', data: nodeData },
      ]);

      setDataset(normalized);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to load learning content files.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadContent();
  }, [loadContent]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#09090b' : '#4f46e5');
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, [setTheme]);

  const completedSet = useMemo(
    () => new Set(Array.isArray(completedIds) ? completedIds : []),
    [completedIds]
  );

  const bookmarkedSet = useMemo(
    () => new Set(Array.isArray(bookmarkedIds) ? bookmarkedIds : []),
    [bookmarkedIds]
  );

  const toggleComplete = useCallback(
    (topicId) => {
      if (!topicId) return;
      setCompletedIds((prev) => {
        const list = Array.isArray(prev) ? prev : [];
        return list.includes(topicId)
          ? list.filter((id) => id !== topicId)
          : [...list, topicId];
      });
    },
    [setCompletedIds]
  );

  const toggleBookmark = useCallback(
    (topicId) => {
      if (!topicId) return;
      setBookmarkedIds((prev) => {
        const list = Array.isArray(prev) ? prev : [];
        return list.includes(topicId)
          ? list.filter((id) => id !== topicId)
          : [topicId, ...list];
      });
    },
    [setBookmarkedIds]
  );

  const recordView = useCallback(
    (topicId) => {
      if (!topicId) return;
      setRecentHistory((prev) => {
        const list = Array.isArray(prev) ? prev : [];
        const filtered = list.filter((entry) => entry && entry.id !== topicId);
        return [{ id: topicId, viewedAt: Date.now() }, ...filtered].slice(0, 20);
      });
    },
    [setRecentHistory]
  );

  const clearRecentHistory = useCallback(() => {
    setRecentHistory([]);
  }, [setRecentHistory]);

  const stats = useMemo(() => {
    const reactTopics = dataset.topics.filter((t) => t.sourceId === 'react');
    const nodeTopics = dataset.topics.filter((t) => t.sourceId === 'node');

    const totalCount = dataset.topics.length;
    const reactCount = reactTopics.length;
    const nodeCount = nodeTopics.length;

    const validCompletedCount = dataset.topics.filter((t) =>
      completedSet.has(t.id)
    ).length;
    const reactCompletedCount = reactTopics.filter((t) =>
      completedSet.has(t.id)
    ).length;
    const nodeCompletedCount = nodeTopics.filter((t) =>
      completedSet.has(t.id)
    ).length;

    const validBookmarksCount = dataset.topics.filter((t) =>
      bookmarkedSet.has(t.id)
    ).length;

    const progressPercent =
      totalCount > 0 ? Math.round((validCompletedCount / totalCount) * 100) : 0;
    const reactProgressPercent =
      reactCount > 0 ? Math.round((reactCompletedCount / reactCount) * 100) : 0;
    const nodeProgressPercent =
      nodeCount > 0 ? Math.round((nodeCompletedCount / nodeCount) * 100) : 0;

    return {
      totalCount,
      reactCount,
      nodeCount,
      completedCount: validCompletedCount,
      reactCompletedCount,
      nodeCompletedCount,
      bookmarksCount: validBookmarksCount,
      progressPercent,
      reactProgressPercent,
      nodeProgressPercent,
      reactPhasesCount: dataset.phases.filter((p) => p.sourceId === 'react').length,
      nodePhasesCount: dataset.phases.filter((p) => p.sourceId === 'node').length,
    };
  }, [dataset.topics, dataset.phases, completedSet, bookmarkedSet]);

  const recentlyViewedTopics = useMemo(() => {
    const list = Array.isArray(recentHistory) ? recentHistory : [];
    const resolved = [];
    for (const entry of list) {
      if (!entry?.id) continue;
      const topic = dataset.topicMap.get(entry.id);
      if (topic) {
        resolved.push({
          ...topic,
          viewedAt: entry.viewedAt || null,
        });
      }
    }
    return resolved;
  }, [recentHistory, dataset.topicMap]);

  const continueTopic = useMemo(() => {
    if (recentlyViewedTopics.length > 0) {
      const latest = recentlyViewedTopics[0];
      if (!completedSet.has(latest.id)) {
        return { topic: latest, mode: 'resume' };
      }
      // If user completed the last viewed topic, suggest the next incomplete topic after it
      const afterLatest = dataset.topics
        .slice(latest.globalIndex + 1)
        .find((t) => !completedSet.has(t.id));
      if (afterLatest) {
        return { topic: afterLatest, mode: 'next' };
      }
    }

    const firstIncomplete = dataset.topics.find((t) => !completedSet.has(t.id));
    if (firstIncomplete) {
      return {
        topic: firstIncomplete,
        mode: recentlyViewedTopics.length > 0 ? 'next' : 'start',
      };
    }

    if (dataset.topics.length > 0) {
      return {
        topic: recentlyViewedTopics[0] || dataset.topics[0],
        mode: 'review',
      };
    }

    return null;
  }, [recentlyViewedTopics, dataset.topics, completedSet]);

  const value = useMemo(
    () => ({
      ...dataset,
      loading,
      error,
      reload: loadContent,
      theme,
      isDark: theme === 'dark',
      toggleTheme,
      completedSet,
      bookmarkedSet,
      toggleComplete,
      toggleBookmark,
      recordView,
      clearRecentHistory,
      recentlyViewedTopics,
      continueTopic,
      stats,
    }),
    [
      dataset,
      loading,
      error,
      loadContent,
      theme,
      toggleTheme,
      completedSet,
      bookmarkedSet,
      toggleComplete,
      toggleBookmark,
      recordView,
      clearRecentHistory,
      recentlyViewedTopics,
      continueTopic,
      stats,
    ]
  );

  return (
    <LearningContext.Provider value={value}>
      {children}
    </LearningContext.Provider>
  );
}

export function useLearning() {
  const ctx = useContext(LearningContext);
  if (!ctx) {
    throw new Error('useLearning must be used inside a LearningProvider');
  }
  return ctx;
}
