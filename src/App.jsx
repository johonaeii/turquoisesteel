import { useEffect, useState } from "react";
import site from "./data/site.json";
import {
  ARTIST_SPOTIFY_URL,
  APPLE_MUSIC_URL,
  YOUTUBE_CHANNEL_URL,
  CONTACT_EMAIL,
  CURRENT_ALBUM,
  LATEST_RELEASE,
  RELEASES,
  formatShowDate,
  BOOKING_HREF,
  SOCIAL_LINKS,
  BANDSINTOWN_URL,
  formatDateRange,
  COVER_IMAGE,
  LOGO_WEBP,
  LOGO_SMALL,
  Picture,
  RecentlyPlayed,
  SectionIntro,
  SiteNav,
  Footer,
  fetchBandsintownEvents,
  resolveFacts,
  youtubeWatchUrl
} from "./shared";

const { hero, music, video, homeBooking } = site;

const RELEASES_PREVIEW_LIMIT = 4;

// The current album and the latest release come from src/data/releases.json; the rest is site.json copy.
const SNAPSHOT_FACTS = [
  { label: "Current album", value: CURRENT_ALBUM.title },
  { label: "Latest release", value: LATEST_RELEASE.title },
  ...hero.snapshot.facts
];
const ALBUM_TAGS = [`Released ${formatShowDate(CURRENT_ALBUM.date)}`, ...music.feature.tags];

