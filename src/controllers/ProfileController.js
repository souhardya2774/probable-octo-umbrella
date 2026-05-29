const ProfileModel = require('../models/ProfileModel');
const GitHubService = require('../services/GitHubService');
const { sendSuccess, sendError } = require('../utils/response');

class ProfileController {
  static safeParseJSON(value) {
    if (!value) {
      return [];
    }

    if (typeof value === 'string') {
      try {
        return JSON.parse(value);
      } catch (err) {
        return [];
      }
    }

    if (typeof value === 'object') {
      return value;
    }

    return [];
  }

  static async analyzeProfile(req, res) {
    try {
      const { username } = req.params;

      // Validate username
      const isValidUsername = await GitHubService.validateUsername(username);
      if (!isValidUsername) {
        return sendError(res, 'Invalid GitHub username', 400);
      }

      // Fetch GitHub profile data
      const profileData = await GitHubService.getProfileData(username);

      // Check if profile exists
      const existingProfile = await ProfileModel.findByUsername(username);

      if (existingProfile) {
        // Update existing profile
        await ProfileModel.update(username, profileData);
      } else {
        // Create new profile
        await ProfileModel.create(profileData);
      }

      // Fetch the saved profile
      const savedProfile = await ProfileModel.findByUsername(username);

      // Parse JSON fields
      if (savedProfile) {
        savedProfile.programming_languages = ProfileController.safeParseJSON(savedProfile.programming_languages);
        savedProfile.top_repositories = ProfileController.safeParseJSON(savedProfile.top_repositories);
      }

      return sendSuccess(
        res,
        {
          message: existingProfile ? 'Profile updated successfully' : 'Profile analyzed and saved successfully',
          profile: savedProfile,
        },
        existingProfile ? 200 : 201
      );
    } catch (error) {
      return sendError(res, error.message, 400);
    }
  }

  static async getSingleProfile(req, res) {
    try {
      const { username } = req.params;

      const profile = await ProfileModel.findByUsername(username);

      if (!profile) {
        return sendError(res, `Profile for user '${username}' not found in database`, 404);
      }

      // Parse JSON fields
      profile.programming_languages = ProfileController.safeParseJSON(profile.programming_languages);
      profile.top_repositories = ProfileController.safeParseJSON(profile.top_repositories);

      return sendSuccess(res, { profile });
    } catch (error) {
      return sendError(res, error.message, 500);
    }
  }

  static async getAllProfiles(req, res) {
    try {
      const page = Math.max(1, parseInt(req.query.page) || 1);
      const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
      const offset = (page - 1) * limit;

      const [profiles, totalCount] = await Promise.all([
        ProfileModel.findAll(limit, offset),
        ProfileModel.getTotalCount(),
      ]);

      // Parse JSON fields for all profiles
      const parsedProfiles = profiles.map((profile) => ({
        ...profile,
        programming_languages: ProfileController.safeParseJSON(profile.programming_languages),
        top_repositories: ProfileController.safeParseJSON(profile.top_repositories),
      }));

      const totalPages = Math.ceil(totalCount / limit);

      return sendSuccess(res, {
        profiles: parsedProfiles,
        pagination: {
          page,
          limit,
          totalCount,
          totalPages,
        },
      });
    } catch (error) {
      return sendError(res, error.message, 500);
    }
  }

  static async deleteProfile(req, res) {
    try {
      const { username } = req.params;

      const profile = await ProfileModel.findByUsername(username);
      if (!profile) {
        return sendError(res, `Profile for user '${username}' not found`, 404);
      }

      await ProfileModel.delete(username);

      return sendSuccess(res, {
        message: `Profile for user '${username}' deleted successfully`,
      });
    } catch (error) {
      return sendError(res, error.message, 500);
    }
  }

  static async getStatistics(req, res) {
    try {
      const totalProfiles = await ProfileModel.getTotalCount();
      const profiles = await ProfileModel.findAll(1000, 0);

      const stats = {
        totalProfiles,
        totalFollowers: profiles.reduce((sum, p) => sum + p.followers_count, 0),
        totalFollowing: profiles.reduce((sum, p) => sum + p.following_count, 0),
        totalRepositories: profiles.reduce((sum, p) => sum + p.public_repos_count, 0),
        totalStars: profiles.reduce((sum, p) => sum + p.total_stars, 0),
        averageFollowers: totalProfiles > 0 ? Math.round(
          profiles.reduce((sum, p) => sum + p.followers_count, 0) / totalProfiles
        ) : 0,
      };

      return sendSuccess(res, { statistics: stats });
    } catch (error) {
      return sendError(res, error.message, 500);
    }
  }
}

module.exports = ProfileController;
