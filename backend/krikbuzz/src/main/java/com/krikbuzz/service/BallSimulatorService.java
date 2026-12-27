
package com.krikbuzz.service;

import com.krikbuzz.entity.BallEvent;
import com.krikbuzz.entity.Match;
import com.krikbuzz.repository.BallEventRepository;
import com.krikbuzz.repository.MatchRepository;
import com.krikbuzz.simulator.BallSimulator;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class BallSimulatorService {

    private final BallEventRepository ballEventRepository;
    private final MatchRepository matchRepository;
    private final BallSimulator ballSimulator;
    private final WebSocketService webSocketService;

    public BallSimulatorService(
        BallEventRepository ballEventRepository,
        MatchRepository matchRepository,
        BallSimulator ballSimulator,
        WebSocketService webSocketService) {

    this.ballEventRepository = ballEventRepository;
    this.matchRepository = matchRepository;
    this.ballSimulator = ballSimulator;
    this.webSocketService = webSocketService;
}

    @Transactional
    public BallEvent simulateBall(Long matchId) {

        Match match = matchRepository.findById(matchId)
                .orElseThrow(() ->
                        new RuntimeException("Match not found"));

        if (!"Live".equalsIgnoreCase(match.getMatchStatus())) {
            throw new RuntimeException("Match is not live");
        }

        List<BallEvent> previousEvents =
                ballEventRepository.findByMatchIdOrderByIdDesc(matchId);

        String battingTeam = match.getTeam1();

        if (!previousEvents.isEmpty()
                && previousEvents.get(0).getBattingTeam() != null) {
            battingTeam = previousEvents.get(0).getBattingTeam();
        }

        int over = 0;
        int ball = 0;

        if (match.getOvers() != null
                && match.getOvers().contains(".")) {

            String[] parts = match.getOvers().split("\\.");

            over = Integer.parseInt(parts[0]);
            ball = Integer.parseInt(parts[1]);
        }

        ball++;

        if (ball >= 6) {
            over++;
            ball = 0;
        }

        int runs = ballSimulator.generateRuns();

        String eventType = ballSimulator.generateEventType(runs);

        String commentary = ballSimulator.generateCommentary(runs);

        BallEvent event = new BallEvent();

        event.setMatchId(matchId);
        event.setBattingTeam(battingTeam);
        event.setOverNumber(ball == 0 ? over - 1 : over);
        event.setBallNumber(ball == 0 ? 6 : ball);
        event.setRuns(runs);
        event.setEventType(eventType);
        event.setCommentary(commentary);

        String currentScore = battingTeam.equals(match.getTeam1())
                ? match.getTeam1Score()
                : match.getTeam2Score();

        int totalRuns = 0;
        int wickets = 0;

        if (currentScore != null && currentScore.contains("/")) {
            String[] scoreParts = currentScore.split("/");
            totalRuns = Integer.parseInt(scoreParts[0]);
            wickets = Integer.parseInt(scoreParts[1]);
        }

        totalRuns += runs;

        String updatedScore = totalRuns + "/" + wickets;

        if (battingTeam.equals(match.getTeam1())) {
            match.setTeam1Score(updatedScore);
        } else if (battingTeam.equals(match.getTeam2())) {
            match.setTeam2Score(updatedScore);
        }

        match.setOvers(over + "." + ball);

        matchRepository.save(match);

        BallEvent savedEvent = ballEventRepository.save(event);

webSocketService.sendBallUpdate(matchId, savedEvent);

return savedEvent;
    }
}
