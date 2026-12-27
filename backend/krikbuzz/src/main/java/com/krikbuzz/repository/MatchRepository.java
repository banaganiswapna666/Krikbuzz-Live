package com.krikbuzz.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.krikbuzz.entity.Match;

public interface MatchRepository extends JpaRepository<Match, Long> {

}
