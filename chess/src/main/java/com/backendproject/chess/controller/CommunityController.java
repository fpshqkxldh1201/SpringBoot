package com.backendproject.chess.controller;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class CommunityController {

    @GetMapping("/community")
    public String community(Model model) {
        model.addAttribute("pageTitle",    "Community — ChessKnight");
        model.addAttribute("pageDesc",     "Connect with millions of chess enthusiasts.");
        model.addAttribute("navCommunity", true);
        return "community";
    }
}
