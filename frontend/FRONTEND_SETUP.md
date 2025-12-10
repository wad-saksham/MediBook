# Frontend Setup Guide

## 🚀 Quick Setup

### Option 1: Automated Setup

```bash
cd frontend
npm run setup
npm start
```

### Option 2: Manual Setup

```bash
cd frontend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Start development server
npm start
```

## 🔧 Troubleshooting

### Common Issues & Solutions

#### 1. Dependencies Not Installing

```bash
# Clear cache and reinstall
npm run clean
# or manually:
rm -rf node_modules package-lock.json
npm install
```

#### 2. Tailwind CSS Not Working

```bash
# Reinstall Tailwind
npm install tailwindcss postcss autoprefixer
```

#### 3. TypeScript Errors

```bash
# Check TypeScript configuration
npm run troubleshoot
```

#### 4. Module Not Found Errors

```bash
# Install missing dependencies
npm install react react-dom react-router-dom
npm install axios react-hot-toast lucide-react
npm install tailwindcss postcss autoprefixer
npm install @types/react @types/react-dom @types/node
```

### Diagnostic Commands

```bash
# Run diagnostic check
npm run troubleshoot

# Start with verbose logging
npm start --verbose

# Check package versions
npm list
```

## 📁 Required Files Checklist

- ✅ `package.json` - Dependencies and scripts
- ✅ `tsconfig.json` - TypeScript configuration
- ✅ `tailwind.config.js` - Tailwind CSS configuration
- ✅ `postcss.config.js` - PostCSS configuration
- ✅ `.env` - Environment variables
- ✅ `src/index.tsx` - React entry point
- ✅ `src/App.tsx` - Main App component
- ✅ `src/index.css` - Global styles with Tailwind
- ✅ `public/index.html` - HTML template

## 🌐 Environment Variables

Create `.env` file with:

```env
REACT_APP_API_BASE_URL=http://localhost:5000/api
REACT_APP_APP_NAME=Patient Appointment Booking
REACT_APP_VERSION=1.0.0
```

## 📦 Key Dependencies

### Production Dependencies

- `react` & `react-dom` - React framework
- `react-router-dom` - Client-side routing
- `typescript` - Type safety
- `axios` - HTTP client
- `react-hot-toast` - Notifications
- `lucide-react` - Icons
- `tailwindcss` - CSS framework
- `date-fns` - Date utilities

### Development Dependencies

- `@types/react` - React TypeScript types
- `@types/react-dom` - React DOM TypeScript types
- `@types/node` - Node.js TypeScript types
- `react-scripts` - Create React App scripts

## 🎯 Next Steps After Setup

1. **Verify Backend Connection**

   - Ensure backend is running on `http://localhost:5000`
   - Test API endpoint: `curl http://localhost:5000/health`

2. **Test Frontend**

   - Open `http://localhost:3000`
   - Try mock login buttons
   - Navigate between pages

3. **Complete Remaining Pages**
   - Doctors listing page
   - Booking page with time slot selection
   - Appointments management page
   - Admin dashboard

## 🆘 Still Having Issues?

1. **Check Console Errors**

   - Open browser developer tools
   - Look for specific error messages
   - Check Network tab for API calls

2. **Verify File Structure**

   ```
   frontend/
   ├── public/
   │   ├── index.html
   │   └── favicon.ico
   ├── src/
   │   ├── components/
   │   ├── pages/
   │   ├── context/
   │   ├── services/
   │   ├── types/
   │   ├── App.tsx
   │   ├── index.tsx
   │   └── index.css
   ├── package.json
   ├── tsconfig.json
   ├── tailwind.config.js
   └── postcss.config.js
   ```

3. **Contact Support**
   - Check the main README.md
   - Review SETUP_INSTRUCTIONS.md
   - Create an issue with error details

## ✅ Success Indicators

When everything is working correctly:

- ✅ `npm start` runs without errors
- ✅ Browser opens to `http://localhost:3000`
- ✅ No console errors in browser
- ✅ Tailwind CSS styles are applied
- ✅ Mock login buttons work
- ✅ Navigation between pages works
- ✅ API calls to backend succeed
