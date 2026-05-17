package com.backendproject.chess.controller;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class LiveGamesController {

    @GetMapping("/live-games")
    public String liveGames(Model model) {
        model.addAttribute("pageTitle",    "Live Games — ChessKnight");
        model.addAttribute("pageDesc",     "Watch grandmasters compete in real-time.");
        model.addAttribute("navLiveGames", true);
        return "live-games";
    }
}
