package com.backendproject.chess.controller;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class LeaderboardController {

    @GetMapping("/leaderboard")
    public String leaderboard(Model model) {
        model.addAttribute("pageTitle",      "Leaderboard — ChessKnight");
        model.addAttribute("pageDesc",       "Global chess rankings by ELO.");
        model.addAttribute("navLeaderboard", true);
        return "leaderboard";
    }
}
