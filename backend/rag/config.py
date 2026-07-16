import os

# ChromaDB Config
CHROMA_DB_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "chroma_db")

# Embedding Config
EMBEDDING_MODEL = "all-MiniLM-L6-v2"

# Ollama Config
OLLAMA_BASE_URL = "http://localhost:11434"
OLLAMA_MODEL = "llama3" # the user should have this installed
