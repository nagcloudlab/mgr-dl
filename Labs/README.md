# Neural Network Labs (Google Colab)

Hands-on labs that follow the theory course *Artificial Neural Networks — From Zero to Hero* (`nn/nn-deck`).
Each lab builds the idea **from scratch in NumPy first**, so you can see the theory working, and then builds it again in **Keras**.
The labs use the same case study as the theory sessions: Ravi's house prices.

| Lab | Notebook | Topics | Run time (CPU) |
|---|---|---|---|
| 1 | [Basic NN: Regression](Lab-01-Regression-Neural-Network.ipynb) · [Open in Colab](https://colab.research.google.com/github/nagcloudlab/mgr-dl/blob/main/Labs/Lab-01-Regression-Neural-Network.ipynb) | single neuron, MSE, gradient descent by hand, learning rate, feature scaling, vectorised neuron, Keras `Dense(1)`, mini-batches, California housing with train/val/test | ~1 min |
| 2 | [Basic NN: Classification](Lab-02-Classification-Neural-Network.ipynb) · [Open in Colab](https://colab.research.google.com/github/nagcloudlab/mgr-dl/blob/main/Labs/Lab-02-Classification-Neural-Network.ipynb) | sigmoid neuron + binary cross-entropy from scratch, why not MSE, decision boundaries, breast-cancer diagnosis, confusion matrix / precision / recall / threshold, softmax for digit recognition, the limit of one layer | ~1 min |
| 3 | [Multi-layer NN & Activations](Lab-03-MLP-Activation-Functions.ipynb) · [Open in Colab](https://colab.research.google.com/github/nagcloudlab/mgr-dl/blob/main/Labs/Lab-03-MLP-Activation-Functions.ipynb) | why linear layers collapse, ReLU hinges, XOR with hand-written backprop (checked against TensorFlow), activation comparison, vanishing gradients and He initialisation, choosing output activation + loss, Fashion-MNIST MLP | ~3 min |

## Opening a lab in Colab
- **From GitHub:** use the *Open in Colab* links above. They work once this folder is pushed to `main` and the repository is public.
  For a private repository, open Colab → **File → Open notebook → GitHub**, sign in and pick the notebook.
- **By upload:** Colab → **File → Upload notebook**, then pick the `.ipynb` file.

Then choose **Runtime → Run all** once, and work through the cells. Cells marked **✏️ Your turn** are exercises.
No GPU is needed, and every library used (NumPy, pandas, Matplotlib, scikit-learn, TensorFlow/Keras) is pre-installed in Colab.
Datasets are built into scikit-learn or Keras, so participants upload nothing.

## Notes for the instructor
- The notebooks are saved **without outputs**, so participants see each result appear as they run it.
- Random seeds are fixed, so numbers should come out close to each other on different machines (small differences between TensorFlow versions are normal).
- Lab 1 Part 5 and Lab 3 Part 6 download data (California housing from scikit-learn, Fashion-MNIST from Keras). Colab has internet access by default.
