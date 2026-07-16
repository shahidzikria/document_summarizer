from langchain_ollama import OllamaLLM
from langchain_core.prompts import PromptTemplate
from langchain_core.runnables import RunnablePassthrough
from langchain_core.output_parsers import StrOutputParser
from .retriever import get_retriever
from .config import OLLAMA_MODEL, OLLAMA_BASE_URL

# Define the prompt template for QA
PROMPT_TEMPLATE = """
You are an AI research assistant, similar to an academic Copilot.
You have been provided with context from academic papers to answer the user's question.
If the answer is not contained within the provided context, state that you do not know based on the provided papers.
Do not hallucinate. Provide clear, well-structured, and academic responses.

IMPORTANT FORMATTING RULES:
1. ALWAYS use Markdown to format your response.
2. Use headings (e.g., ### Key Findings) to structure your answer.
3. Use bullet points or numbered lists where appropriate to make the text easy to read.
4. Bold key terms or important concepts.
5. When you use information from the context, cite the source in brackets (e.g., [Source: file.pdf]).

Context:
{context}

Question:
{question}

Answer:
"""

def format_docs(docs):
    formatted = []
    for doc in docs:
        source = doc.metadata.get('source', 'Unknown Source')
        formatted.append(f"Source: {source}\nContent: {doc.page_content}")
    return "\n\n---\n\n".join(formatted)

def get_qa_chain(filename: str = None):
    llm = OllamaLLM(model=OLLAMA_MODEL, base_url=OLLAMA_BASE_URL)
    prompt = PromptTemplate.from_template(PROMPT_TEMPLATE)
    retriever = get_retriever(filename)
    
    # Create the LCEL (LangChain Expression Language) Chain
    rag_chain = (
        {"context": retriever | format_docs, "question": RunnablePassthrough()}
        | prompt
        | llm
        | StrOutputParser()
    )
    
    return rag_chain

def chat_with_papers(query: str, filename: str = None):
    chain = get_qa_chain(filename)
    # We yield chunks if we wanted streaming, but for now we can just return the full response
    response = chain.invoke(query)
    
    # Get the sources separately
    retriever = get_retriever(filename)
    docs = retriever.invoke(query)
    
    sources = [{"source": doc.metadata.get('source', 'Unknown'), "content": doc.page_content[:200] + "..."} for doc in docs]
    
    return {
        "answer": response,
        "sources": sources
    }
