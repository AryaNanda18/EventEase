
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../services/api";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";

function EventDetails() {
  const { eventId } = useParams();
  const { user } = useAuth();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const response = await api.get(`/events/${eventId}`);
        setEvent(response.data.event || response.data);
      } catch (err) {
        setError(
          err.response?.data?.error || "Unable to load event details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [eventId]);

  const handleRegister = async () => {
    setRegistering(true);
    setMessage("");
    setError("");

    try {
      await api.post(`/registrations/${eventId}/register`);

      setMessage("Registration successful!");

      // Refresh event details to show the updated seat count.
      const response = await api.get(`/events/${eventId}`);
      setEvent(response.data.event || response.data);
    } catch (err) {
      setError(
        err.response?.data?.error || "Registration failed. Please try again."
      );
    } finally {
      setRegistering(false);
    }
  };

  if (loading) {
    return <><Navbar /><main className="page-container">Loading event...</main></>;
  }

  if (error && !event) {
    return <><Navbar /><main className="page-container"><p className="error-message">{error}</p><Link to="/events">Back to Events</Link></main></>;
  }

  const isFull = event.currentRegistrations >= event.capacity;

  return (
    <>
      <Navbar />

      <main className="page-container">
        <Link to="/events" className="back-link">
          ← Back to Events
        </Link>

        <article className="event-detail-card">
          <span className="event-category">{event.category}</span>

          <h1>{event.title}</h1>

          <p className="event-description">{event.description}</p>

          <div className="event-info">
            <p><strong>Date:</strong> {new Date(event.date).toLocaleDateString()}</p>
            <p><strong>Time:</strong> {event.time}</p>
            <p><strong>Venue:</strong> {event.venue}</p>
            <p>
              <strong>Organizer:</strong>{" "}
              {event.organizerId?.name || "College Organizer"}
            </p>
            <p>
              <strong>Registrations:</strong>{" "}
              {event.currentRegistrations ?? 0} / {event.capacity}
            </p>
          </div>

          {message && <p className="success-message">{message}</p>}
          {error && <p className="error-message">{error}</p>}

          {user?.role === "student" && (
            <button
              className="primary-button"
              onClick={handleRegister}
              disabled={registering || isFull}
            >
              {registering
                ? "Registering..."
                : isFull
                  ? "Event Full"
                  : "Register for Event"}
            </button>
          )}
        </article>
      </main>
    </>
  );
}

export default EventDetails;
