import { useEffect, useRef, useState } from 'react'
import './architecture-film.css'

const FILM = '/assets/videos/noma-atelier.mp4'
const POSTER = '/assets/videos/noma-atelier-poster.jpg'

export function ArchitectureFilm() {
  const [started, setStarted] = useState(false)
  const [failed, setFailed] = useState(false)
  const videoRef = useRef(null)

  useEffect(() => {
    if (started) videoRef.current?.focus({ preventScroll: true })
  }, [started])

  return (
    <section className="architecture-film" aria-labelledby="architecture-film-title">
      <div className="architecture-film__inner">
        <header className="architecture-film__heading">
          <h2 id="architecture-film-title">
            Architecture <em>in motion.</em>
          </h2>
          <p>Architectural film · 10 sec</p>
        </header>

        <figure className="architecture-film__figure">
          <div className="architecture-film__frame">
            {!started ? (
              <button
                type="button"
                className="architecture-film__trigger"
                aria-label="Play the NŌMA atelier architectural film"
                onClick={() => setStarted(true)}
              >
                <img
                  src={POSTER}
                  alt=""
                  width="1500"
                  height="1000"
                  loading="lazy"
                  decoding="async"
                />
                <span className="architecture-film__play" aria-hidden="true">
                  <span className="architecture-film__play-icon" />
                  <span>Play film</span>
                </span>
              </button>
            ) : (
              <video
                ref={videoRef}
                tabIndex={0}
                className="architecture-film__video"
                poster={POSTER}
                src={FILM}
                width="1500"
                height="1000"
                controls
                autoPlay
                muted
                playsInline
                preload="metadata"
                aria-label="NŌMA atelier — silent architectural film"
                onError={() => setFailed(true)}
              >
                Your browser does not support embedded video.
              </video>
            )}
          </div>
          {failed && (
            <p className="architecture-film__error" role="status">
              The film could not be played here. <a href={FILM}>Open the MP4</a>.
            </p>
          )}
          <figcaption className="architecture-film__caption">
            <span>The NŌMA atelier</span>
            <span>Original 3D visualization · Blender</span>
          </figcaption>
        </figure>
      </div>
    </section>
  )
}
