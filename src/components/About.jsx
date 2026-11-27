import { biography, biographyHeading, profile, resume } from '../data/portfolio.js';
import { m } from 'framer-motion';
import Portrait from './Portrait.jsx';
import BirdBackground from './BirdBackground.jsx';

export default function About({ bio, portraitTargetRef, aboutStoryRef, aboutDetailsRef, aboutRunwayRef, aboutStageRef, storyStyle, detailsStyle }) {
  const heading = bio?.heading ?? biographyHeading;
  const paragraphs = bio?.paragraphs ?? biography;
  return (
    <section className="about" id="about" aria-labelledby="about-heading" tabIndex={-1}>
      <div className="about-runway" ref={aboutRunwayRef}>
        <div className="about-stage" ref={aboutStageRef}>
          <BirdBackground stageRef={aboutStageRef} />
          <div className="about-content">
            <div className="about-identity" ref={aboutStoryRef}>
              <m.div className="about-panel-inner" style={storyStyle}>
                <p className="section-label">
                  <span className="section-label-line" aria-hidden="true" />About me
                </p>
                <h2 id="about-heading">
                  <span className="about-heading-line about-greeting">Hi, I’m</span>{' '}
                  <span className="about-heading-line"><span className="about-name-first">{profile.givenName}</span>{' '}<span className="about-name-last">{profile.familyName}.</span></span>
                </h2>
                <div className="about-actions">
                  <p className="about-role">{profile.role}</p>
                  <a className="about-download" href={resume.url} download={resume.fileName}>
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3v12m-4-4 4 4 4-4M5 15v5h14v-5" /></svg>
                    Download CV
                    <span className="about-download-format">PDF</span>
                  </a>
                </div>
              </m.div>
            </div>
            <figure className="about-portrait" aria-hidden="true">
              <div className="about-portrait-anchor" ref={portraitTargetRef}>
                <div className="about-photo-fallback"><Portrait decorative /></div>
              </div>
            </figure>
            <div className="about-story" ref={aboutDetailsRef}>
              <m.div className="about-panel-inner" style={detailsStyle}>
                <h3 className="about-lead">{heading}</h3>
                <div className="about-bio">
                  {paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
                </div>
              </m.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
