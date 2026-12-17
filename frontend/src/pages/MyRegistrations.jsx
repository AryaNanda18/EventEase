
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import Navbar from "../components/Navbar";

function MyRegistrations() {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [cancellingId, setCancellingId] = useState(null);

  const fetchRegistrations = async () => {
    try {
      const response = await api.get("/registrations/my-registrations");

      const data = response.data;
      const registrationList = Array.isArray(data)
        ? data
        : data.registrations || [];

      setRegistrations(registrationList);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.error || "Unable to load your registrations."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    const loadRegistrations = async () => {
      try {
        const response = await api.get("/registrations/my-registrations");

        const data = response.data;
        const registrationList = Array.isArray(data)
          ? data
          : data.registrations || [];

        if (active) {
          setRegistrations(registrationList);
          setError("");
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.error ||
              "Unable to load your registrations."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadRegistrations();

    return () => {
      active = false;
    };
  }, []);

  const handleCancel = async (eventId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this registration?"
    );

    if (!confirmed) return;

    setCancellingId(eventId);
    setError("");
    setMessage("");

    try {
      await api.delete(`/registrations/${eventId}/cancel`);

      setMessage("Registration cancelled successfully.");
      await fetchRegistrations();
    } catch (err) {
      setError(
        err.response?.data?.error || "Unable to cancel registration."
      );
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <>
      <Navbar />

      <main className="page-container">
        <section className="page-heading">
          <h1>My Registrations</h1>
          <p>View and manage the events you have registered for.</p>
        </section>

        {loading && <p>Loading your registrations...</p>}

        {message && <p className="success-message">{message}</p>}
        {error && <p className="error-message">{error}</p>}

        {!loading && registrations.length === 0 && !error && (
          <div className="empty-state">
            <h2>No registrations yet</h2>
            <p>Explore events and register for something exciting!</p>
            <Link to="/events" className="event-button">
              Explore Events
            </Link>
          </div>
        )}

        <div className="events-grid">
          {registrations.map((registration) => {
            const event = registration.eventId;

            if (!event) return null;

            return (
              <article className="event-card" key={registration._id}>
                <span className="event-category">{event.category}</span>

                <h2>{event.title}</h2>

                <div className="event-info">
                  <p>
                    Date: {new Date(event.date).toLocaleDateString()}
                  </p>
                  <p>Time: {event.time}</p>
                  <p>Venue: {event.venue}</p>
                  <p>
                    Registered on:{" "}
                    {new Date(registration.registeredAt).toLocaleDateString()}
                  </p>
                </div>

                <button
                  className="cancel-button"
                  onClick={() => handleCancel(event._id)}
                  disabled={cancellingId === event._id}
                >
                  {cancellingId === event._id
                    ? "Cancelling..."
                    : "Cancel Registration"}
                </button>
              </article>
            );
          })}
        </div>
      </main>
    </>
  );
}

export default MyRegistrations;
