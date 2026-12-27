
import { useEffect, useState } from "react";
import API from "../api";
import {
  connectWebSocket,
  disconnectWebSocket
} from "../services/websocket";

function MatchDetails({ match, onBack }) {
  const [events, setEvents] = useState([]);
  const [currentMatch, setCurrentMatch] = useState(match);

  const [runs, setRuns] = useState("0");
  const [eventType, setEventType] = useState("RUN");
 const [overNumber, setOverNumber] = useState("0");
const [ballNumber, setBallNumber] = useState("1");
  const [commentary, setCommentary] = useState("");
  const [battingTeam, setBattingTeam] = useState(match.team1);
  const [isSimulating, setIsSimulating] = useState(false);
  const [prediction, setPrediction] = useState(null);

  useEffect(() => {
  if (!match) return;

  API.get(`/matches/${match.id}/commentary`)
    .then((response) => {
      const loadedEvents = response.data;
      setEvents(loadedEvents);
if (loadedEvents.length > 0) {
  const latestLegalEvent = loadedEvents.find(
    (event) =>
      event.eventType !== "WIDE" &&
      event.eventType !== "NO_BALL"
  );

  if (latestLegalEvent) {
    const nextBall = latestLegalEvent.ballNumber + 1;

    if (nextBall > 6) {
      setOverNumber(String(latestLegalEvent.overNumber + 1));
      setBallNumber("1");
    } else {
      setOverNumber(String(latestLegalEvent.overNumber));
      setBallNumber(String(nextBall));
    }
  }
}
    })
    .catch((error) => {
      console.log("Commentary loading error:", error);
    });

}, [match?.id]);
  useEffect(() => {
  if (!match) return;

  const fetchPrediction = () => {
    API.get(`/matches/${match.id}/prediction`)
      .then((response) => {
        setPrediction(response.data);
      })
      .catch((error) => {
        console.log("Prediction error:", error);
      });
  };

  fetchPrediction();

  const intervalId = setInterval(fetchPrediction, 5000);

  return () => clearInterval(intervalId);
}, [match?.id]);
  useEffect(() => {
  if (!match) return;

  connectWebSocket(match.id, (event) => {
    setEvents((previousEvents) => [
      event,
      ...previousEvents.filter((item) => item.id !== event.id)
    ]);

    API.get(`/matches/${match.id}`)
      .then((response) => {
        setCurrentMatch(response.data);
      })
      .catch((error) => {
        console.log("Error updating scoreboard:", error);
      });
  });

  return () => {
    disconnectWebSocket();
  };
}, [match?.id]);
  useEffect(() => {
  if (!isSimulating) return;

  const intervalId = setInterval(() => {
    API.post(`/matches/${match.id}/simulate`)
      .then(() => {
        API.get(`/matches/${match.id}`)
          .then((response) => {
            setCurrentMatch(response.data);
          });

        API.get(`/matches/${match.id}/commentary`)
          .then((response) => {
            setEvents(response.data);
          });
      })
      .catch((error) => {
        console.log("Simulator error:", error);
        setIsSimulating(false);
      });
  }, 3000);

  return () => clearInterval(intervalId);
}, [isSimulating, match.id]);


  const handleAddEvent = (e) => {
    e.preventDefault();

    const newEvent = {
      battingTeam: battingTeam,
      overNumber: Number(overNumber),
      ballNumber: Number(ballNumber),
      runs: Number(runs),
      eventType: eventType,
      commentary: commentary
    };

    API.post(`/matches/${match.id}/commentary`, newEvent)
      .then((response) => {
        setEvents((previousEvents) => [
          response.data,
          ...previousEvents
        ]);

        API.get(`/matches/${match.id}`)
          .then((matchResponse) => {
            setCurrentMatch(matchResponse.data);
          })
          .catch((error) => {
            console.log("Error fetching updated match:", error);
          });

        setRuns("0");
        setCommentary("");
       const isExtra =
  eventType === "WIDE" || eventType === "NO_BALL";

if (!isExtra) {
  const nextBall = Number(ballNumber) + 1;

  if (nextBall > 6) {
    setOverNumber(String(Number(overNumber) + 1));
    setBallNumber("1");
  } else {
    setBallNumber(String(nextBall));
  }
}

        alert("Ball commentary added successfully!");
      })
      .catch((error) => {
        console.log("Error adding commentary:", error);
        alert("Failed to add commentary.");
      });
  };

  if (!currentMatch) {
    return <p>Loading match details...</p>;
  }

  return (
    <div className="match-details">
      <button onClick={onBack}>← Back to Matches</button>

      <h2>
        {currentMatch.team1} vs {currentMatch.team2}
      </h2>

      <div className="scoreboard">
        <h3>{currentMatch.team1}</h3>
        <h2>{currentMatch.team1Score || "0/0"}</h2>

        <h3>{currentMatch.team2}</h3>
        <h2>{currentMatch.team2Score || "0/0"}</h2>
      </div>

      <div className="match-information">
        <p>Status: {currentMatch.matchStatus}</p>
        <p>Overs: {currentMatch.overs}</p>
        <p>Venue: {currentMatch.venue}</p>
        <p>Match ID: {currentMatch.id}</p>
      </div>

<div className="prediction-section">
  <h3>Live Match Prediction 🏏</h3>

  {prediction ? (
    <div>
      <h4>
        {prediction.team1}: {prediction.team1Probability}%
      </h4>

      <div className="prediction-bar">
        <div
          className="team1-progress"
          style={{
            width: `${prediction.team1Probability}%`
          }}
        ></div>
      </div>

      <h4>
        {prediction.team2}: {prediction.team2Probability}%
      </h4>

      <div className="prediction-bar">
        <div
          className="team2-progress"
          style={{
            width: `${prediction.team2Probability}%`
          }}
        ></div>
      </div>

      <p>Updated automatically every 5 seconds.</p>
      <small>
        Illustrative score-based estimate, not a verified
        match-winning probability.
      </small>
    </div>
  ) : (
    <p>Loading prediction...</p>
  )}
</div>

      <h3>Automatic Ball Simulator 🏏</h3>

<button
  onClick={() => setIsSimulating(true)}
  disabled={isSimulating}
>
  Start Simulator
</button>

<button
  onClick={() => setIsSimulating(false)}
  disabled={!isSimulating}
>
  Stop Simulator
</button>

<p>
  Simulator Status: {isSimulating ? "Running" : "Stopped"}
</p>

      <form onSubmit={handleAddEvent}>
        <label>Batting Team</label>
        <select
          value={battingTeam}
          onChange={(e) => setBattingTeam(e.target.value)}
        >
          <option value={match.team1}>{match.team1}</option>
          <option value={match.team2}>{match.team2}</option>
        </select>

        <label>Over Number</label>
        <input
          type="number"
          min="0"
          value={overNumber}
          onChange={(e) => setOverNumber(e.target.value)}
          required
        />

        <label>Ball Number</label>
        <input
          type="number"
          min="1"
          max="6"
          value={ballNumber}
          onChange={(e) => setBallNumber(e.target.value)}
          required
        />

        <label>Runs</label>
        <select
          value={runs}
          onChange={(e) => setRuns(e.target.value)}
        >
          <option value="0">0 Runs</option>
          <option value="1">1 Run</option>
          <option value="2">2 Runs</option>
          <option value="3">3 Runs</option>
          <option value="4">4 Runs</option>
          <option value="5">5 Runs</option>
          <option value="6">6 Runs</option>
        </select>

        <label>Event Type</label>
        <select
          value={eventType}
          onChange={(e) => setEventType(e.target.value)}
        >
          <option value="RUN">Normal Run</option>
          <option value="FOUR">Four</option>
          <option value="SIX">Six</option>
          <option value="WICKET">Wicket</option>
          <option value="WIDE">Wide</option>
          <option value="NO_BALL">No Ball</option>
          <option value="BYE">Bye</option>
          <option value="LEG_BYE">Leg Bye</option>
        </select>

        <label>Commentary</label>
        <textarea
          value={commentary}
          onChange={(e) => setCommentary(e.target.value)}
          placeholder="Enter ball commentary"
          required
        />

        <button type="submit">Add Ball Update</button>
      </form>

      <h3>Ball-by-Ball Commentary 🏏</h3>

      {events.length === 0 ? (
        <p>No commentary available yet.</p>
      ) : (
        <div className="commentary-list">
          {events.map((event) => (
            <div
  key={event.id}
  className={`commentary-item ${event.eventType.toLowerCase()}`}
>
              <p>
                Over {event.overNumber}.{event.ballNumber}
              </p>
              <p>
                {event.battingTeam} - {event.commentary}
              </p>
              <p>
                {event.runs} runs | {event.eventType}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MatchDetails;
