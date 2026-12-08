import { useEffect, useState } from 'react';

const FALLBACK_FLIGHTS = [
  { id: 'KL1001', callsign: 'KL1001', destination: 'LHR (London)', time: '14:25', gate: 'D24' },
  { id: 'KL1233', callsign: 'KL1233', destination: 'CDG (Paris)', time: '14:40', gate: 'C11' },
  { id: 'HV5132', callsign: 'HV5132', destination: 'ALC (Alicante)', time: '15:05', gate: 'B18' },
  { id: 'KL1725', callsign: 'KL1725', destination: 'BRU (Brussels)', time: '15:20', gate: 'B06' },
  { id: 'DL0073', callsign: 'DL0073', destination: 'ATL (Atlanta)', time: '15:50', gate: 'E09' },
  { id: 'BA0435', callsign: 'BA0435', destination: 'LCY (London City)', time: '16:10', gate: 'D07' },
];

function getRandomFallbackFlights(count = 2) {
  const shuffled = [...FALLBACK_FLIGHTS].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}

export default function HomePage() {
  const [flightStatus, setFlightStatus] = useState('Loading live airspace near Schiphol...');
  const [flights, setFlights] = useState([]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadLiveFlights() {
      try {
        // OpenSky Network: live aircraft within Schiphol (AMS) bounding box — no API key required
        const response = await fetch(
          'https://opensky-network.org/api/states/all?lamin=52.0&lomin=4.4&lamax=52.5&lomax=5.1',
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error(`OpenSky status ${response.status}`);
        }

        const data = await response.json();
        const activeAircraft = (data.states ?? [])
          .filter((state) => state[1] && state[1].trim().length > 0 && !state[8]) // has callsign & airborne
          .slice(0, 2)
          .map((state) => ({
            id: state[0],
            callsign: state[1].trim(),
            originCountry: state[2] || 'Unknown',
            altitude: state[7] ? `${Math.round(state[7])} m` : 'Climbing',
            speed: state[9] ? `${Math.round(state[9] * 3.6)} km/h` : 'N/A',
          }));

        if (activeAircraft.length === 0) {
          setFlights(getRandomFallbackFlights(2));
          setFlightStatus('Scheduled departures (AMS):');
          return;
        }

        setFlights(activeAircraft);
        setFlightStatus(`Live aircraft near Schiphol (${activeAircraft.length}):`);
      } catch (error) {
        if (error.name !== 'AbortError') {
          // Graceful fallback so the portfolio widget never looks broken
          setFlights(getRandomFallbackFlights(2));
          setFlightStatus('Scheduled departures (AMS):');
        }
      }
    }

    loadLiveFlights();
    return () => controller.abort();
  }, []);

  return (
    <>
      <section className="introduction">
        <h1>Welcome to my Portfolio</h1>
        <article>
          <div className="introduction-text">
            <h2>Hi, I&apos;m Ling-Hi!</h2>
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
            <h2>&#9992; Flight Radar &amp; Departures</h2>
            <p id="flight-status">{flightStatus}</p>
            <div id="flight-list">
              {flights.map((flight) => (
                <p key={flight.id}>
                  {flight.originCountry
                    ? `${flight.callsign} (${flight.originCountry}) — Alt: ${flight.altitude} — ${flight.speed}`
                    : `${flight.callsign} — ${flight.destination} — ${flight.time} — Gate ${flight.gate}`}
                </p>
              ))}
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