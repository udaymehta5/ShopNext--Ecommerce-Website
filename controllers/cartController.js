function createCartController({ cartCollection }) {
  return {
    async getCart(req, res) {
      try {
        const items = await cartCollection
          .find({ userId: req.user.userId })
          .sort({ updatedAt: -1 })
          .toArray();
        return res.status(200).json({ items });
      } catch (error) {
        console.error("Get cart error:", error);
        return res.status(500).json({ message: "Failed to fetch cart." });
      }
    },

    async addToCart(req, res) {
      try {
        const { productId, title, price, image } = req.body;
        if (!productId || !title || !price || !image) {
          return res.status(400).json({ message: "Invalid product payload." });
        }

        const existingItem = await cartCollection.findOne({
          userId: req.user.userId,
          productId,
        });

        if (existingItem) {
          await cartCollection.updateOne(
            { _id: existingItem._id },
            { $inc: { quantity: 1 }, $set: { updatedAt: new Date() } }
          );
        } else {
          await cartCollection.insertOne({
            userId: req.user.userId,
            productId,
            title,
            price: Number(price),
            image,
            quantity: 1,
            updatedAt: new Date(),
          });
        }

        return res.status(200).json({ message: "Product added to cart." });
      } catch (error) {
        console.error("Add cart error:", error);
        return res.status(500).json({ message: "Failed to add product to cart." });
      }
    },

    async removeFromCart(req, res) {
      try {
        const { productId } = req.params;
        await cartCollection.deleteOne({
          userId: req.user.userId,
          productId,
        });
        return res.status(200).json({ message: "Product removed from cart." });
      } catch (error) {
        console.error("Remove cart error:", error);
        return res.status(500).json({ message: "Failed to remove product." });
      }
    },
  };
}

module.exports = { createCartController };
