# AI Mock Interview App - Setup Instructions

## 🚀 Quick Setup

### 1. Environment Variables
Create a `.env.local` file in the root directory:

```bash
# Get your free API key from: https://aistudio.google.com/app/apikey
NEXT_PUBLIC_GEMINI_API_KEY=your_gemini_api_key_here

# Number of interview questions to generate (optional, defaults to 5)
NEXT_PUBLIC_INTERVIEW_QUESTION_COUNT=5
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Run the App
```bash
npm run dev
```

## 🔧 Common Issues & Fixes

### ❌ "Missing GEMINI_API_KEY" Error
**Solution:** Add your API key to `.env.local` file
- Get free key from: https://aistudio.google.com/app/apikey
- Copy to `.env.local` as shown above

### ❌ "Quota exceeded" Error
**Solution:** The app automatically tries multiple models:
1. `gemini-1.5-flash` (free tier)
2. `gemini-1.5-flash-8b` (free tier)
3. `gemini-2.0-flash-lite` (free tier)
4. Falls back to paid models if needed

### ❌ "PDF parsing library not available" Error
**Solution:** This has been fixed with pdf-parse v1.1.1
- The app uses a compatible PDF parsing library
- Works with text-based PDFs
- Scanned PDFs need OCR conversion

### ❌ "Cannot find module" Errors
**Solution:** Reinstall dependencies
```bash
rm -rf node_modules package-lock.json
npm install
```

## 🎯 Features Working

✅ **PDF Resume Analysis**
- Upload PDF resumes
- Extract job position, description, experience
- AI-powered analysis

✅ **Interview Question Generation**
- Multiple AI models with fallback
- Custom questions based on job details
- Ideal answers included

✅ **Mock Interview Sessions**
- Real-time interview simulation
- Answer recording and feedback
- Performance ratings

## 🌐 Access the App

Once running, open: **http://localhost:3000**

## 📱 Usage

1. **Dashboard** - View and manage interviews
2. **Add New Interview** - Manual entry or CV upload
3. **Start Interview** - Begin mock session
4. **Review Feedback** - Get AI-powered analysis

## 🆘 Support

If you encounter issues:
1. Check console logs for detailed errors
2. Verify API key is correctly set
3. Ensure PDF files are text-based (not scanned)
4. Try refreshing the page after fixing issues
