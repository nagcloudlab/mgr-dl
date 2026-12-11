# Neural Network Labs: PyTorch (Google Colab)

Six hands-on labs. Each one first shows **where a simple network fails**, then introduces the architecture that fixes it.
All labs use **PyTorch**. Every dataset is downloaded automatically, so participants upload nothing.

| Lab | Notebook | What it shows | GPU? | Run time |
|---|---|---|---|---|
| 1 | [MLP: Regression](Lab-01-MLP-Regression.ipynb) · [Open in Colab](https://colab.research.google.com/github/nagcloudlab/mgr-dl/blob/main/Labs/Lab-01-MLP-Regression.ipynb) | training loop (forward → loss → backward → step), linear vs MLP on a curved function, hidden neurons as ReLU "hinges", MLPs cannot extrapolate, California house prices with mini-batches and train/val/test | no | ~1 min |
| 2 | [MLP: Classification (odd or even)](Lab-02-MLP-Classification-Odd-Even.ipynb) · [Open in Colab](https://colab.research.google.com/github/nagcloudlab/mgr-dl/blob/main/Labs/Lab-02-MLP-Classification-Odd-Even.ipynb) | binary classification with `BCEWithLogitsLoss`; the **raw number** gives 50% (a coin flip), **binary bits** give 100%; one neuron learns "look at the last bit": representation matters | no | <1 min |
| 3 | [Images: MLP vs CNN (MNIST)](Lab-03-Images-MLP-vs-CNN-MNIST.ipynb) · [Open in Colab](https://colab.research.google.com/github/nagcloudlab/mgr-dl/blob/main/Labs/Lab-03-Images-MLP-vs-CNN-MNIST.ipynb) | MLP digit recognition (~97.5%); **limitations:** same accuracy on pixel-shuffled images, breaks when digits move 3 px, too many weights for photos. **CNN:** ~98.5% with fewer than half the weights, much more robust to shifts, learned filters and feature maps | optional | ~2 min CPU |
| 4 | [Text: MLP vs RNN](Lab-04-Text-MLP-vs-RNN.ipynb) · [Open in Colab](https://colab.research.google.com/github/nagcloudlab/mgr-dl/blob/main/Labs/Lab-04-Text-MLP-vs-RNN.ipynb) | sentiment where word order matters ("great, not terrible" vs "terrible, not great"); **bag-of-words MLP** is blind to order; **per-position MLP** fails on longer reviews; **RNN (LSTM)** gets both right; watch the RNN change its mind word by word | no | <1 min |
| 5 | [GenAI: Text](Lab-05-GenAI-Text.ipynb) · [Open in Colab](https://colab.research.google.com/github/nagcloudlab/mgr-dl/blob/main/Labs/Lab-05-GenAI-Text.ipynb) | next-token prediction; **train a tiny GPT** (Transformer) on Shakespeare; temperature; **GPT-2**: tokens and next-token probabilities; base model vs **instruction-tuned chat model** (Qwen2.5-0.5B-Instruct); system prompts; hallucination | **recommended** | ~3 min GPU |
| 6 | [GAN](Lab-06-GAN.ipynb) · [Open in Colab](https://colab.research.google.com/github/nagcloudlab/mgr-dl/blob/main/Labs/Lab-06-GAN.ipynb) | generator vs discriminator; a 1-D warm-up GAN that learns a bell curve; **DCGAN** generating MNIST digits epoch by epoch; competing losses; walking through latent space; mode collapse and diffusion models | **recommended** | ~2 min GPU / ~6 min CPU |

## The storyline
```
Lab 1  MLP can fit any curve (regression)
Lab 2  ...but only if the input representation suits it (classification)
Lab 3  Images: an MLP ignores the layout of pixels         ──► CNN (local filters, shared weights)
Lab 4  Text: an MLP ignores word order and fixed positions ──► RNN (read step by step, with memory)
Lab 5  Text generation at scale                            ──► Transformer / GPT (attention + next-token prediction)
Lab 6  Image generation                                    ──► GAN (two networks competing)
```

## Opening a lab in Colab
- **From GitHub:** use the *Open in Colab* links above. They work once this folder is pushed to `main` and the repository is public.
  For a private repository, open Colab → **File → Open notebook → GitHub**, sign in and pick the notebook.
- **By upload:** Colab → **File → Upload notebook**, then pick the `.ipynb` file.
- For Labs 5 and 6, choose **Runtime → Change runtime type → T4 GPU** first. All notebooks also run on CPU, but more slowly.

Then choose **Runtime → Run all** once, and work through the cells. Cells marked **✏️ Your turn** are exercises.
PyTorch, torchvision, scikit-learn, Matplotlib and Hugging Face `transformers` are all pre-installed in Colab.

## Notes for the instructor
- The notebooks are saved **without outputs**, so participants see each result appear as they run it.
- Random seeds are fixed, so numbers should come out close to the ones above. Small differences between machines and PyTorch versions are normal.
- Internet downloads: California housing (Lab 1), MNIST (Labs 3 and 6), Tiny Shakespeare (Lab 5, with a built-in fallback text), and GPT-2 (~550 MB) and Qwen2.5-0.5B-Instruct (~1 GB) from Hugging Face (Lab 5).
- Lab 4 uses a generated review dataset on purpose: the five sentence patterns make the failure of each model clear and measurable, with no download.
- To run the labs locally: `pip install torch torchvision scikit-learn matplotlib transformers jupyter`.
