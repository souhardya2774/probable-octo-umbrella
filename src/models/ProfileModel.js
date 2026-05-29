const pool = require('../config/database');

class ProfileModel {
  static formatDateTime(dateValue) {
    if (!dateValue) {
      return null;
    }

    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) {
      return null;
    }

    const pad = (value) => String(value).padStart(2, '0');
    const year = date.getUTCFullYear();
    const month = pad(date.getUTCMonth() + 1);
    const day = pad(date.getUTCDate());
    const hours = pad(date.getUTCHours());
    const minutes = pad(date.getUTCMinutes());
    const seconds = pad(date.getUTCSeconds());

    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  }

  static async create(profileData) {
    const connection = await pool.getConnection();
    try {
      const query = `
        INSERT INTO profiles (
          github_username, avatar_url, bio, location, company, blog,
          twitter_username, followers_count, following_count, public_repos_count,
          public_gists_count, total_stars, programming_languages, top_repositories,
          account_created_at, last_analyzed_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
      `;

      const [result] = await connection.execute(query, [
        profileData.github_username,
        profileData.avatar_url,
        profileData.bio,
        profileData.location,
        profileData.company,
        profileData.blog,
        profileData.twitter_username,
        profileData.followers_count,
        profileData.following_count,
        profileData.public_repos_count,
        profileData.public_gists_count,
        profileData.total_stars,
        JSON.stringify(profileData.programming_languages || []),
        JSON.stringify(profileData.top_repositories || []),
        ProfileModel.formatDateTime(profileData.account_created_at),
      ]);

      return result;
    } finally {
      connection.release();
    }
  }

  static async update(username, profileData) {
    const connection = await pool.getConnection();
    try {
      const query = `
        UPDATE profiles SET
          avatar_url = ?,
          bio = ?,
          location = ?,
          company = ?,
          blog = ?,
          twitter_username = ?,
          followers_count = ?,
          following_count = ?,
          public_repos_count = ?,
          public_gists_count = ?,
          total_stars = ?,
          programming_languages = ?,
          top_repositories = ?,
          last_analyzed_at = NOW()
        WHERE github_username = ?
      `;

      const [result] = await connection.execute(query, [
        profileData.avatar_url,
        profileData.bio,
        profileData.location,
        profileData.company,
        profileData.blog,
        profileData.twitter_username,
        profileData.followers_count,
        profileData.following_count,
        profileData.public_repos_count,
        profileData.public_gists_count,
        profileData.total_stars,
        JSON.stringify(profileData.programming_languages || []),
        JSON.stringify(profileData.top_repositories || []),
        username,
      ]);

      return result;
    } finally {
      connection.release();
    }
  }

  static async findByUsername(username) {
    const connection = await pool.getConnection();
    try {
      const [rows] = await connection.execute(
        'SELECT * FROM profiles WHERE github_username = ?',
        [username]
      );
      return rows.length > 0 ? rows[0] : null;
    } finally {
      connection.release();
    }
  }

  static async findAll(limit = 50, offset = 0) {
    const connection = await pool.getConnection();
    try {
      const safeLimit = Number.isInteger(limit) && limit > 0 ? limit : 50;
      const safeOffset = Number.isInteger(offset) && offset >= 0 ? offset : 0;
      const query = `SELECT * FROM profiles ORDER BY last_analyzed_at DESC LIMIT ${safeLimit} OFFSET ${safeOffset}`;
      const [rows] = await connection.query(query);
      return rows;
    } finally {
      connection.release();
    }
  }

  static async getTotalCount() {
    const connection = await pool.getConnection();
    try {
      const [rows] = await connection.execute('SELECT COUNT(*) as count FROM profiles');
      return rows[0].count;
    } finally {
      connection.release();
    }
  }

  static async delete(username) {
    const connection = await pool.getConnection();
    try {
      const [result] = await connection.execute(
        'DELETE FROM profiles WHERE github_username = ?',
        [username]
      );
      return result;
    } finally {
      connection.release();
    }
  }

  static async exists(username) {
    const profile = await this.findByUsername(username);
    return profile !== null;
  }
}

module.exports = ProfileModel;
