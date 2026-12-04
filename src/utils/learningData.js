const DIFFICULTIES = ['Beginner', 'Intermediate', 'Advanced'];

function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

function normalizeExplicitDifficulty(rawValue) {
  if (typeof rawValue !== 'string') return null;
  const trimmed = rawValue.trim().toLowerCase();
  if (trimmed === 'beginner') return 'Beginner';
  if (trimmed === 'intermediate') return 'Intermediate';
  if (trimmed === 'advanced') return 'Advanced';
  return null;
}

function deriveDifficultyFromPhase(phaseIndex, totalPhases) {
  if (totalPhases <= 1) return 'Beginner';
  const ratio = phaseIndex / totalPhases;
  if (ratio < 0.34) return 'Beginner';
  if (ratio < 0.68) return 'Intermediate';
  return 'Advanced';
}

function buildPhaseTitle(sourceLabel, sectionTechnology, phaseNumber, topics) {
  const cleanTech = typeof sectionTechnology === 'string' ? sectionTechnology.trim() : '';

  if (cleanTech && cleanTech.toLowerCase() !== sourceLabel.toLowerCase()) {
    const prefix = `${sourceLabel} - `;
    const subtitle = cleanTech.startsWith(prefix)
      ? cleanTech.slice(prefix.length)
      : cleanTech;
    return {
      title: `Phase ${phaseNumber}: ${subtitle}`,
      subtitle: `${topics.length} ${topics.length === 1 ? 'topic' : 'topics'}`,
    };
  }

  const previewTitles = topics
    .slice(0, 3)
    .map((t) => t.title)
    .filter(Boolean);

  return {
    title: `Phase ${phaseNumber}: ${sourceLabel} Foundations & Core`,
    subtitle:
      previewTitles.length > 0
        ? `${previewTitles.join(' · ')}${topics.length > 3 ? ` (+${topics.length - 3} more)` : ''}`
        : `${topics.length} ${topics.length === 1 ? 'topic' : 'topics'}`,
  };
}

/**
 * Normalizes an array of curriculum JSON sources into uniform phases and topics.
 * Preserves existing fields safely without assuming missing keys.
 */
export function normalizeLearningDatasets(sources) {
  const phases = [];
  const topics = [];
  const topicMap = new Map();

  if (!Array.isArray(sources)) {
    return {
      phases,
      topics,
      topicMap,
      difficulties: DIFFICULTIES,
    };
  }

  for (const source of sources) {
    if (!source || typeof source !== 'object') continue;
    const { id: sourceId, label: sourceLabel, data } = source;
    if (!sourceId || !sourceLabel) continue;
    const sections = Array.isArray(data) ? data : [];
    const totalSections = sections.length;

    sections.forEach((section, sectionIdx) => {
      if (!section || typeof section !== 'object') return;

      const phaseNumber = sectionIdx + 1;
      const sectionTechnology =
        typeof section.technology === 'string' && section.technology.trim()
          ? section.technology.trim()
          : sourceLabel;
      const rawTopics = Array.isArray(section.topics) ? section.topics : [];
      const additionalNotes = Array.isArray(section.additionalNotes)
        ? section.additionalNotes.filter((note) => typeof note === 'string' && note.trim())
        : [];

      const phaseId = `${sourceId}-phase-${phaseNumber}`;
      const phaseTopics = [];

      const sectionExplicitDifficulty = normalizeExplicitDifficulty(
        section.difficulty || section.level
      );
      const fallbackDifficulty = deriveDifficultyFromPhase(sectionIdx, totalSections);

      rawTopics.forEach((rawTopic, topicIdx) => {
        if (!rawTopic || typeof rawTopic !== 'object') return;

        const title =
          typeof rawTopic.title === 'string' && rawTopic.title.trim()
            ? rawTopic.title.trim()
            : `Untitled Topic ${topicIdx + 1}`;
        const explanation =
          typeof rawTopic.explanation === 'string' ? rawTopic.explanation : '';
        const example =
          typeof rawTopic.example === 'string' ? rawTopic.example : '';
        const code = typeof rawTopic.code === 'string' ? rawTopic.code : '';
        const keyPoints = Array.isArray(rawTopic.keyPoints)
          ? rawTopic.keyPoints.filter((kp) => typeof kp === 'string' && kp.trim())
          : [];
        const oneLineRevision =
          typeof rawTopic.oneLineRevision === 'string' ? rawTopic.oneLineRevision : '';

        const explicitDifficulty =
          normalizeExplicitDifficulty(rawTopic.difficulty || rawTopic.level) ||
          sectionExplicitDifficulty;
        const difficulty = explicitDifficulty || fallbackDifficulty;

        const slug = slugify(title) || `topic-${topicIdx + 1}`;
        const id = `${sourceId}-p${phaseNumber}-t${topicIdx + 1}-${slug}`;

        const searchText = [
          title,
          sourceLabel,
          sectionTechnology,
          difficulty,
          oneLineRevision,
          explanation,
          example,
          keyPoints.join(' '),
        ]
          .join(' ')
          .toLowerCase();

        const normalizedTopic = {
          id,
          sourceId,
          technology: sourceLabel,
          sectionTechnology,
          phaseId,
          phaseNumber,
          topicNumber: topicIdx + 1,
          globalIndex: topics.length,
          title,
          explanation,
          example,
          code,
          hasCode: Boolean(code.trim()),
          keyPoints,
          oneLineRevision,
          difficulty,
          hasExplicitDifficulty: Boolean(explicitDifficulty),
          searchText,
        };

        phaseTopics.push(normalizedTopic);
        topics.push(normalizedTopic);
        topicMap.set(id, normalizedTopic);
      });

      const phaseMeta = buildPhaseTitle(
        sourceLabel,
        sectionTechnology,
        phaseNumber,
        phaseTopics
      );

      // Build cleaner phase title using first topic when section.technology matches sourceLabel
      const displayTitle =
        sectionTechnology.toLowerCase() !== sourceLabel.toLowerCase()
          ? phaseMeta.title
          : phaseTopics.length > 0
            ? `Phase ${phaseNumber}: ${phaseTopics[0].title}`
            : `Phase ${phaseNumber}`;

      const phaseDifficulty =
        sectionExplicitDifficulty || fallbackDifficulty;

      phases.push({
        id: phaseId,
        sourceId,
        technology: sourceLabel,
        sectionTechnology,
        phaseNumber,
        title: displayTitle,
        subtitle: phaseMeta.subtitle,
        difficulty: phaseDifficulty,
        topics: phaseTopics,
        additionalNotes,
      });
    });
  }

  return {
    phases,
    topics,
    topicMap,
    difficulties: DIFFICULTIES,
  };
}
