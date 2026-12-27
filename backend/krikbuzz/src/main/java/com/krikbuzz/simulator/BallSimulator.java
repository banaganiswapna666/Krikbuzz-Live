
package com.krikbuzz.simulator;

import org.springframework.stereotype.Component;

@Component
public class BallSimulator {

    public int generateRuns() {
        int[] possibleRuns = {0, 0, 1, 1, 2, 2, 3, 4, 4, 6};

        int randomIndex = (int) (Math.random() * possibleRuns.length);

        return possibleRuns[randomIndex];
    }

    public String generateEventType(int runs) {

        if (runs == 4) {
            return "FOUR";
        }

        if (runs == 6) {
            return "SIX";
        }

        return "RUN";
    }

    public String generateCommentary(int runs) {

        if (runs == 0) {
            return "Dot ball! Good delivery.";
        }

        if (runs == 4) {
            return "Beautiful boundary!";
        }

        if (runs == 6) {
            return "What a massive six!";
        }

        return runs + " run(s) taken.";
    }
}
