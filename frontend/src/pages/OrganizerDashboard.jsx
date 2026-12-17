
import { useCallback, useEffect, useState } from "react";
import api from "../services/api";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";

const initialForm = {
  title: "",
  description: "",
  category: "",
  date: "",
  time: "",
  venue: "",
  capacity: "",
};

function OrganizerDashboard() {
  const { user } = useAuth();

  const [events, setEvents] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Fetch only events created by the logged-in organizer.
  const fetchEvents = useCallback(async () => {
    try {
      setError("");

      const response = await api.get("/events");
      const data = response.data;

      const eventList = Array.isArray(data)
        ? data
        : data.events || [];

      const myEvents = eventList.filter((event) => {
        const organizerId =
          typeof event.organizerId === "object"
            ? event.organizerId?._id
            : event.organizerId;

        return String(organizerId) === String(user?.id);
      });

      setEvents(myEvents);
    } catch (err) {
      setError(
        err.response?.data?.error || "Unable to load events."
      );
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    let active = true;

    const loadEvents = async () => {
      try {
        const response = await api.get("/events");
        const data = response.data;

        const eventList = Array.isArray(data)
          ? data
          : data.events || [];

        const myEvents = eventList.filter((event) => {
          const organizerId =
            typeof event.organizerId === "object"
              ? event.organizerId?._id
              : event.organizerId;

          return String(organizerId) === String(user?.id);
        });

        if (active) {
          setEvents(myEvents);
          setError("");
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.error || "Unable to load events."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    if (user?.id) {
      loadEvents();
    }

    return () => {
      active = false;
    };
  }, [user?.id]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setSaving(true);

    const payload = {
      ...form,
      capacity: Number(form.capacity),
    };

    try {
      if (editingId) {
        await api.put(`/events/${editingId}`, payload);
        setMessage("Event updated successfully.");
      } else {
        await api.post("/events", payload);
        setMessage("Event created successfully.");
      }

      resetForm();
      await fetchEvents();
    } catch (err) {
      setError(
        err.response?.data?.error || "Unable to save event."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (event) => {
    setEditingId(event._id);

    setForm({
      title: event.title || "",
      description: event.description || "",
      category: event.category || "",
      date: event.date
        ? new Date(event.date).toISOString().split("T")[0]
        : "",
      time: event.time || "",
      venue: event.venue || "",
      capacity: String(event.capacity ?? ""),
    });

    setMessage("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleDelete = async (eventId) => {
    if (!window.confirm("Are you sure you want to delete this event?")) {
      return;
    }

    setError("");
    setMessage("");

    try {
      await api.delete(`/events/${eventId}`);
      setMessage("Event deleted successfully.");

      if (editingId === eventId) {
        resetForm();
      }

      await fetchEvents();
    } catch (err) {
      setError(
        err.response?.data?.error || "Unable to delete event."
      );
    }
  };

  return (
    <>
      <Navbar />

      <main className="page-container">
        <section className="page-heading">
          <h1>Organizer Dashboard</h1>
          <p>Create and manage your college events.</p>
        </section>

        <section className="dashboard-form-card">
          <h2>
            {editingId ? "Edit Event" : "Create New Event"}
          </h2>

          {error && <p className="error-message">{error}</p>}
          {message && <p className="success-message">{message}</p>}

          <form onSubmit={handleSubmit} className="event-form">
            <label>Event Title</label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              required
            />

            <label>Description</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              required
            />

            <label>Category</label>
            <input
              name="category"
              value={form.category}
              onChange={handleChange}
              required
            />

            <label>Date</label>
            <input
              type="date"
              name="date"
              value={form.date}
              onChange={handleChange}
              required
            />

            <label>Time</label>
            <input
              name="time"
              value={form.time}
              onChange={handleChange}
              placeholder="e.g. 10:00 AM"
              required
            />

            <label>Venue</label>
            <input
              name="venue"
              value={form.venue}
              onChange={handleChange}
              required
            />

            <label>Capacity</label>
            <input
              type="number"
              name="capacity"
              value={form.capacity}
              onChange={handleChange}
              min="1"
              required
            />

            <button type="submit" disabled={saving}>
              {saving
                ? "Saving..."
                : editingId
                  ? "Update Event"
                  : "Create Event"}
            </button>

            {editingId && (
              <button
                type="button"
                className="cancel-button"
                onClick={resetForm}
              >
                Cancel Editing
              </button>
            )}
          </form>
        </section>

        <section className="dashboard-events">
          <h2>Manage Events</h2>

          {loading && <p>Loading events...</p>}

          {!loading && events.length === 0 && (
            <p>No events available yet.</p>
          )}

          <div className="events-grid">
            {events.map((event) => (
              <article className="event-card" key={event._id}>
                <span className="event-category">
                  {event.category}
                </span>

                <h2>{event.title}</h2>

                <div className="event-info">
                  <p>
                    Date: {new Date(event.date).toLocaleDateString()}
                  </p>
                  <p>Venue: {event.venue}</p>
                  <p>
                    Registrations: {event.currentRegistrations ?? 0} /{" "}
                    {event.capacity}
                  </p>
                </div>

                <div className="card-actions">
                  <button onClick={() => handleEdit(event)}>
                    Edit
                  </button>

                  <button
                    className="cancel-button"
                    onClick={() => handleDelete(event._id)}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}

export default OrganizerDashboard;
