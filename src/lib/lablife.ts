/** Lab life photos from src/data/lab-life.yaml. */
import { parse } from 'yaml';
import raw from '../data/lab-life.yaml?raw';
import { templateMode } from './site';

export interface LabPhoto { src?: string; alt: string; caption?: string; date?: string; wide?: boolean }
const data = (parse(raw) ?? {}) as { intro?: string; photos?: LabPhoto[] | null };

export const labLifeIntro = data.intro ?? '';
/** In release mode only photos with a file are shown. */
export const labLifePhotos: LabPhoto[] = (data.photos ?? []).filter((p) => templateMode || !!p.src);
/** Links to the Lab life page are shown only once it has photos (always in template mode). */
export const showLabLife = templateMode || labLifePhotos.length > 0;
