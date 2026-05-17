package com.backendproject.chess.controller;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class HomeController {

    @GetMapping("/")
    public String home(Model model) {
        model.addAttribute("pageTitle", "ChessKnight — Play. Compete. Conquer.");
        model.addAttribute("pageDesc",  "The world's premier chess community.");
        model.addAttribute("navHome",   true);
        return "index";
    }
}
