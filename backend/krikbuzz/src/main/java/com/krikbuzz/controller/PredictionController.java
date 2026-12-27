
package com.krikbuzz.controller;

import com.krikbuzz.entity.Match;
import com.krikbuzz.repository.MatchRepository;
import com.krikbuzz.service.PredictionService;

import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/matches")
@CrossOrigin(origins = "http://localhost:5173")
public class PredictionController {

    private final MatchRepository matchRepository;
    private final PredictionService predictionService;

    public PredictionController(
            MatchRepository matchRepository,
            PredictionService predictionService) {

        this.matchRepository = matchRepository;
        this.predictionService = predictionService;
    }

    @GetMapping("/{id}/prediction")
    public Map<String, Object> getPrediction(
            @PathVariable Long id) {

        Match match = matchRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Match not found"));

        return predictionService.predictWinner(match);
    }
}

