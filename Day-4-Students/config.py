"""
config.py · choose which LLM provider the examples use
======================================================

All five examples get their models from here, so you change the provider in ONE
place and every example follows. The examples' code does not change, because
LangChain gives every provider the same interface (.invoke, .bind_tools, ...).

    PROVIDER = "ollama"   the model runs on the machine: your laptop or Google Colab.
                          No account, no key, no cost. Needs Ollama installed and the
                          models pulled (the Colab notebook does this for you).

    PROVIDER = "gemini"   the model runs in Google's cloud. Needs a free API key from
                          https://aistudio.google.com/apikey. No downloads, no GPU,
                          fast on any laptop. Your questions are sent to Google.

Choose by editing the line below, or without editing, with an environment variable:
    LLM_PROVIDER=gemini python 1_simple_conversation.py
"""
import os

PROVIDER = os.environ.get("LLM_PROVIDER", "ollama")      # ← "ollama" or "gemini"

# ---------------------------------------------------------------------------
# Model names for each provider. Each can also be overridden with an environment variable.
# ---------------------------------------------------------------------------
OLLAMA_CHAT_MODEL = os.environ.get("OLLAMA_CHAT_MODEL", "llama3.2")          # 3B, ~2 GB: fast, fine for chat and RAG
OLLAMA_AGENT_MODEL = os.environ.get("OLLAMA_AGENT_MODEL", "qwen2.5:7b")      # 7B, ~4.7 GB: reliable tool use
OLLAMA_EMBED_MODEL = os.environ.get("OLLAMA_EMBED_MODEL", "nomic-embed-text")

# Google renames Gemini models from time to time. If you get a "model not found"
# error, check the current names at https://ai.google.dev/gemini-api/docs/models
GEMINI_CHAT_MODEL = os.environ.get("GEMINI_CHAT_MODEL", "gemini-3.5-flash")
# If this embedding model is not found, try "gemini-embedding-2-preview".
GEMINI_EMBED_MODEL = os.environ.get("GEMINI_EMBED_MODEL", "gemini-embedding-001")


def _gemini_key():
    """Gemini needs GOOGLE_API_KEY. Stop with a clear message if it is missing."""
    if not os.environ.get("GOOGLE_API_KEY"):
        raise SystemExit(
            "\nPROVIDER is 'gemini' but GOOGLE_API_KEY is not set.\n"
            "  1. Get a free key at https://aistudio.google.com/apikey\n"
            "  2. macOS / Linux:  export GOOGLE_API_KEY='your-key'\n"
            "     Windows:        set GOOGLE_API_KEY=your-key\n"
            "     Colab:          add it under Secrets (the key icon) as GOOGLE_API_KEY\n"
            "Never paste the key into the code or share it.\n"
        )


def chat_model(temperature=0, for_agent=False):
    """
    Return a LangChain chat model for the chosen provider.

    temperature  0 = repeatable answers (good for facts); higher = more varied
    for_agent    True = a model that is good at calling tools (Example 5)
    """
    if PROVIDER == "ollama":
        from langchain_ollama import ChatOllama
        model = OLLAMA_AGENT_MODEL if for_agent else OLLAMA_CHAT_MODEL
        return ChatOllama(model=model, temperature=temperature)

    if PROVIDER == "gemini":
        _gemini_key()
        from langchain_google_genai import ChatGoogleGenerativeAI
        # Gemini Flash handles tool calls well, so one model serves both purposes.
        return ChatGoogleGenerativeAI(model=GEMINI_CHAT_MODEL, temperature=temperature)

    raise SystemExit(f"Unknown PROVIDER {PROVIDER!r}. Use 'ollama' or 'gemini'.")


def embedding_model():
    """Return a LangChain embedding model (text → vector) for the chosen provider."""
    if PROVIDER == "ollama":
        from langchain_ollama import OllamaEmbeddings
        return OllamaEmbeddings(model=OLLAMA_EMBED_MODEL)

    if PROVIDER == "gemini":
        _gemini_key()
        from langchain_google_genai import GoogleGenerativeAIEmbeddings
        return GoogleGenerativeAIEmbeddings(model=GEMINI_EMBED_MODEL)

    raise SystemExit(f"Unknown PROVIDER {PROVIDER!r}. Use 'ollama' or 'gemini'.")


# Running this file on its own prints which models will be used.
if __name__ == "__main__":
    print(f"Provider: {PROVIDER}")
    if PROVIDER == "ollama":
        print(f"  chat  : {OLLAMA_CHAT_MODEL}\n  agent : {OLLAMA_AGENT_MODEL}\n  embed : {OLLAMA_EMBED_MODEL}")
    else:
        print(f"  chat and agent : {GEMINI_CHAT_MODEL}\n  embed          : {GEMINI_EMBED_MODEL}")
