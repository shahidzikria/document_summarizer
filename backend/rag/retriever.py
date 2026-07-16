from .ingest import get_vectorstore

def get_retriever(filename: str = None):
    vectorstore = get_vectorstore()
    search_kwargs = {"k": 4}
    if filename:
        search_kwargs["filter"] = {"source": filename}
    # Search for top 4 relevant chunks
    return vectorstore.as_retriever(search_type="similarity", search_kwargs=search_kwargs)

def perform_search(query: str, filename: str = None):
    retriever = get_retriever(filename)
    results = retriever.invoke(query)
    return results
