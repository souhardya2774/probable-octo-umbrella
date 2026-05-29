require('dotenv').config();
const axios = require('axios');

const GITHUB_API_URL = 'https://api.github.com';
const TOKEN = process.env.GITHUB_TOKEN;

const githubAPI = axios.create({
  baseURL: GITHUB_API_URL,
  headers: {
    Authorization: TOKEN ? `token ${TOKEN}` : '',
    Accept: 'application/vnd.github.v3+json',
  },
});

class GitHubService {
  static async getProfileData(username) {
    try {
      const [userResponse, reposResponse] = await Promise.all([
        githubAPI.get(`/users/${username}`),
        githubAPI.get(`/users/${username}/repos?per_page=100&sort=stars`),
      ]);

      const user = userResponse.data;
      const repos = reposResponse.data;

      return {
        github_username: user.login,
        avatar_url: user.avatar_url,
        bio: user.bio,
        location: user.location,
        company: user.company,
        blog: user.blog,
        twitter_username: user.twitter_username,
        followers_count: user.followers,
        following_count: user.following,
        public_repos_count: user.public_repos,
        public_gists_count: user.public_gists,
        account_created_at: user.created_at,
        total_stars: repos.reduce((sum, repo) => sum + repo.stargazers_count, 0),
        programming_languages: this.extractLanguages(repos),
        top_repositories: this.extractTopRepositories(repos),
      };
    } catch (error) {
      if (error.response?.status === 404) {
        throw new Error(`GitHub user '${username}' not found`);
      }
      if (error.response?.status === 403) {
        throw new Error('GitHub API rate limit exceeded. Please try again later.');
      }
      throw new Error(`Failed to fetch GitHub profile: ${error.message}`);
    }
  }

  static extractLanguages(repos) {
    const languageMap = {};

    repos.forEach((repo) => {
      if (repo.language) {
        languageMap[repo.language] = (languageMap[repo.language] || 0) + 1;
      }
    });

    return Object.entries(languageMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([language, count]) => ({ language, count }));
  }

  static extractTopRepositories(repos) {
    return repos
      .slice(0, 10)
      .map((repo) => ({
        name: repo.name,
        url: repo.html_url,
        description: repo.description,
        language: repo.language,
        stars: repo.stargazers_count,
        forks: repo.forks_count,
      }));
  }

  static async validateUsername(username) {
    if (!username || typeof username !== 'string') {
      return false;
    }
    if (username.length > 39 || username.length < 1) {
      return false;
    }
    // GitHub usernames can only contain alphanumeric characters and hyphens
    return /^[a-zA-Z0-9-]+$/.test(username);
  }
}

module.exports = GitHubService;
