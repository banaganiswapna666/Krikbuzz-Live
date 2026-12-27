
package com.krikbuzz.controller;

import com.krikbuzz.entity.BallEvent;
import com.krikbuzz.service.BallSimulatorService;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/matches")
@CrossOrigin(origins = "*")
public class BallSimulatorController {

    private final BallSimulatorService simulatorService;

    public BallSimulatorController(
            BallSimulatorService simulatorService) {
        this.simulatorService = simulatorService;
    }

    @PostMapping("/{matchId}/simulate")
    public BallEvent simulateBall(@PathVariable Long matchId) {
        return simulatorService.simulateBall(matchId);
    }
}
