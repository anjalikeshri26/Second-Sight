# Second Sight 👁️

### AI-Powered, Voice-First Accessibility Assistant for the Visually Impaired

Second Sight is an AI-powered accessibility application designed to help blind and visually impaired individuals better understand their surroundings through real-time object detection, voice interaction, scene descriptions, text recognition, and currency identification.

Using a smartphone camera, AI vision models, and speech technologies, Second Sight converts visual information into spoken feedback, making everyday interactions more accessible.

The application supports **English and Hindi**, offers hands-free voice commands, and includes on-device obstacle detection that can operate without an internet connection after the detection model has loaded.

---

## ✨ Key Features

### 1. AI-Powered Scene Description

- Describes the environment captured by the smartphone camera.
- Identifies visible objects and surroundings.
- Prioritizes potential safety hazards in descriptions.
- Converts AI-generated descriptions into speech.

### 2. Text Recognition and Reading

- Reads visible text from camera images.
- Supports reading signs, labels, documents, and medicine packaging.
- Converts extracted information into spoken responses.

### 3. Currency Identification

- Identifies visible banknotes and coins.
- Estimates the total currency value.
- Primarily optimized through prompts for Indian Rupees (INR).
- Communicates uncertainty when currency identification is unclear.

### 4. Real-Time Obstacle Detection

- Uses TensorFlow\.js and the COCO-SSD object detection model.
- Performs object detection directly in the browser.
- Identifies selected objects that may represent walking obstacles.
- Estimates relative proximity using bounding-box area and vertical position.
- Provides directional feedback: left, ahead, or right.
- Uses spoken warnings, stereo audio cues, and vibration where supported.
- Includes consecutive-frame confirmation and warning cooldowns.
- Works offline after the detection model has loaded and been cached.

### 5. AI Visual Question Answering

- Allows users to ask questions about their surroundings.
- Examples:
  - "Is there an empty chair?"
  - "Is there a door in front of me?"
  - "What objects are on the table?"
- Generates contextual responses using an AI vision model.

### 6. Voice-Based Interaction

- English and Hindi voice commands.
- Speech-to-text command recognition.
- Text-to-speech responses.
- Commands for describing scenes, reading text, identifying currency, and controlling obstacles.
- Repeat and stop functionality.

### 7. Accessibility Features

- Large, high-contrast interface controls.
- Camera interaction through simple controls.
- Keyboard shortcuts.
- TalkBack and VoiceOver mode.
- Screen-reader-compatible text feedback.
- Adjustable speech speed.

### 8. Progressive Web App (PWA)

- Installable on supported mobile devices.
- Camera-based interaction.
- Service worker and application caching.
- Offline support for cached application resources and on-device obstacle detection.

---

## 🛠️ Technology Stack

| Category           | Technologies                     |
| ------------------ | -------------------------------- |
| Frontend           | React 19, TypeScript             |
| Build Tool         | Vite                             |
| Styling            | CSS3                             |
| Backend            | Node.js, Express 5               |
| AI Vision          | Groq API                         |
| Vision Model       | Qwen 3.8 27B (configurable)      |
| Backup AI Provider | Google Gemini (optional)         |
| Object Detection   | TensorFlow\.js                   |
| Detection Model    | COCO-SSD (Lite MobileNet V2)     |
| Speech Synthesis   | Web Speech API                   |
| Speech Recognition | Web Speech API                   |
| Input Validation   | Zod                              |
| Security           | Helmet, CORS, Express Rate Limit |
| PWA                | Web App Manifest, Service Worker |

---

## 🏗️ System Architecture

Second Sight follows a client-server architecture.

The frontend handles camera access, speech interaction, user controls, and on-device object detection. The backend manages image-analysis requests and communication with external AI vision providers.

