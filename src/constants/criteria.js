import PhCalendarBlank from '~icons/ph/calendar-blank-bold';
import PhFolder from '~icons/ph/folder-simple-fill';
import PhGlobe from '~icons/ph/globe-simple-bold';
import PhHash from '~icons/ph/hash-bold';
import PhIdentificationBadge from '~icons/ph/identification-badge-bold';
import PhMagnifyingGlass from '~icons/ph/magnifying-glass-bold';
import PhTextAa from '~icons/ph/text-aa-bold';

export const CRITERIA = {
  tag: { icon: PhHash, color: 'text-criterion-tag', tooltip: 'Filter by tag' },
  domain: { icon: PhGlobe, color: 'text-criterion-domain', tooltip: 'Filter by website' },
  keyword: { icon: PhTextAa, color: 'text-criterion-keyword', tooltip: 'Filter by keywords' },
  folder: { icon: PhFolder, color: 'text-criterion-folder', tooltip: 'Filter by folder' },
  dateAdded: { icon: PhCalendarBlank, color: 'text-criterion-date', tooltip: 'Filter by date' },
  id: { icon: PhIdentificationBadge, color: 'text-criterion-id', tooltip: 'Filter by id' },
  term: { icon: PhMagnifyingGlass, color: 'text-criterion-text', tooltip: 'Search by text' },
};

export const getCriterion = (key) => CRITERIA[key] ?? CRITERIA.term;
