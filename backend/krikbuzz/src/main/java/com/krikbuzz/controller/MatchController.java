package com.krikbuzz.controller;


import java.util.List;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;

import com.krikbuzz.entity.Match;
import com.krikbuzz.service.MatchService;

@RestController
@RequestMapping("/api/matches")
@CrossOrigin(origins = "*")
public class MatchController {

    private final MatchService matchService;

    public MatchController(MatchService matchService) {
        this.matchService = matchService;
    }

    @PostMapping
    public Match createMatch(@RequestBody Match match) {
        return matchService.saveMatch(match);
    }

    @GetMapping
    public List<Match> getAllMatches() {
        return matchService.getAllMatches();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Match> getMatchById(@PathVariable Long id) {
        Match match = matchService.getMatchById(id);

        if (match == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(match);
    }

    @DeleteMapping("/{id}")
    public void deleteMatch(@PathVariable Long id) {
        matchService.deleteMatch(id);
    }
    @PutMapping("/{id}")
    public ResponseEntity<Match> updateMatch(
        @PathVariable Long id,
        @RequestBody Match updatedMatch) {

    Match existingMatch = matchService.getMatchById(id);

    if (existingMatch == null) {
        return ResponseEntity.notFound().build();
    }

    existingMatch.setTeam1(updatedMatch.getTeam1());
    existingMatch.setTeam2(updatedMatch.getTeam2());
    existingMatch.setMatchStatus(updatedMatch.getMatchStatus());
    existingMatch.setVenue(updatedMatch.getVenue());
    existingMatch.setTeam1Score(updatedMatch.getTeam1Score());
    existingMatch.setTeam2Score(updatedMatch.getTeam2Score());
    existingMatch.setOvers(updatedMatch.getOvers());

    Match savedMatch = matchService.saveMatch(existingMatch);

    return ResponseEntity.ok(savedMatch);
        }
    }