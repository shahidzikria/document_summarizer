# Local SciSpace (RAG System)

A completely local, privacy-first alternative to SciSpace for chatting with and analyzing academic papers. This application uses a FastAPI backend with LangChain and ChromaDB for document retrieval, combined with a modern Next.js frontend.

## Features

- **100% Local**: No data leaves your machine.
- **Interactive Document Viewer**: View your uploaded PDFs directly alongside the chat interface.
- **Intelligent RAG**: Context-aware AI answers using LangChain and HuggingFace embeddings.
- **Beautiful UI**: Modern "glassmorphism" design with Markdown rendering for rich AI responses.
- **Document Filtering**: Ask questions across all documents or drill down into a specific paper.

## Prerequisites

Before running the application, make sure you have the following installed:
1. [Node.js](https://nodejs.org/) (v18+ recommended) for the frontend.
2. [Python](https://www.python.org/) (v3.9+ recommended) for the backend.
3. [Ollama](https://ollama.com/) for running local Large Language Models.

## Setup Instructions

### 1. Start Ollama
You need a local LLM running via Ollama. By default, this project is configured to use `llama3`.
To download and start the model, open a terminal and run:
```bash
ollama run llama3
```
*(You can keep this running in the background or close it once the model is downloaded. Ollama will start automatically in the background when queried).*

### 2. Start the Backend (FastAPI)
The backend handles PDF parsing, vector embeddings (ChromaDB), and communicates with Ollama.

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
*Note: If you are using Conda, make sure to activate your environment before installing requirements.*

### 3. Start the Frontend (Next.js)
The frontend provides the SciSpace-like user interface. Open a new terminal window:

```bash
cd frontend
npm install
npm run dev
```

### 4. Access the App
Open your browser and navigate to `http://localhost:3000`. 
Upload a PDF in the left sidebar, click on it to open the viewer, and start asking questions!

## Customizing Models
If you want to use a model other than `llama3` (e.g., `mistral` or `phi3`), simply update the backend configuration:
1. Download the model using Ollama (e.g., `ollama pull mistral`).
2. Open `backend/rag/config.py`.
3. Change `OLLAMA_MODEL = "llama3"` to your desired model.