function ReleaseList() {
  return (
    <div className="recentShows">
      <h3 className="h3">Releases</h3>
      <ul className="shows" aria-label="Turquoise Steel releases, newest first">
        {RELEASES.slice(0, RELEASES_PREVIEW_LIMIT).map((release) => (
          <li key={`${release.date}-${release.title}`} className="show">
            <div className="show__dateBlock">
              <span className="show__date">{formatShowDate(release.date)}</span>
              <span className="show__location">
                {release.type}
                {release.tracks ? `, ${release.tracks} tracks` : ""}
              </span>
            </div>

            <div className="show__details">
              <span className="show__venue">{release.title}</span>
              {release === LATEST_RELEASE ? <span className="show__meta">Latest release</span> : null}
            </div>

            <div className="show__right">
              <a
                className="btn btn--small btn--ghost"
                href={release.links.spotify || release.links.appleMusic}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${release.title} on ${release.links.spotify ? "Spotify" : "Apple Music"}`}
              >
                {release.links.spotify ? "Spotify" : "Apple Music"}
              </a>
            </div>
          </li>
        ))}
      </ul>

      <div className="panel__actions">
        <a className="btn btn--secondary" href={ARTIST_SPOTIFY_URL} target="_blank" rel="noopener noreferrer">
          All releases on Spotify
        </a>
        <a className="btn btn--ghost" href={APPLE_MUSIC_URL} target="_blank" rel="noopener noreferrer">
          All releases on Apple Music
        </a>
      </div>
    </div>
  );
}

// Third-party players load only in the browser. The pre-rendered HTML carries a plain link in the same
// box (same classes, so the same size), and the iframe replaces it right after hydration.
function EmbedFrame({ href, linkLabel, className, ...iframeProps }) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return (
      <a className={`${className} embed__link`} href={href} target="_blank" rel="noopener noreferrer">
        {linkLabel}
      </a>
    );
  }

  return <iframe className={className} {...iframeProps}></iframe>;
}

function normalizeBandsintownEvent(event) {
  const startDate = event.festival_start_date || event.starts_at || event.datetime;
  const endDate = event.festival_end_date || event.ends_at || startDate;
  const offer = event.offers?.find((item) => item.status === "available") || event.offers?.[0];

  return {
    id: event.id,
    date: formatDateRange(startDate, endDate),
    venue: event.title || event.venue?.name || "Turquoise Steel live",
    location: event.venue?.location || [event.venue?.city, event.venue?.region].filter(Boolean).join(", "),
    tickets: offer?.url || event.url || BANDSINTOWN_URL,
    cta: offer?.type || "Details"
  };
}

const SHOWS_PREVIEW_LIMIT = 6;

// Starts empty (the Recently played view) and only changes if Bandsintown returns upcoming dates.
function useUpcomingShows() {
  const [shows, setShows] = useState([]);

  useEffect(() => {
    const controller = new AbortController();

    fetchBandsintownEvents("upcoming", controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setShows(data.map(normalizeBandsintownEvent));
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          console.error("Unable to load Bandsintown tour dates", error);
        }
      });

    return () => controller.abort();
  }, []);

  return shows;
}

function UpcomingShows({ shows }) {
  return (
    <div className="recentShows">
      <h3 className="h3">Upcoming shows</h3>
      <ul className="shows" aria-label="Official Bandsintown show dates">
        {shows.map((show) => (
          <li key={show.id} className="show">
            <div className="show__dateBlock">
              <span className="show__date">{show.date}</span>
              <span className="show__location">{show.location}</span>
            </div>

            <div className="show__details">
              <span className="show__venue">{show.venue}</span>
            </div>

            <div className="show__right">
              <a className="btn btn--small btn--ghost" href={show.tickets} target="_blank" rel="noopener noreferrer">
                {show.cta}
              </a>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function HeroSection() {
  return (
    <section id="top" className="hero">
      <div className="hero__sky" aria-hidden="true"></div>
      <div className="hero__horizon" aria-hidden="true"></div>
      <div className="hero__dust" aria-hidden="true"></div>

      <div className="container hero__content">
        <div className="hero__layout">
          <div className="hero__copy">
            <p className="kicker">{hero.kicker}</p>
            <p className="hero__stamp">{hero.stamp}</p>
            <h1 className="title">
              <span>Turquoise</span>{" "}
              <span>Steel</span>
            </h1>
            <p className="subtitle">{hero.subtitle}</p>

            <div className="hero__actions">
              <a className="btn btn--primary" href="#music">
                Hear Homeland
              </a>
              <a className="btn btn--ghost" href="#shows">
                See shows
              </a>
            </div>

            <ul className="hero__pills" aria-label="Band highlights">
              {hero.pills.map((pill) => (
                <li key={pill.label} className="hero__pill">
                  <span className="hero__pillLabel">{pill.label}</span>
                  <strong>{pill.value}</strong>
                </li>
              ))}
            </ul>

            <div className="hero__release" role="note">
              <p className="hero__releaseLabel">{hero.release.label}</p>
              <div className="hero__releaseRow">
                <div>
                  <p className="hero__releaseTitle">{hero.release.title}</p>
                  <p className="p p--muted">{hero.release.text}</p>
                </div>
                <a className="link link--arrow" href={ARTIST_SPOTIFY_URL} target="_blank" rel="noopener noreferrer">
                  Open artist page
                </a>
              </div>
            </div>
          </div>

          <div className="hero__stack">
            <figure className="posterCard">
              <div className="posterCard__frame">
                <Picture
                  {...COVER_IMAGE}
                  sizes="(max-width: 900px) min(100vw, 720px), 420px"
                  className="posterCard__image"
                  loading="eager"
                  fetchpriority="high"
                  decoding="async"
                />
              </div>
              <figcaption className="posterCard__meta">
                <p className="panel__eyebrow">{hero.poster.eyebrow}</p>
                <p className="posterCard__stamp">{hero.poster.stamp}</p>
                <h2 className="h3">{hero.poster.title}</h2>
                <p className="p p--muted">{hero.poster.text}</p>
              </figcaption>
            </figure>

            <article className="crestCard">
              <div className="crestCard__mark">
                <Picture
                  webp={LOGO_WEBP}
                  src={LOGO_SMALL}
                  alt="Turquoise Steel emblem with crossed hammers and feathers."
                  className="crestCard__logo"
                  width="512"
                  height="512"
                  decoding="async"
                />
              </div>
              <div className="crestCard__body">
                <p className="panel__eyebrow">{hero.snapshot.eyebrow}</p>
                <p className="crestCard__stamp">{hero.snapshot.stamp}</p>
                <div className="hero__facts">
                  {SNAPSHOT_FACTS.map((fact) => (
                    <div key={fact.label} className="statCard">
                      <span className="statCard__label">{fact.label}</span>
                      <strong className="statCard__value">{fact.value}</strong>
                    </div>
                  ))}
                </div>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}

function MusicSection() {
  return (
    <section id="music" className="section">
      <div className="container">
        <SectionIntro
          eyebrow="Listen"
          title="Listen to the latest from Turquoise Steel"
          description="Start with Homeland and the songs shaping the current live set."
        />

        <article className="panel panel--feature musicFeature">
          <div className="musicFeature__art">
            <div className="musicFeature__poster">
              <Picture
                {...COVER_IMAGE}
                sizes="(max-width: 900px) 420px, 360px"
                alt="Homeland album cover by Turquoise Steel."
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="musicFeature__detail">
              <Picture
                webp="/images/background-440.webp"
                src="/images/background.jpg"
                alt="Close-up of a guitar with turquoise and silver jewelry."
                width="1440"
                height="1920"
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>

          <div className="musicFeature__body">
            <p className="panel__eyebrow">{music.feature.eyebrow}</p>
            <p className="posterCard__stamp">{music.feature.stamp}</p>
            <h3 className="h3">{music.feature.title}</h3>
            <p className="p p--muted">{music.feature.text}</p>

            <div className="tagRow">
              {ALBUM_TAGS.map((tag) => (
                <span key={tag} className="tag">
                  {tag}
                </span>
              ))}
            </div>

            <div className="panel__actions">
              <a className="btn btn--primary" href={ARTIST_SPOTIFY_URL} target="_blank" rel="noopener noreferrer">
                Stream the catalog
              </a>
              <a className="btn btn--ghost" href="#subscribe">
                Join the release trail
              </a>
            </div>
          </div>
        </article>

        <div className="grid grid--2 trackGrid">
          {music.featuredTracks.map((track, index) => (
            <article key={track.title} className={`panel${index === 1 ? " panel--tinted" : ""}`}>
              <p className="panel__eyebrow">{track.eyebrow}</p>
              <h3 className="h3">{track.title}</h3>
              <p className="p p--muted">{track.description}</p>

              <div className="embed">
                <EmbedFrame
                  href={track.spotifyTrack}
                  linkLabel={`Listen to ${track.title} on Spotify`}
                  className="embed__frame embed__frame--spotify"
                  title={`Spotify embed for ${track.title}`}
                  src={`${track.spotifyTrack.replace("/track/", "/embed/track/")}?utm_source=generator`}
                  frameBorder="0"
                  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                  loading="lazy"
                />
              </div>

              <div className="panel__actions">
                {track.links.map((link, linkIndex) => (
                  <a
                    key={link.label}
                    className={`btn ${linkIndex === 0 ? "btn--secondary" : "btn--ghost"}`}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            </article>
          ))}
        </div>

        <article className="panel releasesPanel">
          <ReleaseList />
        </article>
      </div>
    </section>
  );
}

function VideoSection() {
  return (
    <section id="video" className="section section--alt">
      <div className="container">
        {/* One row per clip in site.json: copy on the left, player on the right; the first row is the main clip. */}
        {video.clips.map((clip, index) => (
          <div key={clip.youtubeId} className="videoShell">
            <div className="videoShell__copy">
              {index === 0 ? (
                <SectionIntro
                  eyebrow="Watch"
                  title="Watch Turquoise Steel live"
                  description="Get a feel for the band&apos;s musicianship and stage presence before the next show."
                />
              ) : null}

              <div className="panel panel--soft">
                <p className="panel__eyebrow">{clip.eyebrow}</p>
                <h3 className="h3">{clip.title}</h3>
                <p className="p p--muted">{clip.text}</p>

                {index === 0 ? (
                  <div className="panel__actions">
                    <a className="btn btn--secondary" href={YOUTUBE_CHANNEL_URL} target="_blank" rel="noopener noreferrer">
                      More videos on YouTube
                    </a>
                  </div>
                ) : null}
              </div>
            </div>

            <article className="panel panel--wide panel--video">
              <div className="embed embed--video">
                <EmbedFrame
                  href={youtubeWatchUrl(clip.youtubeId)}
                  linkLabel={`Watch “${clip.title}” on YouTube`}
                  className="embed__frame"
                  src={`https://www.youtube.com/embed/${clip.youtubeId}`}
                  title={clip.title}
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  loading="lazy"
                  allowFullScreen
                />
              </div>
            </article>
          </div>
        ))}
      </div>
    </section>
  );
}

