-- Database schema export for GitHub Profile Analyzer

CREATE DATABASE IF NOT EXISTS github_analyzer
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE github_analyzer;

CREATE TABLE IF NOT EXISTS profiles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  github_username VARCHAR(255) NOT NULL UNIQUE,
  avatar_url VARCHAR(255),
  bio TEXT,
  location VARCHAR(255),
  company VARCHAR(255),
  blog VARCHAR(255),
  twitter_username VARCHAR(255),
  followers_count INT DEFAULT 0,
  following_count INT DEFAULT 0,
  public_repos_count INT DEFAULT 0,
  public_gists_count INT DEFAULT 0,
  total_stars INT DEFAULT 0,
  programming_languages JSON,
  top_repositories JSON,
  account_created_at DATETIME,
  last_analyzed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX(github_username),
  INDEX(created_at)
);
