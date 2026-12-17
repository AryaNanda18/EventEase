
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import Navbar from "../components/Navbar";

function Events() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await api.get("/events");

        const eventList = Array.isArray(response.data)
          ? response.data
          : response.data.events || [];

        setEvents(eventList);
      } catch (err) {
        setError(
          err.response?.data?.error || "Unable to load events."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  return (
    <>
      <Navbar />

      <main className="page-container">
        <section className="page-heading">
          <h1>Explore Events</h1>
          <p>Discover and register for exciting college events.</p>
        </section>

        {loading && <p>Loading events...</p>}

        {error && <div className="error-message">{error}</div>}

        {!loading && !error && events.length === 0 && (
          <p>No events available at the moment.</p>
        )}

        <div className="events-grid">
          {events.map((event) => (
            <article className="event-card" key={event._id}>
              <span className="event-category">
                {event.category}
              </span>

              <h2>{event.title}</h2>

              <p className="event-description">
                {event.description}
              </p>

              <div className="event-info">
                <p>📅 {new Date(event.date).toLocaleDateString()}</p>
                <p>🕒 {event.time}</p>
                <p>📍 {event.venue}</p>
                <p>
                  Seats: {event.currentRegistrations ?? 0} / {event.capacity}
                </p>
              </div>

              <Link
                to={`/events/${event._id}`}
                className="event-button"
              >
                View Details
              </Link>
            </article>
          ))}
        </div>
      </main>
    </>
  );
}

export default Events;