function ShowsSection() {
  const upcoming = useUpcomingShows();
  const hasUpcoming = upcoming.length > 0;

  return (
    <section id="shows" className="section">
      <div className="container">
        <SectionIntro
          eyebrow="Shows"
          title="See Turquoise Steel live across the Southwest"
          description={
            hasUpcoming
              ? "Catch the next show and head straight to the official ticket page for each date."
              : "Recent stages, plus where to follow new dates as they're announced."
          }
        />

        <div className="grid grid--shows">
          <div className="panel showsPanel">
            {hasUpcoming ? (
              <>
                <UpcomingShows shows={upcoming} />
                <RecentlyPlayed limit={SHOWS_PREVIEW_LIMIT} />
              </>
            ) : (
              <RecentlyPlayed limit={SHOWS_PREVIEW_LIMIT}>
                <a className="btn btn--primary" href={BOOKING_HREF}>
                  Book Turquoise Steel
                </a>
                <a className="btn btn--ghost" href={BANDSINTOWN_URL} target="_blank" rel="noopener noreferrer">
                  Track on Bandsintown
                </a>
              </RecentlyPlayed>
            )}
          </div>

          {hasUpcoming ? (
            <aside className="panel panel--accent showsAside">
              <p className="panel__eyebrow">Need more dates?</p>
              <h3 className="h3">Follow new dates or book Turquoise Steel.</h3>
              <p className="p p--muted">
                Follow on Bandsintown for show reminders and official tickets as new dates are announced.
              </p>

              <div className="panel__actions">
                <a className="btn btn--ghost" href={BANDSINTOWN_URL} target="_blank" rel="noopener noreferrer">
                  Track on Bandsintown
                </a>
                <a className="btn btn--primary" href={BOOKING_HREF}>
                  Book Turquoise Steel
                </a>
              </div>
            </aside>
          ) : (
            <aside className="panel panel--accent showsAside">
              <p className="panel__eyebrow">Next dates</p>
              <h3 className="h3">Get new dates by email.</h3>
              <p className="p p--muted">Show announcements and new music from Turquoise Steel.</p>

              <div className="panel__actions">
                <a className="btn btn--secondary" href="#subscribe">
                  Get updates
                </a>
              </div>
            </aside>
          )}
        </div>
      </div>
    </section>
  );
}

