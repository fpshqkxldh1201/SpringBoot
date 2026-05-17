package com.backendproject.chess.controller;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class TournamentsController {

    @GetMapping("/tournaments")
    public String tournaments(Model model) {
        model.addAttribute("pageTitle",      "Tournaments — ChessKnight");
        model.addAttribute("pageDesc",       "From beginner cups to elite championships.");
        model.addAttribute("navTournaments", true);
        return "tournaments";
    }
}
