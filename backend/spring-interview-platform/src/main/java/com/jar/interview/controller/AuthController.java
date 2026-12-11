package com.jar.interview.controller;

import com.jar.interview.model.User;
import com.jar.interview.repository.UserRepository;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

@Controller
public class AuthController {
  private final UserRepository users; private final PasswordEncoder encoder; private final AuthenticationManager authenticationManager;
  public AuthController(UserRepository users, PasswordEncoder encoder, AuthenticationManager authenticationManager) { this.users=users; this.encoder=encoder; this.authenticationManager=authenticationManager; }
  @GetMapping("/login") String login(){ return "login"; }
  @GetMapping("/register") String form(){ return "register"; }
  @PostMapping("/register") String register(@RequestParam String name, @RequestParam String email, @RequestParam String password, Model model, HttpServletRequest request) {
    String normalized=email.trim().toLowerCase(); if(users.findByEmail(normalized).isPresent()){ model.addAttribute("error","An account already exists for that email."); return "register"; }
    User u=new User(); u.setName(name.trim()); u.setEmail(normalized); u.setPassword(encoder.encode(password)); users.save(u); loginUser(normalized,password,request); return "redirect:/";
  }
  @GetMapping("/forgot-password") String forgot(){ return "forgot-password"; }
  @PostMapping("/forgot-password") String reset(@RequestParam String email, @RequestParam String password, @RequestParam String confirmPassword, Model model) {
    if(!password.equals(confirmPassword)){ model.addAttribute("error","Passwords do not match."); return "forgot-password"; }
    if(password.length()<8){ model.addAttribute("error","Use at least 8 characters."); return "forgot-password"; }
    users.findByEmail(email.trim().toLowerCase()).ifPresent(u->{u.setPassword(encoder.encode(password));users.save(u);});
    model.addAttribute("success","If an account exists for that email, its password has been updated. You can now sign in."); return "forgot-password";
  }
  private void loginUser(String email,String password,HttpServletRequest request){ Authentication auth=authenticationManager.authenticate(UsernamePasswordAuthenticationToken.unauthenticated(email,password)); SecurityContext context=SecurityContextHolder.createEmptyContext(); context.setAuthentication(auth); SecurityContextHolder.setContext(context); request.getSession(true).setAttribute("SPRING_SECURITY_CONTEXT",context); }
}
