package com.backendproject.chess.controller;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class PlayController {

    @GetMapping("/play")
    public String play(Model model) {
        model.addAttribute("pageTitle", "Play Chess — ChessKnight");
        model.addAttribute("pageDesc",  "Play chess online against real opponents.");
        return "play";
    }
}
