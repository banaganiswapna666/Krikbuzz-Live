package com.krikbuzz.service;

import java.util.List;


import org.springframework.stereotype.Service;

import com.krikbuzz.entity.Match;
import com.krikbuzz.repository.MatchRepository;

import com.krikbuzz.entity.BallEvent;
import com.krikbuzz.repository.BallEventRepository;
@Service
public class MatchService {
    private final MatchRepository matchRepository;
    private final BallEventRepository ballEventRepository;

    public MatchService(MatchRepository matchRepository,
                    BallEventRepository ballEventRepository) {
    this.matchRepository = matchRepository;
    this.ballEventRepository = ballEventRepository;
}

    public Match saveMatch(Match match) {
        return matchRepository.save(match);
    }

    public List<Match> getAllMatches() {
        return matchRepository.findAll();
    }

    public Match getMatchById(Long id) {
        return matchRepository.findById(id).orElse(null);
    }

    public void deleteMatch(Long id) {
        matchRepository.deleteById(id);
    }
   public BallEvent saveBallEvent(BallEvent ballEvent) {


    // Find the match
    Match match = matchRepository.findById(ballEvent.getMatchId())
            .orElseThrow(() -> new RuntimeException("Match not found"));

    // Get current score
    String currentScore = match.getTeam1Score();

    int totalRuns = 0;
    int wickets = 0;

    if (currentScore != null && currentScore.contains("/")) {
        String[] parts = currentScore.split("/");
        totalRuns = Integer.parseInt(parts[0]);
        wickets = Integer.parseInt(parts[1]);
    }

    // Add selected runs
    totalRuns += ballEvent.getRuns();

    // Add extra run for Wide or No-Ball
    String type = ballEvent.getEventType();

    if ("WIDE".equalsIgnoreCase(type)
            || "NO_BALL".equalsIgnoreCase(type)) {
        totalRuns += 1;
    }

    // Add wicket
    if ("WICKET".equalsIgnoreCase(type)) {
        wickets++;
    }

    // Update score
    match.setTeam1Score(totalRuns + "/" + wickets);

    // Read current over and ball count
    String currentOvers = match.getOvers();

    int over = 0;
    int ball = 0;

    if (currentOvers != null && currentOvers.contains(".")) {
        String[] oversParts = currentOvers.split("\\.");
        over = Integer.parseInt(oversParts[0]);
        ball = Integer.parseInt(oversParts[1]);
    }

    // Automatically assign this event's over and ball
    ballEvent.setOverNumber(over);
    ballEvent.setBallNumber(ball);

    // Wide and No-Ball do not count as legal deliveries
    if (!"WIDE".equalsIgnoreCase(type)
            && !"NO_BALL".equalsIgnoreCase(type)) {

        ball++;

        // Complete the over after six legal deliveries
        if (ball == 6) {
            over++;
            ball = 0;
        }

        match.setOvers(over + "." + ball);

        // Store the actual delivery number for commentary
        if (ball == 0) {
            ballEvent.setOverNumber(over - 1);
            ballEvent.setBallNumber(6);
        } else {
            ballEvent.setOverNumber(over);
            ballEvent.setBallNumber(ball);
        }
    }

    // Save updated match
    matchRepository.save(match);

    // Save ball event
    return ballEventRepository.save(ballEvent);
   }
}