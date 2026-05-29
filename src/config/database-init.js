const pool = require('./database');

const initializeDatabase = async () => {
  try {
    const connection = await pool.getConnection();

    // Create profiles table
    await connection.execute(`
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
      )
    `);

    console.log('Database initialized successfully');
    connection.release();
  } catch (error) {
    console.error('Database initialization error:', error.message);
    throw error;
  }
};

module.exports = { initializeDatabase };
