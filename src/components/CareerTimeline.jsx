import { useLayoutEffect, useMemo, useRef } from 'react';
import { m, motionValue, useMotionValue, useTransform } from 'framer-motion';
import { career } from '../data/career.js';
import { attachCareerTimeline } from '../lib/careerTimeline.js';
import { careerNodeY } from '../lib/careerRoute.js';
import BirdBackground from './BirdBackground.jsx';

function CareerRoute({ route }) {
  const path = useTransform(route, (value) => value?.path ?? '');
  const light = useTransform(route, (value) => value?.light ?? '');
  const viewBox = useTransform(route, (value) => value?.viewBox ?? '0 0 1 48');
  const headX = useTransform(route, (value) => value?.headX ?? 0);
  const headY = useTransform(route, (value) => value?.headY ?? 0);
  const tailX = useTransform(route, (value) => value?.tailX ?? 0);
  const tailY = useTransform(route, (value) => value?.tailY ?? 0);
  const opacity = useTransform(route, (value) => value ? 1 : 0);
  const lightOpacity = useTransform(route, (value) => value?.lightOpacity ?? 1);

  return (
    <m.svg className="career-route" viewBox={viewBox} preserveAspectRatio="none" aria-hidden="true" style={{ opacity }}>
      <defs>
        <m.linearGradient id="career-travel-light" gradientUnits="userSpaceOnUse" x1={tailX} y1={tailY} x2={headX} y2={headY}>
          <stop stopColor="#3f8b86" stopOpacity="0" /><stop offset=".6" stopColor="#3f8b86" stopOpacity=".65" /><stop offset="1" stopColor="#42a797" />
        </m.linearGradient>
      </defs>
      <m.path className="career-route-base" d={path} />
      <m.g style={{ opacity: lightOpacity }}>
        <m.path className="career-route-aura" d={light} stroke="url(#career-travel-light)" />
        <m.path className="career-route-light" d={light} stroke="url(#career-travel-light)" />
        <m.circle className="career-light-halo" cx={headX} cy={headY} r="7" />
        <m.circle className="career-light-head" cx={headX} cy={headY} r="2.5" />
      </m.g>
    </m.svg>
  );
}

function CareerEntry({ entry, chapter, focus, index }) {
  const nodeOpacity = useTransform(focus, [0, 1], [.24, 1]);
  const nodeScale = useTransform(focus, [0, 1], [.9, 1.08]);
  const copyOpacity = useTransform(focus, [0, 1], [.74, 1]);

  return (
    <li className="career-item" data-chapter={chapter} data-organization={entry.id} style={{ '--career-stop-y': `${careerNodeY(index)}px` }}>
      <m.span className="career-node" aria-hidden="true" style={{ opacity: nodeOpacity, scale: nodeScale }}>
        <m.span className="career-node-glow" style={{ opacity: focus }} />
        <span className="career-diamond"><m.span style={{ opacity: focus }} /></span>
      </m.span>
      <span className="career-connector" aria-hidden="true" />
      <m.div className="career-copy" style={{ opacity: copyOpacity, '--career-focus': focus }}>
        <div className="career-content">
          <div className="career-identity">
            {entry.logo && <span className="career-brand" aria-hidden="true"><img src={entry.logo} alt="" width="96" height="44" loading="lazy" /></span>}
            <div>
              <h4>{entry.organization}</h4>
              <p className="career-period">
                <time dateTime={entry.start}>{entry.start}</time>
                {entry.end && <>–{entry.end === 'Present' ? entry.end : <time dateTime={entry.end}>{entry.end}</time>}</>}
              </p>
            </div>
          </div>
          <p className="career-role">{entry.role}</p>
          {entry.affiliation && <p className="career-affiliation">{entry.affiliation}</p>}
          {(entry.category || entry.note) && (
            <p className="career-meta">
              {entry.category && <span className="career-category">{entry.category}</span>}
              {entry.note && <span className="career-category">{entry.note}</span>}
            </p>
          )}
        </div>
      </m.div>
    </li>
  );
}

export default function CareerTimeline({ scroll, active = true, content }) {
  const rootRef = useRef(null);
  const runwayRef = useRef(null);
  const stageRef = useRef(null);
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const keyboardFlow = useRef(false);
  const chapters = useMemo(() => {
    let index = 0;
    return career.map((chapter) => ({
      ...chapter,
      entries: (content?.[chapter.id] ?? chapter.entries).map((entry) => ({ entry, index: index++, focus: motionValue(0) })),
    })).filter(({ entries }) => entries.length > 0);
  }, [content]);
  const focus = useMemo(() => chapters.flatMap((chapter) => chapter.entries.map((stop) => stop.focus)), [chapters]);
  const x = useMotionValue(0);
  const chapterProgress = useMotionValue(0);
  const route = useMotionValue(null);
  const educationOpacity = useTransform(chapterProgress, [0, .5, 1], [1, 0, 0]);
  const experienceOpacity = useTransform(chapterProgress, [0, .5, 1], [0, 0, 1]);

  useLayoutEffect(() => active && focus.length > 0 ? attachCareerTimeline({
    root: rootRef.current,
    runway: runwayRef.current,
    stage: stageRef.current,
    viewport: viewportRef.current,
    track: trackRef.current,
    items: [...trackRef.current.querySelectorAll('.career-item')],
    keyboardFlow,
    scroll,
    motion: { x, focus, chapter: chapterProgress, route },
  }) : undefined, [active, scroll, x, focus, chapterProgress, route]);

  if (chapters.length === 0) return null;

  return (
    <section className="career" id="journey" ref={rootRef} aria-labelledby="career-heading" tabIndex={-1}>
      <h2 className="sr-only" id="career-heading">{chapters.map(({ title }) => title).join(' & ')}</h2>
      <div className="career-runway" ref={runwayRef}>
        <div className="career-stage" ref={stageRef}>
          <BirdBackground stageRef={stageRef} scene="career" />
          <a className="career-skip" href="#home">Back to home</a>
          <div className="career-current-chapter" aria-hidden="true">
            {chapters.map(({ id, title }) => (
              <m.span key={id} style={{ opacity: id === 'education' ? educationOpacity : experienceOpacity }}>{title}</m.span>
            ))}
          </div>
          <div className="career-window" ref={viewportRef}>
            <m.div className="career-track" ref={trackRef} style={{ x }}>
              <CareerRoute route={route} />
              {chapters.map((chapter) => (
                <div className="career-group" key={chapter.id}>
                  <h3>{chapter.title}</h3>
                  <ol className="career-items" aria-label={chapter.title}>
                    {chapter.entries.map(({ entry, focus, index }) => (
                      <CareerEntry key={entry.id} entry={entry} chapter={chapter.id} focus={focus} index={index} />
                    ))}
                  </ol>
                </div>
              ))}
            </m.div>
          </div>
        </div>
      </div>
    </section>
  );
}