```mermaid
flowchart TD
    A[User] --> B[React + TypeScript Frontend]

    B --> C[Camera Module]
    B --> D[Voice Commands]
    B --> E[Speech Output]
    B --> F[Obstacle Detection]

    F --> G[TensorFlow.js]
    G --> H[COCO-SSD Model]
    H --> I[Directional Warnings]

    C --> J[Image Capture]
    J --> K[Express Backend]
    K --> L[Request Validation]
    L --> M[Groq Vision API]

    M --> N{Groq Successful?}
    N -->|Yes| O[AI Response]
    N -->|No| P{Gemini Configured?}

    P -->|Yes| Q[Gemini Backup]
    P -->|No| R[Error Handling]

    Q --> O
    O --> S[Frontend Response]
    S --> E
```

### How AI Processing Works

1. The user selects a feature or gives a voice command.
2. The camera captures an image.
3. The frontend sends the image and requested analysis mode to the backend.
4. The backend validates the request.
5. The backend sends the image to the Groq vision API.
6. If Groq fails and Gemini is configured, the backup provider is attempted.
7. The generated response is cleaned for speech output.
8. The frontend displays and reads the response aloud.

**Privacy consideration:** Camera access does not mean continuous image uploading. Images are sent to the backend when the user requests an AI analysis through a button or voice command. On-device obstacle detection processes camera frames locally.

---

## 📁 Project Structure

```text
second-sight/
│
├── package.json
├── .gitignore
├── README.md
├── LICENSE
│
├── client/
│   ├── package.json
│   ├── index.html
│   ├── vite.config.ts
│   ├── tsconfig.json
│   ├── .env.example
│   │
│   ├── public/
│   │   ├── icon.svg
│   │   ├── manifest.webmanifest
│   │   └── sw.js
│   │
│   ├── tests/
│   │   └── commands.test.ts
│   │
│   └── src/
│       ├── App.tsx
│       ├── main.tsx
│       ├── i18n.ts
│       ├── types.ts
│       │
│       ├── components/
│       │   ├── CameraView.tsx
│       │   ├── Captions.tsx
│       │   ├── StartScreen.tsx
│       │   ├── SettingsSheet.tsx
│       │   ├── ControlPanel.tsx
│       │   └── StatusBar.tsx
│       │
│       ├── hooks/
│       │   ├── useCamera.ts
│       │   ├── useObstacleDetector.ts
│       │   └── useSettings.ts
│       │
│       ├── lib/
│       │   ├── speech.ts
│       │   ├── voiceInput.ts
│       │   ├── commands.ts
│       │   ├── frame.ts
│       │   ├── feedback.ts
│       │   └── api.ts
│       │
│       └── styles.css
│
└── server/
    ├── package.json
    ├── .env.example
    │
    ├── tests/
    │   └── fallback.test.js
    │
    └── src/
        ├── index.js
        ├── config.js
        ├── prompts.js
        │
        ├── middleware/
        │   ├── errorHandler.js
        │   └── rateLimit.js
        │
        ├── routes/
        │   └── vision.js
        │
        └── services/
            ├── groq.js
            ├── gemini.js
            └── fallback.js
```

---

## ⚙️ Installation and Setup

### Prerequisites

Make sure you have:

- Node.js 20 or newer.
- npm.
- A Groq API key.
- A modern browser with camera and microphone support.

Get your Groq API key:

