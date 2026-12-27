
package com.krikbuzz.controller;

import com.krikbuzz.entity.BallEvent;
import com.krikbuzz.entity.Match;
import com.krikbuzz.repository.BallEventRepository;
import com.krikbuzz.repository.MatchRepository;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/matches/{matchId}/commentary")
@CrossOrigin(origins = "*")
public class BallEventController {

    private final BallEventRepository repository;
    private final MatchRepository matchRepository;

    public BallEventController(
            BallEventRepository repository,
            MatchRepository matchRepository) {
        this.repository = repository;
        this.matchRepository = matchRepository;
    }

    @PostMapping
    public BallEvent addCommentary(
            @PathVariable Long matchId,
            @RequestBody BallEvent event) {

        Match match = matchRepository.findById(matchId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Match not found"));

        String battingTeam = event.getBattingTeam();

        boolean team1Batting = match.getTeam1().equals(battingTeam);
        boolean team2Batting = match.getTeam2().equals(battingTeam);

        if (!team1Batting && !team2Batting) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid batting team");
        }

        String currentScore = team1Batting
                ? match.getTeam1Score()
                : match.getTeam2Score();

        int totalRuns = 0;
        int wickets = 0;

        if (currentScore != null && currentScore.contains("/")) {
            String[] parts = currentScore.split("/");
            totalRuns = Integer.parseInt(parts[0]);
            wickets = Integer.parseInt(parts[1]);
        }

        totalRuns += event.getRuns();

        if ("WICKET".equals(event.getEventType())) {
            wickets++;
        }

        String updatedScore = totalRuns + "/" + wickets;

        if (team1Batting) {
            match.setTeam1Score(updatedScore);
        } else {
            match.setTeam2Score(updatedScore);
        }

        matchRepository.save(match);

        event.setMatchId(matchId);

        return repository.save(event);
    }

    @GetMapping
    public List<BallEvent> getCommentary(@PathVariable Long matchId) {
        return repository.findByMatchIdOrderByIdDesc(matchId);
    }
}