function BookingSection() {
  return (
    <section id="booking" className="section section--alt">
      <div className="container">
        <SectionIntro
          eyebrow="Booking"
          title="Book Turquoise Steel for your next show or event"
          description="Available for festivals, listening rooms, community stages, private events, and special programs."
        />

        <div className="grid grid--booking">
          <article className="panel">
            <p className="panel__eyebrow">Why promoters reach out</p>
            <h3 className="h3">A live show grounded in musicianship, family chemistry, and Southwest identity.</h3>
            <ul className="featureList">
              {homeBooking.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </article>

          <article className="panel panel--bronze bookingCard">
            <p className="panel__eyebrow">Quick facts</p>
            <div className="bookingCard__grid">
              {resolveFacts(homeBooking.facts).map((fact) => (
                <div key={fact.label}>
                  <span className="bookingCard__label">{fact.label}</span>
                  <strong>{fact.value}</strong>
                </div>
              ))}
            </div>

            <div className="panel__actions">
              <a className="btn btn--primary" href={BOOKING_HREF}>
                Book the band
              </a>
              <a className="btn btn--ghost" href={`mailto:${CONTACT_EMAIL}`}>
                Email directly
              </a>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

function SubscribeSection() {
  return (
    <section id="subscribe" className="section section--cta">
      <div className="container">
        <div className="cta">
          <div className="cta__copy">
            <div className="cta__crest" aria-hidden="true">
              <Picture
                webp={LOGO_WEBP}
                src={LOGO_SMALL}
                alt=""
                width="512"
                height="512"
                loading="lazy"
                decoding="async"
              />
            </div>

            <div>
              <p className="eyebrow">Stay on the trail</p>
              <h2 className="h2">Get show announcements, new music, and band updates.</h2>
              <p className="p p--muted">Low-noise updates sent directly from Turquoise Steel.</p>
            </div>
          </div>

          <form
            className="cta__form"
            name="newsletter"
            method="post"
            action="/newsletter/thanks/"
            data-netlify="true"
            netlify-honeypot="bot-field"
          >
            <input type="hidden" name="form-name" value="newsletter" />
            <p className="sr-only" hidden>
              <label htmlFor="newsletterBotField">Do not fill this out</label>
              <input id="newsletterBotField" name="bot-field" type="text" tabIndex="-1" autoComplete="off" />
            </p>
            <label className="sr-only" htmlFor="newsletterEmail">
              Email
            </label>
            <input
              id="newsletterEmail"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="you@example.com"
              required
            />
            <button className="btn btn--primary" type="submit">
              Subscribe
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

function ContactSection() {
  return (
    <section id="contact" className="section">
      <div className="container">
        <SectionIntro
          eyebrow="Contact"
          title="Contact Turquoise Steel directly"
          description="For booking requests, collaborations, or questions about the music, send a note and the band will follow up."
        />

        <div className="grid grid--contact">
          <article className="panel">
            <p className="panel__eyebrow">Send a message</p>
            <form
              className="form"
              name="contact"
              method="post"
              action="/contact/thanks/"
              data-netlify="true"
              netlify-honeypot="bot-field"
            >
              <input type="hidden" name="form-name" value="contact" />
              <p className="sr-only" hidden>
                <label htmlFor="contactBotField">Do not fill this out</label>
                <input id="contactBotField" name="bot-field" type="text" tabIndex="-1" autoComplete="off" />
              </p>

              <div className="field">
                <label htmlFor="name">Name</label>
                <input id="name" name="name" type="text" autoComplete="name" required />
              </div>

              <div className="field">
                <label htmlFor="email">Email</label>
                <input id="email" name="email" type="email" inputMode="email" autoComplete="email" required />
              </div>

              <div className="field">
                <label htmlFor="message">Message</label>
                <textarea id="message" name="message" rows="6" required></textarea>
              </div>

              <button className="btn btn--secondary" type="submit">
                Send message
              </button>
            </form>
          </article>

          <aside className="panel panel--tinted contactCard">
            <p className="panel__eyebrow">Direct contact</p>
            <h3 className="h3">Booking, press, and general inquiries.</h3>
            <p className="p p--muted">
              Email:{" "}
              <a className="link" href={`mailto:${CONTACT_EMAIL}`}>
                {CONTACT_EMAIL}
              </a>
            </p>

            <div className="divider"></div>

            <div className="contactCard__stack">
              <div>
                <p className="contactCard__label">Best for</p>
                <p className="p p--muted">Booking holds, event logistics, media requests, and questions about the music.</p>
              </div>
              <div>
                <p className="contactCard__label">Follow along</p>
                <ul className="social">
                  {SOCIAL_LINKS.map((social) => (
                    <li key={social.label}>
                      <a className="link link--arrow" href={social.href} target="_blank" rel="noopener noreferrer">
                        {social.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

function App() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <SiteNav />

      <main id="main">
        <HeroSection />
        <MusicSection />
        <VideoSection />
        <ShowsSection />
        <BookingSection />
        <SubscribeSection />
        <ContactSection />
      </main>

      <Footer />
    </>
  );
}

export default App;
