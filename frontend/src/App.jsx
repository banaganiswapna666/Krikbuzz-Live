
import MatchDetails from "./pages/MatchDetails";
import { useEffect, useState } from "react";
import API from "./api";
import "./App.css";

function App() {
  const [matches, setMatches] = useState([]);
  const [filter, setFilter] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [scoreId, setScoreId] = useState(null);
  const [selectedMatch, setSelectedMatch] = useState(null);
  const [editData, setEditData] = useState({
    team1: "",
    team2: "",
    team1Score: "",
    team2Score: "",
    overs: "",
    matchStatus: "Upcoming",
    venue: "",
  });

  const [scoreData, setScoreData] = useState({
    team1Score: "",
    team2Score: "",
    overs: "",
    matchStatus: "Live",
  });

  const fetchMatches = () => {
    API.get("/matches")
      .then((response) => setMatches(response.data))
      .catch((error) => console.log("Error fetching matches:", error));
  };
  const filteredMatches = matches.filter((match) => {
  const matchesStatus =
    filter === "All" || match.matchStatus === filter;

  const matchesSearch =
    match.team1.toLowerCase().includes(searchTerm.toLowerCase()) ||
    match.team2.toLowerCase().includes(searchTerm.toLowerCase()) ||
    match.venue.toLowerCase().includes(searchTerm.toLowerCase());

  return matchesStatus && matchesSearch;
});
  useEffect(() => {

  const loadMatches = () => {
    API.get("/matches")
      .then((response) => {
        setMatches(response.data);
      })
      .catch((error) => {
        console.log("Error fetching matches:", error);
      });
  };

  loadMatches();

  const intervalId = setInterval(loadMatches, 10000);

  return () => clearInterval(intervalId);

}, []);

  const handleAddMatch = async (event) => {
    event.preventDefault();
    setMessage("");

    const form = event.target;

    const newMatch = {
      team1: form.team1.value,
      team2: form.team2.value,
      team1Score: form.team1Score.value,
      team2Score: form.team2Score.value,
      overs: form.overs.value,
      matchStatus: form.matchStatus.value,
      venue: form.venue.value,
    };

    try {
      await API.post("/matches", newMatch);
      setMessage("Match added successfully!");
      form.reset();
      fetchMatches();
    } catch (error) {
      console.error("Error adding match:", error);
      setMessage("Could not add match. Please try again.");
    }
  };

  const handleEditClick = (match) => {
    setEditingId(match.id);

    setEditData({
      team1: match.team1 || "",
      team2: match.team2 || "",
      team1Score: match.team1Score || "",
      team2Score: match.team2Score || "",
      overs: match.overs || "",
      matchStatus: match.matchStatus || "Upcoming",
      venue: match.venue || "",
    });

    setMessage("");
  };

  const handleEditChange = (event) => {
    setEditData({
      ...editData,
      [event.target.name]: event.target.value,
    });
  };

  const handleUpdateMatch = async (event) => {
    event.preventDefault();

    try {
      await API.put(`/matches/${editingId}`, editData);
      setMessage("Match updated successfully!");
      setEditingId(null);
      fetchMatches();
    } catch (error) {
      console.error("Error updating match:", error);
      setMessage("Could not update match. Please try again.");
    }
  };

  // DELETE MATCH
  const handleDeleteMatch = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this match?"
    );

    if (!confirmDelete) return;

    try {
      await API.delete(`/matches/${id}`);
      setMessage("Match deleted successfully!");

      if (editingId === id) setEditingId(null);
      if (scoreId === id) setScoreId(null);

      fetchMatches();
    } catch (error) {
      console.error("Error deleting match:", error);
      setMessage("Could not delete match. Please try again.");
    }
  };

  // OPEN LIVE SCORE FORM
  const handleScoreClick = (match) => {
    setScoreId(match.id);

    setScoreData({
      team1Score: match.team1Score || "",
      team2Score: match.team2Score || "",
      overs: match.overs || "",
      matchStatus: match.matchStatus || "Live",
    });

    setMessage("");
  };

  // UPDATE LIVE SCORE
  const handleScoreUpdate = async (event) => {
    event.preventDefault();

    const match = matches.find((item) => item.id === scoreId);

    if (!match) return;

    const updatedMatch = {
      team1: match.team1,
      team2: match.team2,
      team1Score: scoreData.team1Score,
      team2Score: scoreData.team2Score,
      overs: scoreData.overs,
      matchStatus: scoreData.matchStatus,
      venue: match.venue,
    };

    try {
      await API.put(`/matches/${scoreId}`, updatedMatch);

      setMessage("Live score updated successfully!");
      setScoreId(null);
      fetchMatches();
    } catch (error) {
      console.error("Error updating live score:", error);
      setMessage("Could not update live score. Please try again.");
    }
  };
  if (selectedMatch) {
  return (
    <MatchDetails
      match={selectedMatch}
      onBack={() => setSelectedMatch(null)}
    />
  );
}
  return (
    <div className="container">
      <nav className="navbar">
        <h1>Krikbuzz Live 🏏</h1>
        <span className="live-label">LIVE CRICKET</span>
      </nav>

      <main className="content">
        <h2>Admin Panel - Add New Match</h2>

        <form onSubmit={handleAddMatch} className="match-card">
          <input name="team1" placeholder="Team 1 Name" required />
          <input name="team2" placeholder="Team 2 Name" required />
          <input name="team1Score" placeholder="Team 1 Score" />
          <input name="team2Score" placeholder="Team 2 Score" />
          <input name="overs" placeholder="Overs" />

          <select name="matchStatus" defaultValue="Upcoming">
            <option value="Upcoming">Upcoming</option>
            <option value="Live">Live</option>
            <option value="Completed">Completed</option>
          </select>

          <input name="venue" placeholder="Stadium / Venue" required />

          <button type="submit">Add Match</button>
          {message && <p>{message}</p>}
        </form>

        <h2>Cricket Matches</h2>
        <input
  type="text"
  placeholder="Search by team name or venue..."
  value={searchTerm}
  onChange={(event) => setSearchTerm(event.target.value)}
/>
        <div className="filter-buttons">
  {["All", "Live", "Upcoming", "Completed"].map((status) => (
    <button
      key={status}
      onClick={() => {
  setFilter(status);

  if (status === "All") {
    setSearchTerm("");
  }
}}
      style={{
        backgroundColor: filter === status ? "#064e3b" : "#64748b",
      }}
    >
      {status}
    </button>
  ))}
</div>

        {filteredMatches.map((match) => (
          <div className="match-card" key={match.id}>
            <span className="live-label">{match.matchStatus}</span>

            <div className="teams">
              <div>
                <p>{match.team1}</p>
                <p className="score">
                  {match.team1Score || "Yet to bat"}
                </p>
              </div>

              <div>
                <p>{match.team2}</p>
                <p className="score">
                  {match.team2Score || "Yet to bat"}
                </p>
              </div>
            </div>

            <p className="match-info">
              Overs: {match.overs || "Not started"}
            </p>

            <p className="match-info">Venue: {match.venue}</p>

            <button
              type="button"
              onClick={() => handleEditClick(match)}
            >
              Edit Match
            </button>

            <button
              type="button"
              onClick={() => handleDeleteMatch(match.id)}
            >
              Delete Match 🗑️
            </button>
            <button
  type="button"
  onClick={() => handleScoreClick(match)}
>
  Update Live Score 🏏
</button>

<button
  type="button"
  onClick={() => setSelectedMatch(match)}
>
  View Details
</button>

            {scoreId === match.id && (
              <form onSubmit={handleScoreUpdate} className="match-card">
                <h3>Update Live Score</h3>

                <input
                  name="team1Score"
                  placeholder={`${match.team1} Score`}
                  value={scoreData.team1Score}
                  onChange={(event) =>
                    setScoreData({
                      ...scoreData,
                      team1Score: event.target.value,
                    })
                  }
                />

                <input
                  name="team2Score"
                  placeholder={`${match.team2} Score`}
                  value={scoreData.team2Score}
                  onChange={(event) =>
                    setScoreData({
                      ...scoreData,
                      team2Score: event.target.value,
                    })
                  }
                />

                <input
                  name="overs"
                  placeholder="Overs (e.g. 16.2)"
                  value={scoreData.overs}
                  onChange={(event) =>
                    setScoreData({
                      ...scoreData,
                      overs: event.target.value,
                    })
                  }
                />

                <select
                  value={scoreData.matchStatus}
                  onChange={(event) =>
                    setScoreData({
                      ...scoreData,
                      matchStatus: event.target.value,
                    })
                  }
                >
                  <option value="Upcoming">Upcoming</option>
                  <option value="Live">Live</option>
                  <option value="Completed">Completed</option>
                </select>

                <button type="submit">Save Live Score</button>

                <button
                  type="button"
                  onClick={() => setScoreId(null)}
                >
                  Cancel
                </button>
              </form>
            )}

            {editingId === match.id && (
              <form onSubmit={handleUpdateMatch} className="match-card">
                <h3>Edit Match Details</h3>

                <input name="team1" value={editData.team1} onChange={handleEditChange} required />
                <input name="team2" value={editData.team2} onChange={handleEditChange} required />
                <input name="team1Score" value={editData.team1Score} onChange={handleEditChange} />
                <input name="team2Score" value={editData.team2Score} onChange={handleEditChange} />
                <input name="overs" value={editData.overs} onChange={handleEditChange} />

                <select name="matchStatus" value={editData.matchStatus} onChange={handleEditChange}>
                  <option value="Upcoming">Upcoming</option>
                  <option value="Live">Live</option>
                  <option value="Completed">Completed</option>
                </select>

                <input name="venue" value={editData.venue} onChange={handleEditChange} required />

                <button type="submit">Save Changes</button>

                <button type="button" onClick={() => setEditingId(null)}>
                  Cancel
                </button>
              </form>
            )}
          </div>
        ))}
      </main>
    </div>
  );
}

export default App;