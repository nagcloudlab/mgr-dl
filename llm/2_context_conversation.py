"""
Example 2 · Context-based conversation
======================================

What this shows
---------------
- A prompt is everything sent in one request:
      system instructions   rules set by NBank
      conversation history  earlier user and assistant turns
      the question          what Priya typed now
- "Memory" in a chat app is simply the history list, resent on every call.
- The context window: everything sent must fit in it. As the conversation
  grows, the tokens read per call grow too (and so do cost and delay).

Run:
    python 2_context_conversation.py
"""
from langchain_core.messages import AIMessage, HumanMessage, SystemMessage
from langchain_ollama import ChatOllama

llm = ChatOllama(model="llama3.2", temperature=0)

# ---------------------------------------------------------------------------
# 1. The system message: NBank's rules for the assistant.
#    It goes first in every request and is never shown to the customer.
# ---------------------------------------------------------------------------
history = [
    SystemMessage(content=(
        "Be Humble and polite in all responses."
    )),
]


def chat(text):
    """Add the user's message to the history, send the whole history to the model, and store the reply."""
    history.append(HumanMessage(content=text))          # 1. add the new question
    reply = llm.invoke(history)                          # 2. send everything so far
    history.append(AIMessage(content=reply.content))     # 3. remember the answer too

    print(f"\nPriya : {text}")
    print(f"App : {reply.content}")
    print(f"        [messages sent: {len(history) - 1} · tokens read: {reply.usage_metadata['input_tokens']}]")


print("=" * 70)
print("Example 2 · A conversation that remembers")
print("=" * 70)

# ---------------------------------------------------------------------------
# 2. A short conversation. Each turn sends all earlier turns again.
# ---------------------------------------------------------------------------
chat("What is Capital Of India?")
chat("What is the Population in that Country?")     # failed in Example 1
chat("How many states are there ?")

# ---------------------------------------------------------------------------
# 3. Look inside: this list IS the model's memory.
# ---------------------------------------------------------------------------
print("\nWhat the model received on the last call:")
for m in history[:-1]:
    print(f"  {m.type:>6s}: {m.content[:80]}")

print("""
What to notice
  • The name and the account type are remembered now, because we resent them.
  • "Tokens read" grows on every turn: the whole history is read again each time.
    A long chat eventually fills the context window; old turns must be dropped or summarised.
  • The model still does NOT know NBank's real policies (limits, fees).
    It only knows what is in its training data and in this conversation. That is Example 3.
""")
