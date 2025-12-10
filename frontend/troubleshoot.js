const fs = require("fs");
const path = require("path");

console.log("🔍 Frontend Troubleshooting Diagnostic\n");

// Check essential files
const essentialFiles = [
  "package.json",
  "tsconfig.json",
  "tailwind.config.js",
  "postcss.config.js",
  ".env",
  "src/index.tsx",
  "src/App.tsx",
  "src/index.css",
  "public/index.html",
];

console.log("📁 Checking essential files:");
essentialFiles.forEach((file) => {
  if (fs.existsSync(file)) {
    console.log(`✅ ${file}`);
  } else {
    console.log(`❌ ${file} - MISSING!`);
  }
});

// Check dependencies
console.log("\n📦 Checking key dependencies:");
try {
  const packageJson = JSON.parse(fs.readFileSync("package.json", "utf8"));
  const keyDeps = [
    "react",
    "react-dom",
    "react-router-dom",
    "typescript",
    "tailwindcss",
    "axios",
    "react-hot-toast",
    "lucide-react",
  ];

  keyDeps.forEach((dep) => {
    if (packageJson.dependencies[dep]) {
      console.log(`✅ ${dep}: ${packageJson.dependencies[dep]}`);
    } else {
      console.log(`❌ ${dep} - MISSING!`);
    }
  });
} catch (error) {
  console.log("❌ Could not read package.json");
}

// Check node_modules
console.log("\n📂 Checking node_modules:");
if (fs.existsSync("node_modules")) {
  console.log("✅ node_modules directory exists");

  // Check specific important modules
  const importantModules = ["react", "tailwindcss", "typescript"];
  importantModules.forEach((mod) => {
    if (fs.existsSync(`node_modules/${mod}`)) {
      console.log(`✅ ${mod} module installed`);
    } else {
      console.log(`❌ ${mod} module missing`);
    }
  });
} else {
  console.log("❌ node_modules directory missing - run npm install");
}

// Check environment variables
console.log("\n🔧 Checking environment configuration:");
if (fs.existsSync(".env")) {
  const envContent = fs.readFileSync(".env", "utf8");
  if (envContent.includes("REACT_APP_API_BASE_URL")) {
    console.log("✅ API base URL configured");
  } else {
    console.log("❌ API base URL missing in .env");
  }
} else {
  console.log("❌ .env file missing");
}

console.log("\n🚀 Recommended fixes:");
console.log("1. If node_modules is missing: npm install");
console.log(
  "2. If dependencies are missing: npm install --save <missing-package>"
);
console.log("3. If .env is missing: copy from .env.example");
console.log(
  "4. If Tailwind issues: npm install tailwindcss postcss autoprefixer"
);
console.log(
  "5. Clear cache: rm -rf node_modules package-lock.json && npm install"
);

console.log("\n📞 Still having issues?");
console.log("- Check the console for specific error messages");
console.log("- Ensure backend is running on http://localhost:5000");
console.log("- Try running: npm start --verbose");
