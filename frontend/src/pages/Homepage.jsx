import { useEffect, useState } from 'react';

const FLIGHTS_API_BASE_URL = 'https://sweetamalia-github-io.onrender.com';

export default function HomePage() {
  const [flightStatus, setFlightStatus] = useState('Flights are loading...');
  const [flights, setFlights] = useState([]);
  const [flightError, setFlightError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function loadFlights() {
      setFlightStatus('Flights are loading...');
      setFlightError('');
      try {
        const response = await fetch(`${FLIGHTS_API_BASE_URL}/api/flights`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`Backend gave status ${response.status}`);
        }

        const data = await response.json();
        const departures = (data.flights ?? []).slice(0, 2);

        if (departures.length === 0) {
          setFlightStatus('No actual departing flights found.');
          setFlights([]);
          return;
        }

        setFlights(departures);
        setFlightStatus(`Departing flights (${departures.length}):`);
      } catch (error) {
        if (error.name !== 'AbortError') {
          setFlightStatus('Error while loading flights.');
          setFlightError(error.message);
        }
      }
    }

    loadFlights();
    return () => controller.abort();
  }, []);

  return (
    <>
      <section className="introduction">
        <h1>Welcome to my Portfolio</h1>
        <article>
          <div className="introduction-text">
            <h2>Hi, I&apos;m Ling!</h2>
            <p>
              I&apos;m a passionate web developer and designer. I&apos;m a second-year HBO-ICT
              Software Engineering student at The Hague University of Applied Sciences, with a
              strong interest in technology and creative problem-solving. I enjoy learning,
              experimenting, and building projects that combine technology and creativity. This
              is my personal portfolio where I showcase my projects and blogs.
            </p>
          </div>

          <section id="vluchten">
            <img
              className="intro-img"
              src="/airplane.jpg"
              alt="Airplane window view with sunlight in background"
            />
            <h2>&#9992; Departing flights</h2>
            <p id="flight-status">{flightStatus}</p>
            <div id="flight-list">
              {flightError && <p>{flightError}</p>}
              {flights.map((flight, index) => {
                const destination = flight.route?.destinations?.join(', ') || 'Unknown';
                const time = flight.scheduleDateTime
                  ? new Date(flight.scheduleDateTime).toLocaleTimeString('nl-NL', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })
                  : 'Unknown';
                const gate = flight.gate || 'Unknown';

                return (
                  <p key={flight.id || flight.flightName || index}>
                    {`${flight.flightName ?? 'Unknown'} — ${destination} — ${time} — Gate ${gate}`}
                  </p>
                );
              })}
            </div>
          </section>
        </article>
      </section>

      <div>
        <h3>Want to get a glimpse of who I am?</h3>
        <p>
          Read more in short about my Experience, Education, Skills and Interests or explore my
          other pages that showcase my projects and blogs!
        </p>
      </div>

      <div className="experience-education">
        <article className="experience">
          <h2>Experience</h2>
          <ul>
            <li>Dittoz - Producer</li>
            <li>Rustic Meadows - Backend Developer</li>
            <li>Teleperformance - Service Agent</li>
          </ul>
        </article>

        <article className="education">
          <h2>Education</h2>
          <p>Currently HBO - ICT Propedeuse, The Hague University</p>
          <p>Previously HBO - Communications, Inholland Hague</p>
        </article>

        <article className="skills">
          <h2>Skills</h2>
          <ul>
            <li>HTML + CSS</li>
            <li>C#</li>
            <li>JavaScript</li>
            <li>Python</li>
          </ul>
        </article>

        <article className="interests">
          <h2>Interests</h2>
          <p>
            On top of the work projects, I also take time to work on passion projects, like
            designing computers to be more optimized, working on video production, and
            developing my creative skills with photography of my travel.
          </p>
        </article>
      </div>
    </>
  );
}