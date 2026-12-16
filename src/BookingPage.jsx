import { useState } from "react";
import { CONTACT_EMAIL, COVER_IMAGE, CURRENT_ALBUM, Picture, youtubeWatchUrl, RecentlyPlayed, SectionIntro, SiteNav, Footer, resolveFacts } from "./shared";
import pending from "./data/pending.json";
import pressFiles from "./data/press-files.json";
import site from "./data/site.json";

// Copy, quick facts, bios and the hero video live in src/data/site.json (bookingPage). The hero shows the
// Homeland artwork while heroVideo.youtubeId is empty. P2-b (lineupSize) and P2-c (travelRadius) fill their
// quick facts from src/data/pending.json once answered.
const { pitch: PITCH, heroVideo, shortBio: SHORT_BIO, longBio: LONG_BIO } = site.bookingPage;
const QUICK_FACTS = resolveFacts(site.bookingPage.quickFacts);

// Only files that exist in public/press/ at build time are listed (see vite.config.js).
const PRESS_FILES_PRESENT = new Set(__PRESS_FILES_PRESENT__);
const PRESS_DOWNLOADS = pressFiles
  .filter((item) => PRESS_FILES_PRESENT.has(item.file))
  .map((item) => ({ ...item, href: `/press/${item.file}` }));

const EVENT_TYPES = ["Festival", "Casino", "Venue/Bar", "Private Event", "Community/Cultural Event", "Other"];
const BUDGET_LABEL = "Budget or fee range (optional)";

