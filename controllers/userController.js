function createUserController({ usersCollection }) {
  return {
    async getProfile(req, res) {
      try {
        const user = await usersCollection.findOne(
          { email: req.user.email.toLowerCase() },
          { projection: { password: 0 } }
        );

        if (!user) {
          return res.status(404).json({ message: "User not found." });
        }

        return res.status(200).json({
          user: {
            id: String(user._id),
            name: user.name,
            email: user.email,
            createdAt: user.createdAt,
          },
        });
      } catch (error) {
        console.error("Get profile error:", error);
        return res.status(500).json({ message: "Failed to fetch user profile." });
      }
    },
  };
}

module.exports = { createUserController };
