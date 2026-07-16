import os
import shutil
from langchain_community.document_loaders import PyMuPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_chroma import Chroma
from langchain_huggingface import HuggingFaceEmbeddings
from .config import CHROMA_DB_DIR, EMBEDDING_MODEL

def get_embeddings():
    return HuggingFaceEmbeddings(model_name=EMBEDDING_MODEL)

def get_vectorstore():
    # If directory doesn't exist, Chroma will create it. 
    # But we want to ensure we have an initialized object.
    embeddings = get_embeddings()
    return Chroma(persist_directory=CHROMA_DB_DIR, embedding_function=embeddings)

def ingest_pdf(file_path: str, filename: str):
    print(f"Loading {filename}...")
    loader = PyMuPDFLoader(file_path)
    documents = loader.load()
    
    # Add metadata to the documents
    for doc in documents:
        doc.metadata["source"] = filename

    print(f"Loaded {len(documents)} pages. Splitting...")
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=1000,
        chunk_overlap=200,
        length_function=len,
    )
    chunks = text_splitter.split_documents(documents)
    
    print(f"Split into {len(chunks)} chunks. Storing in ChromaDB...")
    vectorstore = get_vectorstore()
    vectorstore.add_documents(chunks)
    print(f"Ingestion for {filename} complete.")
    
    return len(chunks)

def clear_database():
    if os.path.exists(CHROMA_DB_DIR):
        shutil.rmtree(CHROMA_DB_DIR)
        print("Database cleared.")
    else:
        print("Database does not exist.")