// Loads the YouTube player only after a click; until then it is a thumbnail. It is a link to the video on
// YouTube, so it still works without JavaScript; with JavaScript the click plays the video in place.
function VideoFacade({ videoId, title }) {
  const [isPlaying, setIsPlaying] = useState(false);

  if (isPlaying) {
    return (
      <div className="videoFacade">
        <iframe
          className="embed__frame"
          src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1`}
          title={title}
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        ></iframe>
      </div>
    );
  }

  return (
    <a
      className="videoFacade"
      href={youtubeWatchUrl(videoId)}
      onClick={(event) => {
        event.preventDefault();
        setIsPlaying(true);
      }}
      aria-label={`Play video: ${title}`}
    >
      {/* maxresdefault is the 1280x720 frame; it exists for the current clip but not for every video. */}
      <img src={`https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`} alt="" width="1280" height="720" decoding="async" />
      <span className="videoFacade__play" aria-hidden="true"></span>
    </a>
  );
}

function EpkHeroMedia() {
  if (heroVideo.youtubeId) {
    return (
      <div className="panel panel--wide panel--video">
        <p className="panel__eyebrow">{heroVideo.label}</p>
        <VideoFacade videoId={heroVideo.youtubeId} title={`Turquoise Steel: ${heroVideo.label}`} />
      </div>
    );
  }

  return (
    <figure className="epkHero__poster">
      <Picture {...COVER_IMAGE} sizes="(max-width: 900px) min(100vw - 40px, 440px), 440px" decoding="async" />
      <figcaption className="panel__eyebrow">Current album: {CURRENT_ALBUM.title}</figcaption>
    </figure>
  );
}

function EpkHero() {
  return (
    <section className="section epkHero">
      <div className="container epkHero__layout">
        <div className="epkHero__copy">
          <p className="eyebrow">Booking &amp; press kit</p>
          <h1 className="h2 epkHero__title">Book Turquoise Steel</h1>
          <p className="subtitle">{PITCH}</p>
          <div className="hero__actions">
            <a className="btn btn--primary" href="#inquiry">
              Send a booking inquiry
            </a>
            {PRESS_DOWNLOADS.length ? (
              <a className="btn btn--ghost" href="#press">
                Press kit downloads
              </a>
            ) : null}
          </div>
        </div>

        <EpkHeroMedia />
      </div>
    </section>
  );
}

function QuickFacts() {
  return (
    <section id="facts" className="section section--alt">
      <div className="container">
        <SectionIntro eyebrow="Quick facts" title="At a glance" />
        <dl className="factGrid">
          {QUICK_FACTS.map((fact) => (
            <div key={fact.label} className="factGrid__item">
              <dt className="bookingCard__label">{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function RecentShows() {
  return (
    <section id="recent" className="section">
      <div className="container">
        <SectionIntro eyebrow="Live history" title="Recently played" />
        <div className="panel">
          <RecentlyPlayed heading={null}>
            <a className="btn btn--primary" href="#inquiry">
              Book Turquoise Steel for your event
            </a>
          </RecentlyPlayed>
        </div>
      </div>
    </section>
  );
}

function PressDownloads() {
  if (PRESS_DOWNLOADS.length === 0) {
    return null;
  }

  return (
    <section id="press" className="section section--alt">
      <div className="container">
        <SectionIntro eyebrow="Press" title="Press kit downloads" />
        <ul className="pressList">
          {PRESS_DOWNLOADS.map((file) => (
            <li key={file.file} className="pressList__item">
              <span className="pressList__label">
                {file.label} <span className="pressList__format">{file.format}</span>
              </span>
              <a className="btn btn--small btn--ghost" href={file.href} download>
                Download
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Bio() {
  return (
    <section id="bio" className="section">
      <div className="container">
        <SectionIntro eyebrow="Bio" title="About Turquoise Steel" />
        <div className="grid grid--booking">
          <article className="panel">
            <h3 className="h3">Long bio</h3>
            {LONG_BIO.map((paragraph) => (
              <p key={paragraph.slice(0, 24)} className="p bio__text">
                {paragraph}
              </p>
            ))}
          </article>
          <article className="panel panel--tinted">
            <h3 className="h3">Short bio</h3>
            <p className="p bio__text">{SHORT_BIO}</p>
          </article>
        </div>
      </div>
    </section>
  );
}

// P2-a: free text until the band's ranges are set in src/data/pending.json (budgetRanges).
function BudgetField() {
  const ranges = Array.isArray(pending.budgetRanges) ? pending.budgetRanges : [];

  if (ranges.length === 0) {
    return (
      <div className="field">
        <label htmlFor="bookingBudget">{BUDGET_LABEL}</label>
        <input id="bookingBudget" name="budget" type="text" />
      </div>
    );
  }

  return (
    <div className="field">
      <label htmlFor="bookingBudget">{BUDGET_LABEL}</label>
      <select id="bookingBudget" name="budget" defaultValue="">
        <option value="">Choose a range</option>
        {[...ranges, "Prefer to discuss"].map((range) => (
          <option key={range} value={range}>
            {range}
          </option>
        ))}
      </select>
    </div>
  );
}

function InquiryForm() {
  return (
    <section id="inquiry" className="section section--alt">
      <div className="container">
        <SectionIntro
          eyebrow="Booking inquiry"
          title="Tell us about your event"
          description="Share the basics and the band will follow up about availability, routing, and technical details."
        />

        <div className="grid grid--contact grid--start">
          <article className="panel">
            <form
              className="form form--booking"
              name="booking"
              method="post"
              action="/booking/thanks/"
              data-netlify="true"
              netlify-honeypot="bot-field"
            >
              <input type="hidden" name="form-name" value="booking" />
              <p className="sr-only" hidden>
                <label htmlFor="bookingBotField">Do not fill this out</label>
                <input id="bookingBotField" name="bot-field" type="text" tabIndex="-1" autoComplete="off" />
              </p>

              <div className="field">
                <label htmlFor="bookingName">Name</label>
                <input id="bookingName" name="name" type="text" autoComplete="name" required />
              </div>

              <div className="field">
                <label htmlFor="bookingOrg">Organization</label>
                <input id="bookingOrg" name="organization" type="text" autoComplete="organization" />
              </div>

              <div className="field">
                <label htmlFor="bookingEventType">Event type</label>
                <select id="bookingEventType" name="event-type" required defaultValue="">
                  <option value="" disabled>
                    Choose one
                  </option>
                  {EVENT_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="bookingDates">Preferred date(s)</label>
                <input id="bookingDates" name="preferred-dates" type="text" placeholder="e.g. June 12 or June 12-14" />
              </div>

              <div className="field">
                <label htmlFor="bookingCityVenue">City and venue</label>
                <input id="bookingCityVenue" name="city-venue" type="text" />
              </div>

              <div className="field">
                <label htmlFor="bookingAudience">Expected audience size</label>
                <input id="bookingAudience" name="audience-size" type="text" inputMode="numeric" />
              </div>

              <BudgetField />

              <div className="field">
                <label htmlFor="bookingEmail">Email</label>
                <input id="bookingEmail" name="email" type="email" inputMode="email" autoComplete="email" required />
              </div>

              <div className="field">
                <label htmlFor="bookingPhone">Phone</label>
                <input id="bookingPhone" name="phone" type="tel" inputMode="tel" autoComplete="tel" />
              </div>

              <div className="field field--full">
                <label htmlFor="bookingMessage">Message</label>
                <textarea id="bookingMessage" name="message" rows="5"></textarea>
              </div>

              <div className="field--full">
                <button className="btn btn--primary" type="submit">
                  Send booking inquiry
                </button>
              </div>
            </form>
          </article>

          <aside className="panel panel--tinted contactCard">
            <p className="panel__eyebrow">Prefer email?</p>
            <h3 className="h3">Write to the band directly.</h3>
            <p className="p p--muted">
              <a className="link" href={`mailto:${CONTACT_EMAIL}`}>
                {CONTACT_EMAIL}
              </a>
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}

function BookingPage() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <SiteNav />

      <main id="main">
        <EpkHero />
        <QuickFacts />
        <RecentShows />
        <PressDownloads />
        <Bio />
        <InquiryForm />
      </main>

      <Footer />
    </>
  );
}

export default BookingPage;
