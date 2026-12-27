package com.krikbuzz.repository;

import com.krikbuzz.entity.BallEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface BallEventRepository extends JpaRepository<BallEvent, Long> {

    List<BallEvent> findByMatchIdOrderByIdDesc(Long matchId);

}