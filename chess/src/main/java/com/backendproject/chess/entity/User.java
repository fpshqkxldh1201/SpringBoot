package com.backendproject.chess.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "user_id")
    private Long userId;

    @Column(name = "username", length = 50, nullable = false, unique = true)
    private String username;

    @Column(name = "email", length = 100, nullable = false, unique = true)
    private String email;

    @Column(name = "password_hash", length = 255)
    private String passwordHash;

    @Column(name = "title", length = 50)
    private String title;

    @Column(name = "avatar_url", length = 255)
    private String avatarUrl;

    @Column(name = "elo_blitz")
    private int eloBlitz = 1200;

    @Column(name = "elo_rapid")
    private int eloRapid = 1200;

    @Column(name = "elo_classical")
    private int eloClassical = 1200;

    @Column(name = "elo_bullet")
    private int eloBullet = 1200;

    @Column(name = "country_code", length = 2)
    private String countryCode;

    /**
     * 계정 상태
     * 'active' | 'banned' | 'suspended' | 'deleted'
     * 소프트 삭제: status = 'deleted'
     */
    @Column(name = "status", length = 20, nullable = false)
    private String status = "active";

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "last_login_at")
    private LocalDateTime lastLoginAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }

    // ── Getters & Setters ──

    public Long getUserId()              { return userId; }
    public void setUserId(Long userId)   { this.userId = userId; }

    public String getUsername()                { return username; }
    public void setUsername(String username)   { this.username = username; }

    public String getEmail()               { return email; }
    public void setEmail(String email)     { this.email = email; }

    public String getPasswordHash()                    { return passwordHash; }
    public void setPasswordHash(String passwordHash)   { this.passwordHash = passwordHash; }

    public String getTitle()             { return title; }
    public void setTitle(String title)   { this.title = title; }

    public String getAvatarUrl()                 { return avatarUrl; }
    public void setAvatarUrl(String avatarUrl)   { this.avatarUrl = avatarUrl; }

    public int getEloBlitz()               { return eloBlitz; }
    public void setEloBlitz(int eloBlitz)  { this.eloBlitz = eloBlitz; }

    public int getEloRapid()               { return eloRapid; }
    public void setEloRapid(int eloRapid)  { this.eloRapid = eloRapid; }

    public int getEloClassical()                   { return eloClassical; }
    public void setEloClassical(int eloClassical)  { this.eloClassical = eloClassical; }

    public int getEloBullet()                { return eloBullet; }
    public void setEloBullet(int eloBullet)  { this.eloBullet = eloBullet; }

    public String getCountryCode()                   { return countryCode; }
    public void setCountryCode(String countryCode)   { this.countryCode = countryCode; }

    public String getStatus()              { return status; }
    public void setStatus(String status)   { this.status = status; }

    public LocalDateTime getCreatedAt()                  { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt)    { this.createdAt = createdAt; }

    public LocalDateTime getLastLoginAt()                    { return lastLoginAt; }
    public void setLastLoginAt(LocalDateTime lastLoginAt)    { this.lastLoginAt = lastLoginAt; }
}
