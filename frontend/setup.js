const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

console.log("🚀 Setting up Patient Appointment Booking Frontend...\n");

// Check if node_modules exists
if (!fs.existsSync("node_modules")) {
  console.log("📦 Installing dependencies...");
  try {
    execSync("npm install", { stdio: "inherit" });
    console.log("✅ Dependencies installed successfully!\n");
  } catch (error) {
    console.error("❌ Failed to install dependencies:", error.message);
    process.exit(1);
  }
} else {
  console.log("✅ Dependencies already installed!\n");
}

// Check if .env exists
if (!fs.existsSync(".env")) {
  console.log("📝 Creating .env file...");
  const envContent = `REACT_APP_API_BASE_URL=http://localhost:5000/api
REACT_APP_APP_NAME=Patient Appointment Booking
REACT_APP_VERSION=1.0.0`;

  fs.writeFileSync(".env", envContent);
  console.log("✅ .env file created!\n");
} else {
  console.log("✅ .env file already exists!\n");
}

// Check if Tailwind is properly configured
console.log("🎨 Checking Tailwind CSS configuration...");
if (fs.existsSync("tailwind.config.js") && fs.existsSync("postcss.config.js")) {
  console.log("✅ Tailwind CSS is properly configured!\n");
} else {
  console.log(
    "❌ Tailwind CSS configuration is missing. Please check the setup.\n"
  );
}

console.log("🎉 Frontend setup complete!");
console.log("\n📋 Next steps:");
console.log("1. Make sure your backend is running on http://localhost:5000");
console.log("2. Run: npm start");
console.log("3. Open: http://localhost:3000");
console.log("\n🔧 If you encounter issues:");
console.log(
  "- Delete node_modules and package-lock.json, then run npm install"
);
console.log("- Make sure all dependencies are installed");
console.log("- Check that your backend is running");
