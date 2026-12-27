package com.krikbuzz.service;

import com.krikbuzz.entity.BallEvent;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

@Service
public class WebSocketService {

    private final SimpMessagingTemplate messagingTemplate;

    public WebSocketService(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    public void sendBallUpdate(Long matchId, BallEvent event) {
        messagingTemplate.convertAndSend(
                "/topic/match/" + matchId,
                event
        );
    }
}