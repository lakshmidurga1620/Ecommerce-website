import mongoose from "mongoose";
import dotenv from "dotenv";
import path from "path";
import { v2 as cloudinary } from "cloudinary";
import productModel from "./models/productModel.js";

dotenv.config();

// Cloudinary config
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_SECRET_KEY,
});

// Product data
const products = [];

for (let i = 1; i <= 52; i++) {
  products.push({
    name: `Product ${i}`,
    description:
      "A lightweight, comfortable cotton product for daily wear.",
    price: 100 + i * 5,
    image: [`p_img${i}.png`],
    category:
      i % 3 === 0 ? "Kids" : i % 2 === 0 ? "Women" : "Men",
    subCategory:
      i % 4 === 0
        ? "Winterwear"
        : i % 2 === 0
        ? "Bottomwear"
        : "Topwear",
    sizes: ["S", "M", "L", "XL"],
    bestSeller: i <= 6,
    date: Date.now(),
  });
}

const seedProducts = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Database Connected");

    await productModel.deleteMany({});
    console.log("Old products deleted");

    for (const product of products) {
      const uploadedImages = [];

      for (const imageName of product.image) {
        const imagePath = path.join(
          process.cwd(),
          "..",
          "frontend",
          "src",
          "assets",
          "frontend_assets",
          imageName
        );

        console.log(`Uploading ${imageName}...`);

        const uploadResult = await cloudinary.uploader.upload(
          imagePath,
          { resource_type: "image" }
        );

        uploadedImages.push(uploadResult.secure_url);
      }

      const newProduct = new productModel({
        name: product.name,
        description: product.description,
        price: product.price,
        image: uploadedImages,
        category: product.category,
        subCategory: product.subCategory,
        sizes: product.sizes,
        bestSeller: product.bestSeller,
        date: product.date,
      });

      await newProduct.save();
      console.log(`${product.name} added`);
    }

    console.log("All products inserted successfully!");
    process.exit(0);
  } catch (error) {
    console.log(error);
    process.exit(1);
  }
};

seedProducts();