[https://console.groq.com/keys](https://console.groq.com/keys)

### Step 1: Clone the Repository

```bash
git clone https://github.com/anjalikeshri26/Second-Sight.git

cd Second-Sight
```

### Step 2: Install Dependencies

```bash
npm run install:all
```

This installs dependencies for the root project, backend, and frontend.

### Step 3: Configure Environment Variables

Create the backend environment file:

```bash
cp server/.env.example server/.env
```

On Windows PowerShell, you can alternatively use:

```powershell
Copy-Item server/.env.example server/.env
```

Open `server/.env` and configure:

```env
GROQ_API_KEY=your_groq_api_key

GROQ_VISION_MODEL=qwen/qwen3.8-27b

GEMINI_API_KEY=
GEMINI_MODEL=gemini-3.5-flash-lite

PORT=5000

CLIENT_ORIGIN=*

DEFAULT_CURRENCY=INR
```

**Environment variable explanation:**

| Variable          | Description                         |
| ----------------- | ----------------------------------- |
| GROQ_API_KEY      | Required Groq API key               |
| GROQ_VISION_MODEL | Primary vision model                |
| GEMINI_API_KEY    | Optional Gemini backup API key      |
| GEMINI_MODEL      | Gemini backup model                 |
| PORT              | Backend server port                 |
| CLIENT_ORIGIN     | Allowed frontend origin(s)          |
| DEFAULT_CURRENCY  | Default currency for identification |

Gemini is optional. If configured, it is used as a fallback when the primary Groq request fails.

For production, configure `CLIENT_ORIGIN` with your actual frontend domain rather than using `*`.

For the frontend, the optional `client/.env` file supports:

```env
VITE_API_URL=
```

Leave this empty for local development. Configure it with your deployed backend URL before building for production.

### Step 4: Run the Application

From the project root:

```bash
npm run dev
```

The application starts:

| Service              | Local URL                                                            |
| -------------------- | -------------------------------------------------------------------- |
| Frontend             | [https://localhost:5173](https://localhost:5173)                     |
| Backend              | [http://localhost:5000](http://localhost:5000)                       |
| Backend Health Check | [http://localhost:5000/api/health](http://localhost:5000/api/health) |

---

## 📱 Running on a Mobile Device

Second Sight is designed for smartphone camera interaction.

To access it from your phone during development:

1. Connect your phone and computer to the same Wi-Fi network.
2. Start the application using `npm run dev`.
3. Find the Vite network address displayed in the terminal.
4. Open the HTTPS network address on your phone.
5. Accept the development self-signed certificate warning if prompted.
6. Allow camera and microphone permissions.
7. Start using Second Sight.

**Note:** Camera access generally requires HTTPS, except for localhost. Browser support for speech recognition, vibration, and stereo audio varies by device.

---

## 🎙️ Voice Commands

Second Sight supports English and Hindi voice interaction.

### English Commands

| Command                | Action                        |
| ---------------------- | ----------------------------- |
| Describe               | Describes the surroundings    |
| What's in front of me? | Describes the current scene   |
| Read                   | Reads visible text            |
| Money                  | Identifies currency           |
| Ask [question]         | Answers a visual question     |
| Switch camera          | Changes camera                |
| Obstacles on           | Enables obstacle detection    |
| Obstacles off          | Disables obstacle detection   |
| Repeat                 | Repeats the previous response |
| Stop                   | Stops speech                  |
| Help                   | Provides command assistance   |

### Hindi Commands

| Command       | Action                        |
| ------------- | ----------------------------- |
| देखो          | Describes surroundings        |
| सामने क्या है | Describes the current scene   |
| पढ़ो          | Reads visible text            |
| पैसे          | Identifies currency           |
| पूछो ...      | Asks a visual question        |
| कैमरा बदलो    | Switches camera               |
| रुकावट बंद    | Disables obstacle warnings    |
| दोबारा        | Repeats the previous response |
| रुको          | Stops speech                  |
| मदद           | Provides command assistance   |

### Keyboard Shortcuts

| Key | Action           |
| --- | ---------------- |
| D   | Describe         |
| R   | Read             |
| M   | Money            |
| A   | Ask              |
| F   | Flip camera      |
| O   | Toggle obstacles |
| P   | Repeat           |
| Esc | Stop             |

---

## 🔌 API Documentation

### Health Check

`GET /api/health`

Checks whether the backend API is running.

Example response:

```json
{
  "ok": true,
  "model": "qwen/qwen3.8-27b"
}
```

### Image Analysis

`POST /api/vision/analyze`

Analyzes a camera image according to the requested mode.

**Request body:**

```json
{
  "image": "data:image/jpeg;base64,...",
  "mode": "describe",
  "lang": "en-IN"
}
```

**Supported modes:**

| Mode     | Function                  |
| -------- | ------------------------- |
| describe | Scene description         |
| read     | Text reading              |
| currency | Currency identification   |
| ask      | Visual question answering |

For the `ask` mode, provide a question:

```json
{
  "image": "data:image/jpeg;base64,...",
  "mode": "ask",
  "question": "Is there an empty chair?",
  "lang": "en-IN"
}
```

**Example response:**

```json
{
  "text": "There is a chair visible in front of you.",
  "ms": 1250
}
```

The response text and processing time depend on the actual AI request.

### API Security and Validation

- Request validation using Zod.
- Image format and size validation.
- Rate limiting on vision endpoints.
- Helmet security middleware.
- Configurable CORS restrictions.
- Centralized error handling.

The vision API has a rate limit of 30 requests per minute per client identity, subject to the server's proxy and deployment configuration.

---

## 🧪 Testing

Run the automated test suites from the project root:

```bash
npm test
```

Run frontend tests separately:

```bash
npm --prefix client test
```

Run backend tests separately:

```bash
npm --prefix server test
```

The project includes automated tests for voice-command handling and AI provider fallback behavior.

Manual testing should additionally cover:

- Camera permissions and camera switching.
- Scene description.
- Text reading.
- Currency identification.
- Visual question answering.
- English and Hindi voice commands.
- Speech controls.
- Obstacle detection and warning feedback.
- Offline application behavior.
- Mobile responsiveness and accessibility.

---

## 🚀 Production Build and Deployment

### Build the Frontend

```bash
npm run build
```

This generates the production frontend in:

```text
client/dist/
```

### Backend Deployment

Deploy the `server/` directory to a Node.js hosting provider.

Configure the required environment variables:

```env
GROQ_API_KEY=your_groq_api_key
PORT=5000
CLIENT_ORIGIN=https://your-frontend-domain.com
DEFAULT_CURRENCY=INR
```

Optionally configure Gemini as a backup provider.

### Frontend Deployment

Deploy `client/dist/` to a static hosting provider.

Set:

```env
VITE_API_URL=https://your-backend-domain.com
```

This variable must be configured before building the frontend.

Use HTTPS for camera and microphone access on deployed applications.

---

## 🔐 Privacy and Security

Second Sight is designed to process obstacle detection locally on the device.

Important privacy considerations:

- Camera and microphone access require user permission.
- Obstacle detection runs locally using TensorFlow\.js.
- Images are uploaded to the backend only when an AI analysis is requested.
- The backend communicates with configured external AI providers.
- API credentials are stored in backend environment variables, not exposed through frontend code.
- Gemini is an optional external provider. Review Google's current data-use terms before enabling it for sensitive images.
- Production deployments should use restricted CORS origins and appropriately secured environment variables.

Do not commit `.env` files or API keys to GitHub.

---

## ⚠️ Safety Disclaimer and Limitations

Second Sight is an assistive technology project and is **not a replacement for a white cane, guide dog, or professional mobility assistance**.

### Obstacle Detection Limitations

The application uses object recognition and visual heuristics to estimate relative proximity.

It does not use a dedicated depth sensor or provide reliable physical distance measurements.

It may fail to identify:

- Stairs and steps.
- Potholes and uneven surfaces.
- Curbs and sudden drops.
- Transparent glass doors.
- Overhanging branches.
- Small or partially hidden obstacles.
- Objects outside the camera's field of view.

Detection results may also vary with lighting, camera quality, motion, and object visibility.

### AI Limitations

- AI-generated descriptions may be inaccurate.
- Text recognition may fail on unclear or damaged text.
- Currency identification may be incorrect for folded, worn, or partially obscured money.
- Voice recognition depends on browser and device support.

Users should independently verify important information and must not rely on Second Sight alone for navigation or safety-critical decisions.

---

## 🔮 Future Enhancements

Potential areas for future development:

- More reliable depth estimation.
- Improved obstacle classification.
- Better indoor and outdoor navigation assistance.
- Enhanced multilingual support.
- Improved offline AI capabilities.
- Expanded accessibility testing.
- More robust real-world object detection.

---

## 👩‍💻 Author

**Anjali Keshri**

B.Tech Computer Science and Engineering (AI & ML)

GitHub: [@anjalikeshri26](https://github.com/anjalikeshri26)

---

## 📄 License

This project is licensed under the MIT License.

See the [LICENSE](LICENSE) file for details.

---

\<p align="center">   \*\*Second Sight — Making the Visual World More Accessible.\*\* \</p>
