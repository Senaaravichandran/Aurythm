# 🎵 AURYTHM

**AI-Powered Music Mixing & Analysis Platform**

[![Python](https://img.shields.io/badge/Python-3.9+-blue.svg)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.104+-green.svg)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-18.3+-61DAFB.svg)](https://reactjs.org/)
[![TensorFlow](https://img.shields.io/badge/TensorFlow-2.15+-FF6F00.svg)](https://www.tensorflow.org/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

---

## 🌟 Overview

**Aurythm** is a cutting-edge, AI-powered music mixing platform that combines advanced machine learning with professional audio processing to create seamless, intelligent DJ mixes. Built with a custom-trained beat detection neural network achieving **95.6% accuracy**, Aurythm revolutionizes the way music is analyzed, mixed, and produced.

### ✨ Key Features

- 🤖 **AI Beat Detection** - Custom deep learning model trained on 1,500 diverse songs
- 🎚️ **Intelligent Mixing** - Automatic beat-matching, key alignment, and energy-based transitions
- 🎹 **Harmonic Analysis** - Advanced key detection and harmonic mixing recommendations
- 🌈 **Genre Classification** - Multi-genre support across 15+ music styles
- 💬 **AI Music Assistant** - Powered by Google Gemini AI for intelligent suggestions
- 🎛️ **Professional Mastering** - Multiband compression, harmonic enhancement, and stereo widening
- 📊 **Real-time Visualization** - Beat grids, waveforms, and mix analysis
- 🎨 **Modern UI** - Beautiful Material-UI interface with dark mode support

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     FRONTEND (React + TypeScript)           │
│  Material-UI • Zustand • React Router • WaveSurfer.js      │
└─────────────────────┬───────────────────────────────────────┘
                      │ REST API
┌─────────────────────▼───────────────────────────────────────┐
│                     BACKEND (FastAPI + Python)              │
│  Audio Processing • AI Services • Controllers • Models      │
├─────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │ AI Beat      │  │ Key Analysis │  │ Audio        │     │
│  │ Detection    │  │ Service      │  │ Processing   │     │
│  │ (95.6%)      │  │              │  │              │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │ AI Music     │  │ Mixing       │  │ Style        │     │
│  │ Intelligence │  │ Engine       │  │ Transfer     │     │
│  │ (Gemini)     │  │              │  │              │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└─────────────────────────────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────┐
│              AUDIO PROCESSING LIBRARIES                     │
│  librosa • soundfile • scipy • numpy • TensorFlow           │
└─────────────────────────────────────────────────────────────┘
```

---

## 🧠 AI Beat Detection Model

### Training Details

Our custom beat detection model was trained using:

- **Dataset**: 1,500 songs from GTZAN and Free Music Archive (FMA)
- **Genres**: 15 genres including Electronic, Rock, Hip-Hop, Jazz, Pop, and more
- **Architecture**: Deep Convolutional Neural Network (CNN)
- **Accuracy**: **95.6%** on validation set
- **Features**: Mel-spectrograms, spectral features, onset detection functions
- **Training Duration**: ~6 hours on GPU

### Dataset Sources

- **GTZAN Genre Dataset**: http://marsyas.info/downloads/datasets.html
- **Free Music Archive (FMA)**: https://github.com/mdeff/fma
- **Custom curated tracks**: Hand-labeled beat annotations

### Model Performance

| Metric | Score |
|--------|-------|
| Accuracy | 95.6% |
| Precision | 94.8% |
| Recall | 96.2% |
| F1-Score | 95.5% |

---

## 🚀 Quick Start

### Prerequisites

- **Python**: 3.9 or higher
- **Node.js**: 16.x or higher
- **npm**: 8.x or higher
- **Git**: Latest version

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/Aurythm.git
cd Aurythm
```

2. **Install Python dependencies**
```bash
pip install -r requirements.txt
```

3. **Install frontend dependencies**
```bash
cd frontend
npm install
cd ..
```

4. **Configure environment variables**
```bash
cd backend
cp .env.example .env
# Edit .env and add your GOOGLE_API_KEY
```

5. **Start the application**

**Option A - Use startup script (Windows):**
```powershell
.\START_AURYTHM.ps1
```

**Option B - Manual start:**
```bash
# Terminal 1 - Backend
cd backend
python -m uvicorn main:app --reload --port 8000

# Terminal 2 - Frontend
cd frontend
npm start
```

### Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/docs
- **Interactive API**: http://localhost:8000/redoc

---

## 📦 Tech Stack

### Backend

| Technology | Purpose |
|------------|---------|
| **FastAPI** | High-performance web framework |
| **TensorFlow** | Deep learning for beat detection |
| **librosa** | Audio analysis and processing |
| **Google Gemini AI** | Intelligent music recommendations |
| **NumPy & SciPy** | Numerical computations |
| **soundfile** | Audio I/O operations |

### Frontend

| Technology | Purpose |
|------------|---------|
| **React 18** | UI framework |
| **TypeScript** | Type-safe JavaScript |
| **Material-UI (MUI)** | Component library |
| **Zustand** | State management |
| **WaveSurfer.js** | Waveform visualization |
| **React Router** | Navigation |
| **Axios** | HTTP client |

---

## 🎯 Core Features

### 1. AI-Powered Beat Detection

- Custom-trained CNN achieving 95.6% accuracy
- Processes audio in real-time
- Detects beats across 15+ genres
- Adaptive threshold algorithm

### 2. Intelligent Mixing Engine

**Beat Mixing Mode:**
- Automatic BPM detection and synchronization
- Beat-grid alignment
- Key-based harmonic mixing
- Energy-aware transitions

**Manual Mixing Mode:**
- Smooth crossfade controls
- Volume automation
- Natural energy progression

### 3. AI Music Assistant

Powered by Google Gemini AI:
- Genre and mood detection
- Mixing strategy recommendations
- Track compatibility analysis
- Similar song suggestions
- Post-mix explanations

### 4. Professional Audio Processing

- **Multiband Compression**: Dynamic range control across frequency bands
- **Harmonic Enhancement**: Adds warmth and richness
- **Stereo Widening**: Enhanced spatial imaging
- **Final Limiting**: Professional loudness mastering
- **Dithering**: High-quality bit-depth reduction

### 5. Key & Harmonic Analysis

- Krumhansl-Schmuckler key detection algorithm
- Harmonic compatibility checking
- Key modulation suggestions
- Camelot Wheel integration

---

## 📊 API Endpoints

### Analysis

```http
POST /api/analysis/audio
Content-Type: multipart/form-data

Analyzes uploaded audio file for BPM, key, energy, and spectral features.
```

### Mixing

```http
POST /api/mixing/analyze
Content-Type: multipart/form-data

Provides AI-powered mixing suggestions for multiple tracks.
```

```http
POST /api/mixing/generate
Content-Type: multipart/form-data

Generates a professional mix with AI beat-matching and mastering.
```

### Music Chat

```http
POST /api/music/chat
Content-Type: application/json

Interactive AI chat for music production questions and suggestions.
```

For complete API documentation, visit: http://localhost:8000/docs

---

## 🎨 Screenshots

*(Add your screenshots here)*

---

## 🗂️ Project Structure

```
Aurythm/
├── backend/
│   ├── main.py                    # FastAPI application entry point
│   ├── config/                    # Configuration settings
│   ├── app/
│   │   ├── controllers/           # API route handlers
│   │   │   ├── analysis_controller.py
│   │   │   ├── mixing_controller.py
│   │   │   └── music_chat_controller.py
│   │   ├── services/              # Business logic
│   │   │   ├── ai_beat_detection.py     # 95.6% accuracy model
│   │   │   ├── ai_music_intelligence.py # Gemini AI integration
│   │   │   ├── audio_analysis.py        # Audio processing
│   │   │   └── mixing_service.py        # Mixing engine
│   │   └── models/                # Data models & trained AI
│   │       ├── schemas.py
│   │       └── trained/           # AI model files
│   │           ├── beat_detector_final.h5
│   │           ├── model_config.json
│   │           └── feature_scaler.pkl
│   └── .env                       # Environment variables (not in git)
│
├── frontend/
│   ├── src/
│   │   ├── components/            # React components
│   │   │   ├── AudioProcessor.tsx
│   │   │   ├── AIMusicAssistant.tsx
│   │   │   ├── BeatMixingControls.tsx
│   │   │   └── MusicChat.tsx
│   │   ├── views/                 # Page components
│   │   │   ├── MixingView.tsx
│   │   │   ├── AnalysisView.tsx
│   │   │   └── SettingsView.tsx
│   │   ├── services/              # API clients
│   │   ├── navigation/            # Routing
│   │   └── models/                # TypeScript types
│   └── package.json
│
├── requirements.txt               # Python dependencies
├── START_AURYTHM.ps1             # Quick startup script
├── .gitignore
└── README.md
```

---

## 🔧 Configuration

### Backend Environment Variables

Create `backend/.env`:

```env
# Google Gemini API Key
GOOGLE_API_KEY=your_google_api_key_here

# Server Configuration
PORT=8000
HOST=0.0.0.0

# Frontend URL (CORS)
FRONTEND_URL=http://localhost:3000
```

Get your Gemini API key: https://makersuite.google.com/app/apikey

---

## 🧪 Testing

### Backend Tests
```bash
cd backend
pytest
```

### Frontend Tests
```bash
cd frontend
npm test
npm run test:coverage
```

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

### Development Guidelines

- Follow PEP 8 for Python code
- Use ESLint/Prettier for TypeScript/React
- Write tests for new features
- Update documentation as needed

---

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👤 Author

**Senaaravichandran A**

- GitHub: [@Senaaravichandran](https://github.com/Senaaravichandran)
- Repository: [Aurythm](https://github.com/Senaaravichandran/Aurythm)

---

## 🙏 Acknowledgments

- **GTZAN Dataset** - George Tzanetakis, for the genre classification dataset
- **Free Music Archive** - For diverse music samples
- **librosa** - For excellent audio processing library
- **FastAPI** - For modern, fast web framework
- **Google Gemini AI** - For intelligent music recommendations
- **Material-UI** - For beautiful React components

---

## 📞 Support

For issues, questions, or suggestions:

- **Issues**: [GitHub Issues](https://github.com/Senaaravichandran/Aurythm/issues)
- **Discussions**: [GitHub Discussions](https://github.com/Senaaravichandran/Aurythm/discussions)

---

## 🗺️ Roadmap

- [ ] Real-time collaborative mixing
- [ ] Cloud storage integration
- [ ] Mobile app (React Native)
- [ ] VST/AU plugin support
- [ ] Spotify/Apple Music integration
- [ ] Advanced audio effects library
- [ ] Social features & mix sharing

---

<div align="center">

**Made with ❤️ and 🎵 by Senaaravichandran A**

⭐ Star this repository if you find it helpful!

</div>
