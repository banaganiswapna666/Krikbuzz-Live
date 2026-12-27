
package com.krikbuzz.service;

import com.krikbuzz.entity.Match;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Service
public class PredictionService {

    public Map<String, Object> predictWinner(Match match) {

        Map<String, Object> prediction = new HashMap<>();

        int team1Runs = extractRuns(match.getTeam1Score());
        int team2Runs = extractRuns(match.getTeam2Score());

        int totalRuns = team1Runs + team2Runs;

        int team1Probability = 50;

        if (totalRuns > 0) {
            team1Probability =
                    (team1Runs * 100) / totalRuns;
        }

        int team2Probability = 100 - team1Probability;

        prediction.put("team1", match.getTeam1());
        prediction.put("team2", match.getTeam2());

        prediction.put("team1Probability", team1Probability);
        prediction.put("team2Probability", team2Probability);

        return prediction;
    }

    private int extractRuns(String score) {

        if (score == null || score.isEmpty()) {
            return 0;
        }

        try {
            return Integer.parseInt(score.split("/")[0]);
        } catch (NumberFormatException e) {
            return 0;
        }
    }
}
