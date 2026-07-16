import sys
import traceback
from rag.chain import chat_with_papers

try:
    print("Testing chat_with_papers...")
    res = chat_with_papers("summarize the pdf text")
    print("Result:", res)
except Exception as e:
    print("Error occurred!")
    traceback.print_exc()
