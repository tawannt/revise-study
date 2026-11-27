Dưới đây là **30 câu hỏi trắc nghiệm nâng cao (Câu 51 – Câu 80)** được thiết kế nối tiếp trực tiếp bộ đề trong file của bạn, chia đều cho **Machine Learning**, **Computer Vision** và **Natural Language Processing**. Các câu hỏi tránh lặp lại các chủ đề đã có (từ Câu 21–50), giữ đúng định dạng phân loại độ khó (`Standard` / `Difficult`), câu chọn nhiều đáp án và bài tập tính toán định lượng, kèm đáp án và giải thích chi tiết đã được kiểm chứng về mặt toán học.

---

## Machine Learning

### Câu 51 · Standard

When training deep neural networks with adaptive optimizers like Adam, why does **AdamW** (decoupled weight decay) often generalize better than standard Adam with an $L_2$ regularization term $\frac{\lambda}{2}\Vert{}\theta\Vert{}_2^2$ added to the loss?

* **A.** Adding an $L_2$ penalty to the loss makes the objective non-differentiable at zero, whereas AdamW avoids computing subgradients.
* **B.** In standard Adam, the $L_2$ gradient $\lambda\theta$ is divided by the running root-mean-square gradient $\sqrt{\hat{v}_t} + \epsilon$, shrinking effective regularization for weights with large historical gradients; AdamW applies decay directly to the weights independent of $\hat{v}_t$.
* **C.** AdamW removes the first-moment momentum term $m_t$ whenever weight decay $\lambda > 0$.
* **D.** Standard Adam cannot apply weight decay to bias parameters, whereas AdamW applies uniform decay to both weights and biases.

> **Đáp án: B.**
> **Giải thích:** Với SGD thông thường, thêm $\frac{\lambda}{2}\Vert{}\theta\Vert{}_2^2$ vào loss tương đương với weight decay $\theta_{t+1} = (1 - \eta\lambda)\theta_t - \eta g_t$. Tuy nhiên trong Adam, gradient tổng $g_t + \lambda\theta_t$ bị chia cho $\sqrt{\hat{v}_t} + \epsilon$, khiến các tham số có gradient lớn bị phạt ít hơn đáng kể. AdamW tách biệt bước suy giảm trọng số $\theta_{t+1} = \theta_t - \eta \left(\frac{\hat{m}_t}{\sqrt{\hat{v}_t} + \epsilon} + \lambda \theta_t\right)$ để đảm bảo tỉ lệ suy giảm đồng đều.

---

### Câu 52 · Standard

In second-order gradient boosted decision trees (such as XGBoost), the regularized objective at step $t$ is approximated via a second-order Taylor expansion:

$$\tilde{\mathcal{L}}^{(t)} \approx \sum_{i=1}^n \left[ g_i f_t(x_i) + \frac{1}{2} h_i f_t(x_i)^2 \right] + \gamma T + \frac{1}{2}\lambda \sum_{j=1}^T w_j^2$$

where $g_i$ and $h_i > 0$ are the first and second derivatives of the loss with respect to the previous prediction, and $I_j$ is the set of instances assigned to leaf $j$. What is the optimal weight $w_j^*$ for leaf $j$?

* **A.** $w_j^* = -\dfrac{\sum_{i \in I_j} g_i}{\sum_{i \in I_j} h_i + \lambda}$
* **B.** $w_j^* = -\dfrac{\sum_{i \in I_j} h_i}{\sum_{i \in I_j} g_i + \lambda}$
* **C.** $w_j^* = -\dfrac{\sum_{i \in I_j} g_i}{\sqrt{\sum_{i \in I_j} h_i} + \lambda}$
* **D.** $w_j^* = -\dfrac{\sum_{i \in I_j} g_i}{\vert{}I_j\vert{} + \lambda}$

> **Đáp án: A.**
> **Giải thích:** Gom nhóm các phần tử theo từng lá $j$, hàm mục tiêu là hàm bậc hai lồi theo $w_j$: $\left(\sum_{i \in I_j} g_i\right) w_j + \frac{1}{2}\left(\sum_{i \in I_j} h_i + \lambda\right) w_j^2$. Lấy đạo hàm theo $w_j$ và cho bằng $0$ ta được $w_j^* = -\frac{\sum_{i \in I_j} g_i}{\sum_{i \in I_j} h_i + \lambda}$.

---

### Câu 53 · Standard

**Chọn một hoặc nhiều phương án.**

Which of the following statements about normalization layers (BatchNorm, LayerNorm, RMSNorm) are correct?

* **A.** LayerNorm computes statistics across the feature dimension for each individual sample, eliminating dependence on batch size and train/inference running averages.
* **B.** RMSNorm removes the mean-centering operation of LayerNorm and normalizes activations solely by their root mean square, reducing computation while preserving re-scaling invariance.
* **C.** BatchNorm behaves identically during training and inference without using running statistics when the mini-batch size is $1$.
* **D.** Placing BatchNorm immediately after a linear/convolutional layer makes an additive bias term in that preceding layer redundant.

> **Đáp án: A, B, D.**
> **Giải thích:**
> * **A đúng:** LayerNorm tính trung bình và phương sai trên chiều đặc trưng của từng mẫu độc lập nên không phụ thuộc batch size.
> * **B đúng:** RMSNorm bỏ bước trừ kỳ vọng $\mu$, chỉ chia cho $\operatorname{RMS}(x) = \sqrt{\frac{1}{d}\sum x_i^2 + \epsilon}$, giữ tính bất biến tỉ lệ (re-scaling invariance) và giảm chi phí tính toán.
> * **C sai:** Khi batch size $= 1$ lúc train, phương sai theo batch bằng $0$ gây mất ổn định; khi inference, BatchNorm dùng running mean/variance đã tích lũy.
> * **D đúng:** Mọi hằng số cộng thêm từ bias trước BatchNorm đều bị triệt tiêu hoàn toàn ở bước trừ đi trung bình của batch.
> 
> 

---

### Câu 54 · Standard

Consider a Support Vector Machine using the Radial Basis Function (RBF) kernel $K(x, x') = \exp(-\gamma \Vert{}x - x'\Vert{}_2^2)$ with $\gamma > 0$. Which statement accurately describes the geometry and behavior of this kernel?

* **A.** The implicit feature map $\phi(x)$ projects data into a finite-dimensional space of dimension $\binom{d + 2}{2}$.
* **B.** As $\gamma \to \infty$, the kernel matrix $K$ approaches the all-ones matrix $\mathbf{1}\mathbf{1}^\top$, causing severe underfitting.
* **C.** The RBF kernel corresponds to an inner product in an infinite-dimensional Hilbert space; as $\gamma \to \infty$, $K$ approaches the identity matrix $I$, leading to severe overfitting.
* **D.** $K(x, x')$ is not a valid Mercer kernel unless the inputs are normalized to unit $L_2$ norm.

> **Đáp án: C.**
> **Giải thích:** Khai triển chuỗi Taylor của $\exp(2\gamma x^\top x')$ cho thấy RBF kernel tương ứng với không gian đặc trưng vô hạn chiều. Khi $\gamma \to \infty$, $\exp(-\gamma\Vert{}x_i - x_j\Vert{}_2^2) \to 0$ với mọi $x_i \neq x_j$ và bằng $1$ khi $i = j$, khiến ma trận Gram tiến về $I$ (mỗi điểm dữ liệu chỉ ảnh hưởng lên vùng lân cận cực nhỏ quanh chính nó, gây overfitting nghiêm trọng).

---

### Câu 55 · Standard

In self-supervised contrastive learning using the InfoNCE loss:

$$\mathcal{L}_i = -\log \frac{\exp(\operatorname{sim}(z_i, z_i^+) / \tau)}{\exp(\operatorname{sim}(z_i, z_i^+) / \tau) + \sum_{k \neq i} \exp(\operatorname{sim}(z_i, z_k^-) / \tau)}$$

where $\operatorname{sim}(\cdot, \cdot)$ is cosine similarity, what is the primary effect of using a smaller temperature $\tau > 0$?

* **A.** It makes the softmax distribution flatter, weighting all negative samples equally regardless of similarity.
* **B.** It sharpens the softmax distribution, concentrating gradient updates heavily on hard negatives (negatives with high cosine similarity to $z_i$).
* **C.** It prevents representation collapse even when the batch contains no negative samples.
* **D.** It bounds the norm of the gradients linearly in $\tau$ as $\tau \to 0^+$.

> **Đáp án: B.**
> **Giải thích:** Nhiệt độ $\tau$ nhỏ làm phóng đại sự chênh lệch điểm số $\operatorname{sim}(z_i, z_k^-)/\tau$, khiến phân phối softmax tập trung vào các **hard negatives** (các mẫu âm có độ tương đồng cosine cao với anchor $z_i$). Nếu $\tau$ quá nhỏ, mô hình có thể đẩy cả các mẫu cùng ngữ nghĩa (false negatives) ra xa nhau quá mức.

---

### Câu 56 · Standard

Suppose a true data distribution $P(x)$ is bimodal (two well-separated peaks), and you fit a unimodal Gaussian distribution $Q_\theta(x)$ to approximate $P(x)$. Comparing forward KL divergence $D_{\text{KL}}(P \parallel Q_\theta)$ and reverse KL divergence $D_{\text{KL}}(Q_\theta \parallel P)$, which behavior holds?

* **A.** Minimizing $D_{\text{KL}}(P \parallel Q_\theta)$ is mass-covering (zero-avoiding), spreading $Q_\theta$ across both modes; minimizing $D_{\text{KL}}(Q_\theta \parallel P)$ is mode-seeking (zero-forcing), locking $Q_\theta$ onto a single mode.
* **B.** Minimizing $D_{\text{KL}}(P \parallel Q_\theta)$ locks $Q_\theta$ onto a single mode, whereas minimizing $D_{\text{KL}}(Q_\theta \parallel P)$ places the mean of $Q_\theta$ in the low-density valley between the modes.
* **C.** Both divergences yield the exact same optimal Gaussian $Q_\theta^*$ because KL divergence is symmetric for exponential families.
* **D.** Neither divergence is well-defined when $Q_\theta$ is unimodal and $P$ is multimodal.

> **Đáp án: A.**
> **Giải thích:**
> * $D_{\text{KL}}(P \parallel Q_\theta) = \mathbb{E}_{x \sim P}[\log(P(x)/Q_\theta(x))]$: nơi nào $P(x) > 0$ mà $Q_\theta(x) \to 0$ thì tổn thất tiến tới $+\infty$, buộc $Q_\theta$ phải bao phủ cả hai đỉnh (*mass-covering / zero-avoiding*).
> * $D_{\text{KL}}(Q_\theta \parallel P) = \mathbb{E}_{x \sim Q_\theta}[\log(Q_\theta(x)/P(x))]$: nơi nào $P(x) \approx 0$ thì $Q_\theta(x)$ buộc phải tiến về $0$ để tránh bị phạt vô hạn, nên $Q_\theta$ chỉ bám vào một đỉnh (*mode-seeking / zero-forcing*).
> 
> 

---

### Câu 57 · Difficult

Consider an $8$-layer deep neural network $h_l = \operatorname{ReLU}(W_l h_{l-1})$ for $l = 1, \dots, 8$, where every weight matrix $W_l \in \mathbb{R}^{d \times d}$ is orthogonal ($W_l^\top W_l = I$). Suppose that at every layer, exactly half of the pre-activation entries are positive and half are negative, independently of the incoming gradient direction. By approximately what factor does the expected squared Euclidean norm of the gradient $\mathbb{E}\bigl[\Vert{}\nabla_{h_0}\mathcal{L}\Vert{}_2^2\bigr]$ scale relative to $\Vert{}\nabla_{h_8}\mathcal{L}\Vert{}_2^2$?

* **A.** $1$
* **B.** $\dfrac{1}{16}$
* **C.** $\dfrac{1}{256}$
* **D.** $\dfrac{1}{65536}$

> **Đáp án: C.**
> **Giải thích:** Ma trận trực giao $W_l^\top$ bảo toàn chuẩn Euclid ($\Vert{}W_l^\top v\Vert{}_2^2 = \Vert{}v\Vert{}_2^2$). Tuy nhiên, đạo hàm của ReLU giữ lại một nửa số chiều (nhân $1$) và triệt tiêu một nửa số chiều (nhân $0$), làm kỳ vọng bình phương chuẩn của vector gradient giảm đi một nửa sau mỗi lớp: $\mathbb{E}[\Vert{}D_l W_l^\top v\Vert{}_2^2] = \frac{1}{2}\Vert{}v\Vert{}_2^2$. Qua $8$ lớp, hệ số suy giảm là $\left(\frac{1}{2}\right)^8 = \frac{1}{256}$ (đây cũng là lý do khởi tạo He/Kaiming nhân phương sai trọng số thêm hệ số $2$).

---

### Câu 58 · Difficult

In Markov Decision Processes (MDPs) with discount factor $\gamma \in (0, 1)$, suppose we modify the original reward function $R(s, a, s')$ by adding a shaping reward $F(s, a, s')$:

$$R'(s, a, s') = R(s, a, s') + F(s, a, s')$$

Which form of $F(s, a, s')$ is guaranteed (by Ng, Harada, and Russell's reward-shaping theorem) to preserve the exact set of optimal policies $\pi^*$ for every MDP?

* **A.** $F(s, a, s') = \Phi(s') - \Phi(s)$ for any bounded state potential function $\Phi: \mathcal{S} \to \mathbb{R}$.
* **B.** $F(s, a, s') = \gamma \Phi(s') - \Phi(s)$ for any real-valued potential function $\Phi: \mathcal{S} \to \mathbb{R}$.
* **C.** $F(s, a, s') = \Phi(s) - \gamma \Phi(s')$ only when $\Phi(s) \ge 0$.
* **D.** $F(s, a, s') = c \cdot R(s, a, s')$ for any real constant $c \neq 0$.

> **Đáp án: B.**
> **Giải thích:** Theo định lý Potential-Based Reward Shaping (Ng et al., 1999), hàm thưởng phụ dạng $F(s, a, s') = \gamma \Phi(s') - \Phi(s)$ làm dịch chuyển hàm giá trị tối ưu thành $Q'^*(s, a) = Q^*(s, a) - \Phi(s)$. Vì $\Phi(s)$ không phụ thuộc vào hành động $a$, $\arg\max_a Q'^*(s, a) = \arg\max_a Q^*(s, a)$ được bảo toàn tuyệt đối và không tạo ra vòng lặp "reward hacking".

---

### Câu 59 · Difficult

**Chọn một hoặc nhiều phương án.**

Which of the following statements from Statistical Learning Theory are correct?

* **A.** In $\mathbb{R}^d$, the VC dimension of homogeneous linear classifiers $\{x \mapsto \operatorname{sign}(w^\top x)\}$ is $d$, whereas for general affine linear classifiers $\{x \mapsto \operatorname{sign}(w^\top x + b)\}$ it is $d + 1$.
* **B.** A binary hypothesis class with infinite VC dimension is not PAC-learnable in the distribution-free setting.
* **C.** For linear predictors with bounded norm $\Vert{}w\Vert{}_2 \le B$ over inputs with $\Vert{}x\Vert{}_2 \le R$, the empirical Rademacher complexity is bounded by $\frac{BR}{\sqrt{n}}$, independent of the ambient dimension $d$.
* **D.** The VC dimension of any parametric model family is always equal to its total number of trainable scalar parameters.

> **Đáp án: A, B, C.**
> **Giải thích:**
> * **A đúng:** Siêu phẳng đi qua gốc tọa độ có $d$ bậc tự do (VC dimension $= d$), siêu phẳng tổng quát có thêm hệ số tự do $b$ nên VC dimension $= d + 1$.
> * **B đúng:** Theo Định lý cơ bản của Học thống kê (Fundamental Theorem of Statistical Learning), một lớp giả thuyết khả học PAC (distribution-free) khi và chỉ khi VC dimension của nó hữu hạn.
> * **C đúng:** Rademacher complexity của lớp tuyến tính bị chặn chuẩn chỉ phụ thuộc vào tích chuẩn $BR/\sqrt{n}$ mà không phụ thuộc số chiều $d$ (cơ sở lý thuyết cho kernel methods).
> * **D sai:** Ví dụ hàm $x \mapsto \operatorname{sign}(\sin(\theta x))$ chỉ có $1$ tham số $\theta$ nhưng có VC dimension vô hạn.
> 
> 

---

### Câu 60 · Difficult

Post-hoc **Temperature Scaling** calibrates a trained $K$-class neural classifier by replacing its softmax probabilities $p_i = \frac{\exp(z_i)}{\sum_j \exp(z_j)}$ with $p_i^{(T)} = \frac{\exp(z_i / T)}{\sum_j \exp(z_j / T)}$, where $T > 0$ is optimized on a validation set using negative log-likelihood (NLL). Why does Temperature Scaling leave the model's top-1 classification accuracy completely unchanged?

* **A.** Because $T$ is constrained to satisfy $T \ge 1$, which preserves the L2 norm of the logits.
* **B.** Because dividing all logits by a positive scalar $T > 0$ is a strictly monotonically increasing transformation, so $\arg\max_i p_i^{(T)} = \arg\max_i z_i$ for every input.
* **C.** Because cross-entropy loss has zero gradient with respect to the predicted class index.
* **D.** Because temperature scaling only modifies off-diagonal entries of the confusion matrix without changing class priors.

> **Đáp án: B.**
> **Giải thích:** Với mọi $T > 0$, hàm $f(z) = z / T$ là hàm đơn điệu tăng ngặt. Do đó thứ tự tương đối giữa các logit $z_1, \dots, z_K$ và xác suất sau softmax được giữ nguyên hoàn toàn, dẫn đến $\arg\max_i p_i^{(T)} = \arg\max_i z_i$ trên mọi mẫu dữ liệu (top-1 accuracy bất biến).

---

## Computer Vision

### Câu 61 · Standard

In a calibrated pinhole camera model $s\tilde{x} = K [R \mid t] \tilde{X}$, suppose we scale all 3D world coordinates $X \mapsto \alpha X$ and the camera translation vector $t \mapsto \alpha t$ by a positive constant $\alpha > 0$, while keeping the intrinsic matrix $K$ and rotation $R$ fixed. How do the projected 2D pixel coordinates $(u, v)$ change?

* **A.** They remain completely unchanged.
* **B.** They are scaled by a factor of $\alpha$: $(\alpha u, \alpha v)$.
* **C.** They are scaled by a factor of $1/\alpha$: $(u/\alpha, v/\alpha)$.
* **D.** They shift by a constant offset proportional to $\alpha t$.

> **Đáp án: A.**
> **Giải thích:** Ta có $s'\tilde{x}' = K(R(\alpha X) + \alpha t) = \alpha K(RX + t) = \alpha s \tilde{x}$. Trong tọa độ đồng nhất (homogeneous coordinates), nhân toàn bộ vector với hằng số $\alpha \neq 0$ cho ra cùng một điểm ảnh 2D $(u, v) = (x_1/x_3, x_2/x_3)$. Đây chính là tính bất định tỉ lệ (scale ambiguity) cố hữu của thị giác đơn nhãn (monocular SfM).

---

### Câu 62 · Standard

Why does standard Intersection over Union ($\operatorname{IoU}$) fail when used directly as a bounding-box regression loss $\mathcal{L}_{\text{IoU}} = 1 - \operatorname{IoU}(B, B_{\text{gt}})$, and how does Generalized IoU ($\operatorname{GIoU}$) resolve this issue?

* **A.** $\operatorname{IoU}$ is not invariant to bounding-box scale; $\operatorname{GIoU}$ normalizes boxes by image resolution.
* **B.** When predicted and ground-truth boxes do not overlap, $\operatorname{IoU} = 0$ everywhere with zero gradient; $\operatorname{GIoU} = \operatorname{IoU} - \frac{\vert{}C \setminus (B \cup B_{\text{gt}})\vert{}}{\vert{}C\vert{}}$ introduces a gradient signal based on the smallest enclosing box $C$.
* **C.** $\operatorname{IoU}$ cannot be computed for axis-aligned rectangles; $\operatorname{GIoU}$ replaces intersection area with center-to-center Euclidean distance.
* **D.** $\operatorname{GIoU}$ enforces aspect-ratio consistency by adding an explicit angular penalty term between box diagonals.

> **Đáp án: B.**
> **Giải thích:** Khi hai hộp không giao nhau ($\vert{}B \cap B_{\text{gt}}\vert{} = 0$), $\operatorname{IoU}$ luôn bằng $0$ bất kể hai hộp cách xa nhau bao nhiêu, khiến gradient triệt tiêu ($\nabla \mathcal{L}_{\text{IoU}} = 0$). $\operatorname{GIoU}$ trừ thêm tỉ lệ diện tích phần rỗng trong hộp bao nhỏ nhất $C$ chứa cả hai hộp, tạo ra gradient kéo hai hộp lại gần nhau ngay cả khi chưa giao nhau.

---

### Câu 63 · Standard

**Chọn một hoặc nhiều phương án.**

Which of the following statements comparing Vision Transformers (ViTs) and Convolutional Neural Networks (CNNs) are accurate?

* **A.** Without positional embeddings, a standard ViT encoder is permutation-equivariant with respect to the ordering of input image patches.
* **B.** Unlike standard $3 \times 3$ convolutions, self-attention in ViT has a global receptive field across the entire image starting from the very first layer.
* **C.** ViT inherently possesses strong 2D translation equivariance by design, requiring less training data than ResNets to generalize from scratch.
* **D.** When adapting a pretrained ViT to a higher input resolution while keeping the patch size fixed, 2D bicubic interpolation of the pretrained positional embeddings is commonly used to match the longer token sequence.

> **Đáp án: A, B, D.**
> **Giải thích:**
> * **A đúng:** Cơ chế self-attention không có thông tin thứ tự nên nếu bỏ positional embeddings, hoán vị các patch đầu vào sẽ cho ra các token đầu ra hoán vị tương ứng (permutation-equivariant).
> * **B đúng:** Self-attention tính tương tác giữa mọi cặp patch ngay từ block đầu tiên.
> * **C sai:** ViT thiếu inductive bias về tính cục bộ 2D và đồng biến tịnh tiến (translation equivariance) như CNN nên cần nhiều dữ liệu hơn nếu train từ đầu.
> * **D đúng:** Đây là kỹ thuật chuẩn được đề xuất trong bài báo ViT gốc (Dosovitskiy et al., 2021) khi fine-tune ở độ phân giải cao hơn.
> 
> 

---

### Câu 64 · Standard

In Denoising Diffusion Probabilistic Models (DDPM), the forward noising process samples $x_t = \sqrt{\bar{\alpha}_t}\,x_0 + \sqrt{1 - \bar{\alpha}_t}\,\epsilon$ with $\epsilon \sim \mathcal{N}(0, I)$, where $\alpha_t = 1 - \beta_t$ and $\bar{\alpha}_t = \prod_{s=1}^t \alpha_s$ for $\beta_t \in (0, 1)$. What happens to the Signal-to-Noise Ratio $\operatorname{SNR}(t) = \frac{\bar{\alpha}_t}{1 - \bar{\alpha}_t}$ as $t$ increases toward $T$?

* **A.** $\operatorname{SNR}(t)$ increases monotonically toward $+\infty$.
* **B.** $\operatorname{SNR}(t)$ remains constant at $1$ across all timesteps.
* **C.** $\operatorname{SNR}(t)$ decreases monotonically toward $0$, causing $q(x_T \mid x_0)$ to converge to $\mathcal{N}(0, I)$.
* **D.** $\operatorname{SNR}(t)$ oscillates between $0$ and $1$ depending on the parity of $t$.

> **Đáp án: C.**
> **Giải thích:** Vì $0 < \alpha_t < 1$ nên tích $\bar{\alpha}_t = \prod_{s=1}^t \alpha_s$ giảm đơn điệu về $0$ khi $t \to T$. Do đó $\operatorname{SNR}(t) = \frac{\bar{\alpha}_t}{1 - \bar{\alpha}_t} \to 0$, biến phân phối $q(x_T \mid x_0)$ thành nhiễu chuẩn $\mathcal{N}(0, I)$.

---

### Câu 65 · Standard

What is the primary architectural reason that **3D Gaussian Splatting (3DGS)** achieves real-time rendering speeds compared to vanilla Neural Radiance Fields (**NeRF**)?

* **A.** 3DGS replaces perspective projection with orthographic projection, eliminating depth sorting.
* **B.** 3DGS represents the scene explicitly using anisotropic 3D Gaussians and projects them via a differentiable tile-based rasterizer, avoiding hundreds of coordinate-MLP evaluations per ray during rendering.
* **C.** 3DGS quantizes all spherical harmonics coefficients to $1$-bit binary values during inference.
* **D.** 3DGS reconstructs a watertight triangle mesh before rendering and uses standard OpenGL backface culling.

> **Đáp án: B.**
> **Giải thích:** NeRF phải lấy mẫu hàng trăm điểm dọc theo mỗi tia (ray marching) và chạy mạng MLP cho từng điểm trên mỗi pixel. Ngược lại, 3DGS biểu diễn cảnh bằng tập các 3D Gaussians tường minh và chiếu trực tiếp (splatting) lên mặt phẳng ảnh thông qua bộ rasterizer phân mảnh (tile-based) khả vi, loại bỏ hoàn toàn việc gọi MLP theo từng điểm lấy mẫu.

---

### Câu 66 · Standard

In **Masked Autoencoders (MAE)** for self-supervised vision pretraining, how does the asymmetric encoder–decoder design substantially reduce pretraining compute compared to BERT-style masked image modeling?

* **A.** The encoder freezes all self-attention weights and only updates LayerNorm parameters.
* **B.** The heavy ViT encoder processes only the small subset of unmasked visible patches (e.g., $25\%$), while mask tokens are introduced only at the input of a lightweight decoder.
* **C.** The decoder predicts discrete VQ-VAE codebook indices instead of raw pixel patches, eliminating backward passes through the encoder.
* **D.** MAE drops all positional embeddings in both the encoder and decoder to halve matrix multiplication sizes.

> **Đáp án: B.**
> **Giải thích:** MAE chỉ đưa các patch không bị che (thường chỉ chiếm $25\%$) vào bộ encoder ViT lớn (giảm chi phí encoder hơn $4\times$ do độ phức tạp bậc hai của attention), sau đó mới chèn các mask token vào bộ decoder rất nhẹ để tái tạo pixel.

---

### Câu 67 · Difficult

A ResNet backbone processes an input image of resolution $640 \times 480$, producing feature maps $C_2, C_3, C_4, C_5$ with spatial strides $4, 8, 16, 32$, respectively. A Feature Pyramid Network (FPN) maps each level to $256$ channels ($P_2, P_3, P_4, P_5$). What is the total number of spatial feature locations (across all four levels $P_2, P_3, P_4, P_5$ combined)?

* **A.** $19,200$
* **B.** $24,000$
* **C.** $25,500$
* **D.** $30,720$

> **Đáp án: C.**
> **Giải thích:** Tính kích thước không gian tại từng tầng:
> * $P_2$ (stride $4$): $(640/4) \times (480/4) = 160 \times 120 = 19,200$
> * $P_3$ (stride $8$): $(640/8) \times (480/8) = 80 \times 60 = 4,800$
> * $P_4$ (stride $16$): $(640/16) \times (480/16) = 40 \times 30 = 1,200$
> * $P_5$ (stride $32$): $(640/32) \times (480/32) = 20 \times 15 = 300$
> 
> 
> Tổng cộng: $19,200 + 4,800 + 1,200 + 300 = 25,500$ vị trí không gian.

---

### Câu 68 · Difficult

In two-view epipolar geometry, compare the degrees of freedom (DoF) of the **Essential matrix** $E = [t]_\times R$ (for calibrated cameras) and the **Fundamental matrix** $F$ (for uncalibrated cameras). Which pair of values is correct?

* **A.** $E$ has $6$ DoF; $F$ has $8$ DoF.
* **B.** $E$ has $5$ DoF; $F$ has $7$ DoF.
* **C.** $E$ has $5$ DoF; $F$ has $8$ DoF.
* **D.** $E$ has $7$ DoF; $F$ has $9$ DoF.

> **Đáp án: B.**
> **Giải thích:**
> * **Ma trận Essential $E$:** Gồm $3$ bậc tự do của phép quay $R$, $3$ bậc tự do của tịnh tiến $t$, trừ đi $1$ bậc tự do do bất định tỉ lệ toàn cục $\implies \mathbf{5\text{ DoF}}$ (cơ sở của thuật toán 5 điểm Nistér).
> * **Ma trận Fundamental $F$:** Ma trận $3 \times 3$ ($9$ phần tử), trừ $1$ do tỉ lệ đồng nhất và trừ $1$ do ràng buộc hạng $\det(F) = 0 \implies \mathbf{7\text{ DoF}}$ (cơ sở của thuật toán 7 điểm).
> 
> 

---

### Câu 69 · Difficult

Consider a $2\text{D}$ convolutional layer operating on a feature map of spatial size $H \times W$ with $C_{\text{in}} = 128$ input channels and $C_{\text{out}} = 72$ output channels, using a $3 \times 3$ kernel ($K = 3$), stride $1$, and same padding (ignoring biases). If we replace this standard convolution with a **depthwise separable convolution** (a $3 \times 3$ depthwise convolution followed by a $1 \times 1$ pointwise convolution), by what exact factor are the multiply-accumulate operations (MACs) reduced?

* **A.** $6\times$
* **B.** $7.2\times$
* **C.** $8\times$
* **D.** $9\times$

> **Đáp án: C.**
> **Giải thích:**
> * Số phép tính của Conv2D chuẩn: $\text{MACs}_{\text{std}} = H \cdot W \cdot C_{\text{in}} \cdot C_{\text{out}} \cdot K^2$.
> * Số phép tính của Depthwise Separable Conv: $\text{MACs}_{\text{ds}} = H \cdot W \cdot C_{\text{in}} \cdot K^2 + H \cdot W \cdot C_{\text{in}} \cdot C_{\text{out}}$.
> * Tỉ số giảm chi phí:
> 
> 
> $$\frac{\text{MACs}_{\text{std}}}{\text{MACs}_{\text{ds}}} = \frac{C_{\text{out}} K^2}{K^2 + C_{\text{out}}} = \frac{72 \times 9}{9 + 72} = \frac{648}{81} = 8\times$$
> 
> 

---

### Câu 70 · Difficult

**Chọn một hoặc nhiều phương án.**

In diffusion models, **Classifier-Free Guidance (CFG)** modifies the noise prediction at step $t$ using a guidance scale $w$:

$$\tilde{\epsilon}_\theta(x_t, c) = \epsilon_\theta(x_t, \varnothing) + w \bigl(\epsilon_\theta(x_t, c) - \epsilon_\theta(x_t, \varnothing)\bigr)$$

Which statements about CFG are accurate?

* **A.** Setting $w = 1$ recovers standard conditional sampling $\epsilon_\theta(x_t, c)$, while setting $w = 0$ produces unconditional sampling $\epsilon_\theta(x_t, \varnothing)$.
* **B.** CFG eliminates the need to train a separate noisy-image classifier $p_\phi(c \mid x_t)$ by jointly training a single diffusion model with random conditioning dropout.
* **C.** Increasing $w > 1$ implicitly samples from a sharpened distribution proportional to $p(x_t \mid c)^w / p(x_t)^{w-1}$, typically improving prompt alignment and visual fidelity at the cost of sample diversity.
* **D.** CFG halves inference latency compared to standard conditional generation because unconditional and conditional branches share attention maps.

> **Đáp án: A, B, C.**
> **Giải thích:**
> * **A đúng:** Thay $w = 1$ cho ra $\epsilon_\theta(x_t, c)$; thay $w = 0$ cho ra $\epsilon_\theta(x_t, \varnothing)$.
> * **B đúng:** Mô hình được huấn luyện đồng thời cả có điều kiện và không điều kiện thông qua dropout nhãn/text nên không cần classifier phụ trợ.
> * **C đúng:** Về mặt xác suất, CFG khuếch đại log-likelihood tương đối $\log p(c \mid x_t)$, làm ảnh sắc nét và bám sát prompt hơn nhưng giảm tính đa dạng (diversity).
> * **D sai:** CFG đòi hỏi chạy **hai lần forward pass** (một có điều kiện $c$, một rỗng $\varnothing$) ở mỗi bước khử nhiễu nên làm tăng gấp đôi chi phí tính toán khi suy luận.
> 
> 

---

## Natural Language Processing

### Câu 71 · Standard

What is the key mathematical property of **Rotary Position Embedding (RoPE)** when applied to query vector $q_m$ at position $m$ and key vector $k_n$ at position $n$?

* **A.** It adds a learnable bias matrix $B_{m-n}$ directly to the post-softmax attention weights.
* **B.** It rotates $2\text{D}$ subspaces of $q_m$ and $k_n$ by angles proportional to $m$ and $n$, such that the inner product $\langle R_m q_m, R_n k_n \rangle = q_m^\top R_{n-m} k_n$ depends only on the relative distance $(n - m)$ while preserving vector norms.
* **C.** It projects queries and keys onto orthogonal Chebyshev polynomials, enforcing strict causal masking without an attention mask.
* **D.** It reduces the dimensionality of $q_m$ and $k_n$ by half before computing dot products.

> **Đáp án: B.**
> **Giải thích:** Nhờ tính chất trực giao của ma trận quay $R_m^\top R_n = R_{n - m}$, tích vô hướng $\langle R_m q_m, R_n k_n \rangle = q_m^\top R_{n - m} k_n$ chỉ phụ thuộc vào khoảng cách tương đối $(n - m)$ dù phép biến đổi được áp dụng độc lập trên từng token, đồng thời bảo toàn chuẩn Euclidean $\|R_m q_m\|_2 = \|q_m\|_2$.

---

### Câu 72 · Standard

How does **Grouped-Query Attention (GQA)** bridge the gap between Multi-Head Attention (MHA) and Multi-Query Attention (MQA) in large language models?

* **A.** It shares a single Query head across multiple Key and Value heads to reduce training FLOPs.
* **B.** It partitions the $H$ query heads into $G$ groups ($1 < G < H$), where each group shares a single Key head and Value head, reducing KV-cache size by a factor of $H/G$ while maintaining quality close to MHA.
* **C.** It dynamically routes each token to only one attention head using a top-$1$ gating network.
* **D.** It computes exact attention only within local sliding windows and approximates distant tokens using low-rank SVD.

> **Đáp án: B.**
> **Giải thích:** MHA có $H$ cặp K/V riêng biệt (chất lượng cao nhưng KV-cache lớn), MQA chỉ có $1$ cặp K/V chung (KV-cache nhỏ nhất nhưng dễ giảm chất lượng). GQA chia $H$ query heads thành $G$ nhóm dùng chung K/V, giảm bộ nhớ KV-cache đi $H/G$ lần mà vẫn giữ hiệu năng gần tương đương MHA.

---

### Câu 73 · Standard

For an autoregressive language model with token-level average negative log-likelihood (cross-entropy in nats) $\mathcal{L}_{\text{CE}} = -\frac{1}{N} \sum_{t=1}^N \log P(x_t \mid x_{<t})$, which statement about **Perplexity ($\operatorname{PPL}$)** is most accurate?

* **A.** $\operatorname{PPL} = \log(\mathcal{L}_{\text{CE}})$, and lower values indicate higher uncertainty.
* **B.** $\operatorname{PPL} = \exp(\mathcal{L}_{\text{CE}})$, and models using different subword vocabularies can be fairly compared solely by their raw token-level $\operatorname{PPL}$.
* **C.** $\operatorname{PPL} = \exp(\mathcal{L}_{\text{CE}})$, and comparing raw token-level $\operatorname{PPL}$ across models with different tokenizers is invalid because $N$ varies with tokenization granularity.
* **D.** $\operatorname{PPL}$ is always bounded between $0$ and $1$ for normalized probability distributions.

> **Đáp án: C.**
> **Giải thích:** $\operatorname{PPL} = \exp(\mathcal{L}_{\text{CE}}) \in [1, +\infty)$. Vì mẫu số $N$ là tổng số **token** của văn bản, một tokenizer tách từ thành nhiều mảnh nhỏ hơn sẽ chia tổng log-xác suất cho một số $N$ lớn hơn, làm giảm giả tạo $\mathcal{L}_{\text{CE}}$ và $\operatorname{PPL}$ trên mỗi token. Để so sánh công bằng giữa hai tokenizer khác nhau, phải quy về **bits-per-character/byte (BPC/BPB)** trên cùng một chuỗi văn bản gốc.

---

### Câu 74 · Standard

In Sparse Mixture-of-Experts (MoE) language models (e.g., Switch Transformer, Mixtral), why is an **auxiliary load-balancing loss** added during training?

* **A.** To force all experts to converge to identical weights so that they can be merged at inference time.
* **B.** To prevent routing collapse, where a positive feedback loop causes the router to send nearly all tokens to a small subset of experts while leaving other experts undertrained and causing hardware bottlenecks.
* **C.** To ensure the router's top-$k$ gating probabilities sum to strictly less than $1$ for regularization.
* **D.** To eliminate the need for residual connections around the MoE feed-forward block.

> **Đáp án: B.**
> **Giải thích:** Nếu không có auxiliary load-balancing loss, các expert được chọn ngẫu nhiên nhiều hơn ở giai đoạn đầu sẽ học nhanh hơn và tiếp tục được router ưu tiên chọn (hiện tượng *routing collapse*), khiến các expert còn lại bị bỏ hoang và gây nghẽn cổ chai tính toán trên GPU.

---

### Câu 75 · Standard

When building a semantic search pipeline, what is the primary architectural trade-off between a **Bi-Encoder** (dense retriever) and a **Cross-Encoder** (reranker)?

* **A.** Bi-encoders encode queries and documents independently, enabling offline document indexing and fast ANN search without cross-token attention; Cross-encoders concatenate query and document for full cross-attention, achieving higher accuracy at the cost of $O(|D|)$ forward passes per query.
* **B.** Bi-encoders use causal masking on both queries and documents, whereas Cross-encoders use bidirectional attention only on the query.
* **C.** Cross-encoders allow precomputing document embeddings offline in a vector database, whereas Bi-encoders must re-encode every document at query time.
* **D.** Bi-encoders have higher inference latency than Cross-encoders because they require two separate transformer backbones.

> **Đáp án: A.**
> **Giải thích:** Bi-encoder ánh xạ query và document thành hai vector độc lập nên có thể tính trước embedding cho toàn bộ kho tài liệu và tìm kiếm gần đúng (ANN) trong vài mili-giây. Cross-encoder ghép `[CLS] query [SEP] doc` để mọi token tương tác chéo với nhau nên chính xác hơn nhưng không thể index trước, chỉ phù hợp cho bước rerank top-$k$.

---

### Câu 76 · Standard

How does **Speculative Decoding** accelerate autoregressive LLM inference while preserving the **exact** output probability distribution of the target model $p_{\text{target}}$?

* **A.** It quantizes the target model's weights to INT4 during odd decoding steps and uses FP16 during even steps.
* **B.** A smaller, faster draft model proposes $\gamma$ candidate tokens autoregressively, and the target model verifies all $\gamma + 1$ positions in parallel in a single forward pass using a modified rejection sampling scheme.
* **C.** It skips self-attention layers whenever the draft model's top-1 token probability exceeds $0.9$.
* **D.** It replaces autoregressive sampling with beam search of width $\gamma$ using only the draft model's logits.

> **Đáp án: B.**
> **Giải thích:** Mô hình nháp (draft) sinh nhanh $\gamma$ token liên tiếp, sau đó mô hình đích (target) kiểm tra đồng thời cả $\gamma$ token trong một lần chạy song song. Cơ chế lấy mẫu từ chối (modified rejection sampling: chấp nhận với xác suất $\min(1, p_{\text{target}}/p_{\text{draft}})$ và lấy mẫu lại từ phân phối hiệu chuẩn hóa nếu bị từ chối) đảm bảo phân phối đầu ra khớp **chính xác 100%** với $p_{\text{target}}$.

---

### Câu 77 · Difficult

You are serving an LLM with the following specifications:

* Number of transformer layers: $L = 32$
* Query heads: $H_q = 32$, using **Grouped-Query Attention (GQA)** with $G = 8$ key-value heads
* Head dimension: $d_h = 128$
* Precision: BF16 ($2\text{ bytes}$ per scalar element)

What is the exact total memory footprint (in $\text{GiB}$, where $1\text{ GiB} = 2^{30}\text{ bytes}$) required to store the **KV cache** for a batch of $B = 4$ sequences, each of length $S = 8192$ tokens?

* **A.** $1\text{ GiB}$
* **B.** $2\text{ GiB}$
* **C.** $4\text{ GiB}$
* **D.** $16\text{ GiB}$

> **Đáp án: C.**
> **Giải thích:** Tính tổng số byte theo lũy thừa của $2$:
> * Số phần tử cho cả Key và Value trên mỗi token tại $1$ lớp: $2 \times G \times d_h = 2^1 \times 2^3 \times 2^7 = 2^{11}$ phần tử.
> * Số byte trên mỗi token tại $1$ lớp (BF16 $= 2^1\text{ bytes}$): $2^{11} \times 2^1 = 2^{12}\text{ bytes}$.
> * Qua tất cả $L = 32 = 2^5$ lớp: $2^5 \times 2^{12} = 2^{17}\text{ bytes/token}$.
> * Với batch $B = 4 = 2^2$ và độ dài $S = 8192 = 2^{13}$:
> 
> 
> $$\text{Total Bytes} = 2^2 \times 2^{13} \times 2^{17} = 2^{32}\text{ bytes} = \frac{2^{32}}{2^{30}}\text{ GiB} = 4\text{ GiB}$$
> 
> 

---

### Câu 78 · Difficult

How does **FlashAttention** compute exact scaled dot-product attention without materializing the $O(N^2)$ attention matrix in GPU High-Bandwidth Memory (HBM)?

* **A.** It approximates the softmax kernel using random Fourier features so that attention can be computed in $O(N)$ time.
* **B.** It partitions $Q, K, V$ into blocks loaded into fast on-chip SRAM, computes softmax incrementally using online running maximum and normalization statistics, and recomputes attention weights during the backward pass instead of storing them in HBM.
* **C.** It prunes all attention scores below $1/\sqrt{d_k}$ to zero so the attention matrix can be stored in sparse CSR format.
* **D.** It computes the forward pass in FP8 and skips gradient computation for the softmax Jacobian during backpropagation.

> **Đáp án: B.**
> **Giải thích:** FlashAttention chia nhỏ $Q, K, V$ thành các khối (blocks) vừa với bộ nhớ đệm SRAM siêu nhanh trên chip, dùng thuật toán **online softmax** (cập nhật giá trị lớn nhất $m$ và tổng chuẩn hóa $\ell$ theo từng khối) để tính đầu ra chính xác mà không bao giờ ghi ma trận $N \times N$ ra HBM. Ở pha backward, nó chỉ lưu $(O, m, \ell)$ và tính lại khối attention trên SRAM.

---

### Câu 79 · Difficult

**Chọn một hoặc nhiều phương án.**

Consider the theoretical derivation of **Direct Preference Optimization (DPO)** from the KL-constrained RLHF objective $\max_\pi \mathbb{E}_{x, y \sim \pi}[r(x, y)] - \beta D_{\text{KL}}\bigl(\pi(y \mid x) \mathbin\Vert \pi_{\text{ref}}(y \mid x)\bigr)$. Which statements are correct?

* **A.** The closed-form optimal policy takes the Boltzmann form $\pi^*(y \mid x) = \frac{1}{Z(x)} \pi_{\text{ref}}(y \mid x) \exp\bigl(\frac{1}{\beta} r(x, y)\bigr)$.
* **B.** Substituting the reparameterized reward $r(x, y) = \beta \log \frac{\pi^*(y \mid x)}{\pi_{\text{ref}}(y \mid x)} + \beta \log Z(x)$ into the Bradley–Terry preference model cancels the intractable partition function $Z(x)$ because preference probabilities depend only on reward differences $r(x, y_w) - r(x, y_l)$.
* **C.** Increasing the hyperparameter $\beta$ weakens the KL constraint, allowing $\pi_\theta$ to deviate more aggressively from $\pi_{\text{ref}}$.
* **D.** Because DPO optimizes purely on static offline preference pairs $(x, y_w, y_l)$ without on-policy sampling or an explicit reward model, it can suffer from distribution shift as $\pi_\theta$ moves away from the data-generating policy.

> **Đáp án: A, B, D.**
> **Giải thích:**
> * **A đúng:** Nghiệm giải tích của bài toán tối ưu có ràng buộc KL chính là phân phối Gibbs/Boltzmann chuẩn hóa bởi hàm phân hoạch $Z(x)$.
> * **B đúng:** Trong mô hình Bradley–Terry $\sigma(r(x, y_w) - r(x, y_l))$, số hạng $\beta \log Z(x)$ ở cả hai vế tự triệt tiêu hoàn toàn.
> * **C sai:** $\beta$ là hệ số phạt KL; tăng $\beta$ làm **tăng** lực kéo giữ $\pi_\theta$ ở gần $\pi_{\text{ref}}$.
> * **D đúng:** DPO là thuật toán offline trên tập cặp cố định nên dễ gặp hiện tượng lệch phân phối (out-of-distribution shift) khi chính sách cập nhật đi xa dữ liệu gốc.
> 
> 

---

### Câu 80 · Difficult

In modern LLM architectures (such as LLaMA and Mistral), standard FFN layers with two linear projections ($W_{\text{up}} \in \mathbb{R}^{d \times d_{\text{ff}}}$ and $W_{\text{down}} \in \mathbb{R}^{d_{\text{ff}} \times d}$, where $d_{\text{ff}} = 4d$) are replaced by **SwiGLU** FFN layers containing three linear projections ($W_{\text{gate}}, W_{\text{up}} \in \mathbb{R}^{d \times d'_{\text{ff}}}$ and $W_{\text{down}} \in \mathbb{R}^{d'_{\text{ff}} \times d}$). Ignoring biases, what value of $d'_{\text{ff}}$ keeps the total parameter count of the SwiGLU FFN layer identical to that of the standard $4d$ FFN layer?

* **A.** $2d$
* **B.** $\dfrac{5}{2}d$
* **C.** $\dfrac{8}{3}d$
* **D.** $3d$

> **Đáp án: C.**
> **Giải thích:**
> * Số tham số của FFN chuẩn ($2$ ma trận với $d_{\text{ff}} = 4d$): $2 \times (d \cdot 4d) = 8d^2$.
> * Số tham số của SwiGLU FFN ($3$ ma trận với chiều ẩn $d'_{\text{ff}}$): $3 \times (d \cdot d'_{\text{ff}}) = 3d \cdot d'_{\text{ff}}$.
> * Cân bằng ngân sách tham số: $3d \cdot d'_{\text{ff}} = 8d^2 \implies d'_{\text{ff}} = \frac{8}{3}d$.
> 
> 


---

## Machine Learning (Câu 81 – Câu 86)

### Câu 81 · Standard *(Nguồn: Stanford CS229)*

Suppose you train a multinomial Naive Bayes spam classifier with vocabulary size $\vert{}V\vert{} = 10{,}000$ using Laplace (add-1) smoothing. In the training set, documents belonging to class $y = 1$ ("spam") contain a total of $50{,}000$ word tokens, and the word `"lottery"` appears $0$ times in spam documents. What is the estimated conditional probability $\hat{P}(\text{"lottery"} \mid y = 1)$?

* **A.** $0$
* **B.** $\dfrac{1}{50{,}000}$
* **C.** $\dfrac{1}{60{,}000}$
* **D.** $\dfrac{1}{10{,}000}$

> **Đáp án: C.**
> **Giải thích:** Công thức ước lượng Multinomial Naive Bayes với làm trơn Laplace (add-1) là $\hat{P}(w \mid y = 1) = \frac{\operatorname{count}(w, y=1) + 1}{\sum_{w' \in V} \operatorname{count}(w', y=1) + \vert{}V\vert{}} = \frac{0 + 1}{50{,}000 + 10{,}000} = \frac{1}{60{,}000}$.

---

### Câu 82 · Standard *(Nguồn: MIT 6.036 / 6.390)*

Let $X \in \mathbb{R}^{n \times d}$ have singular value decomposition $X = U \Sigma V^\top$ with nonzero singular values $\sigma_1, \dots, \sigma_r > 0$. In Ridge Regression $\hat{w}_{\text{ridge}} = \arg\min_w \Vert{}Xw - y\Vert{}_2^2 + \lambda \Vert{}w\Vert{}_2^2$ ($\lambda > 0$), by what factor does $\lambda$ shrink the component of the fitted prediction $X\hat{w}_{\text{ridge}}$ along the $j$-th left singular vector $u_j$ compared to ordinary least squares ($\lambda = 0$)?

* **A.** $\dfrac{\sigma_j}{\sigma_j + \lambda}$
* **B.** $\dfrac{\sigma_j^2}{\sigma_j^2 + \lambda}$
* **C.** $\dfrac{\lambda}{\sigma_j^2 + \lambda}$
* **D.** $\dfrac{1}{1 + \lambda \sigma_j^2}$

> **Đáp án: B.**
> **Giải thích:** Thay $X = U\Sigma V^\top$ vào nghiệm đóng $\hat{w}_{\text{ridge}} = (X^\top X + \lambda I)^{-1} X^\top y$, ta có $X\hat{w}_{\text{ridge}} = U \Sigma (\Sigma^2 + \lambda I)^{-1} \Sigma U^\top y = \sum_{j=1}^r \frac{\sigma_j^2}{\sigma_j^2 + \lambda} u_j (u_j^\top y)$. Các phương có phương sai nhỏ ($\sigma_j^2 \ll \lambda$) bị co rút mạnh nhất.

---

### Câu 83 · Standard *(Nguồn: CMU 10-701 / 10-601)*

In binary AdaBoost with labels $y_i \in \{-1, +1\}$, at round $t$, a weak classifier $h_t$ achieves weighted training error $\epsilon_t = 0.2$ (where $\sum_{i=1}^n D_t(i) = 1$) and receives voting weight $\alpha_t = \frac{1}{2}\ln\!\left(\frac{1 - \epsilon_t}{\epsilon_t}\right)$. After updating and normalizing the sample weights $D_{t+1}(i) = \frac{D_t(i)\exp(-\alpha_t y_i h_t(x_i))}{Z_t}$, what is the total probability mass $\sum_{i : y_i \neq h_t(x_i)} D_{t+1}(i)$ assigned to the examples misclassified by $h_t$?

* **A.** $0.2$
* **B.** $0.4$
* **C.** $0.5$
* **D.** $0.8$

> **Đáp án: C.**
> **Giải thích:** Với các mẫu phân loại sai ($y_i h_t(x_i) = -1$), tổng trọng số trước chuẩn hóa là $\epsilon_t e^{\alpha_t} = \epsilon_t \sqrt{\frac{1-\epsilon_t}{\epsilon_t}} = \sqrt{\epsilon_t(1-\epsilon_t)}$. Với các mẫu phân loại đúng ($y_i h_t(x_i) = +1$), tổng trọng số trước chuẩn hóa là $(1-\epsilon_t)e^{-\alpha_t} = \sqrt{\epsilon_t(1-\epsilon_t)}$. Do đó sau chuẩn hóa, tổng trọng số của nhóm phân loại sai luôn bằng chính xác $\frac{1}{2} = 0.5$ bất kể giá trị $\epsilon_t \in (0, 0.5)$.

---

### Câu 84 · Standard *(Nguồn: UC Berkeley CS189)*

In Gaussian Discriminant Analysis (GDA) for binary classification $y \in \{0, 1\}$, suppose the class-conditional densities are $x \mid y = 0 \sim \mathcal{N}(\mu_0, \Sigma)$ and $x \mid y = 1 \sim \mathcal{N}(\mu_1, \Sigma)$ with a **shared** positive-definite covariance matrix $\Sigma \succ 0$ and prior $P(y = 1) = \pi$. Which statement about the posterior probability $P(y = 1 \mid x)$ is true?

* **A.** $P(y = 1 \mid x)$ takes the logistic sigmoid form $\sigma(w^\top x + b)$ with weight vector $w = \Sigma^{-1}(\mu_1 - \mu_0)$, yielding a linear decision boundary.
* **B.** $P(y = 1 \mid x)$ produces a quadratic decision boundary unless $\mu_0 = -\mu_1$.
* **C.** $P(y = 1 \mid x)$ is independent of the class prior $\pi$ whenever $\Sigma = I$.
* **D.** GDA requires iterative gradient ascent to estimate $\mu_0, \mu_1, \Sigma$ because no closed-form MLE exists.

> **Đáp án: A.**
> **Giải thích:** Khi hai lớp dùng chung ma trận hiệp phương sai $\Sigma$, số hạng bậc hai $-\frac{1}{2}x^\top \Sigma^{-1} x$ ở tử và mẫu triệt tiêu lẫn nhau trong định lý Bayes, đưa $\log \frac{P(y=1\mid x)}{P(y=0\mid x)}$ về hàm tuyến tính $w^\top x + b$ với $w = \Sigma^{-1}(\mu_1 - \mu_0)$.

---

### Câu 85 · Difficult *(Nguồn: Stanford CS229)*

**Chọn một hoặc nhiều phương án.**

Consider the Evidence Lower Bound (ELBO) identity for a latent-variable model with observed data $x$ and latent variable $z$:

$$\log p_\theta(x) = \mathcal{L}(q, \theta) + D_{\text{KL}}\bigl(q(z) \mathbin\Vert p_\theta(z \mid x)\bigr), \quad \mathcal{L}(q, \theta) = \mathbb{E}_{z \sim q}\!\left[\log \frac{p_\theta(x, z)}{q(z)}\right]$$

Which statements about the exact Expectation–Maximization (EM) algorithm are correct?

* **A.** In the E-step at iteration $t$, setting $q^{(t)}(z) = p_{\theta^{(t)}}(z \mid x)$ maximizes $\mathcal{L}(q, \theta^{(t)})$ with respect to $q$ and makes the bound tight: $\mathcal{L}(q^{(t)}, \theta^{(t)}) = \log p_{\theta^{(t)}}(x)$.
* **B.** In the M-step, maximizing $\mathcal{L}(q^{(t)}, \theta)$ with respect to $\theta$ is equivalent to maximizing the expected complete-data log-likelihood $\mathbb{E}_{z \sim p_{\theta^{(t)}}(z \mid x)}[\log p_\theta(x, z)]$.
* **C.** Every EM sequence $\{\theta^{(t)}\}$ is guaranteed to converge to the unique global maximum of $\log p_\theta(x)$ regardless of initialization.
* **D.** During the M-step, as $\theta$ updates from $\theta^{(t)}$ to $\theta^{(t+1)}$ with $q^{(t)}$ held fixed, $D_{\text{KL}}\bigl(q^{(t)}(z) \mathbin\Vert p_\theta(z \mid x)\bigr)$ stays identically equal to $0$.

> **Đáp án: A, B.**
> **Giải thích:**
> * **A đúng:** Vì $D_{\text{KL}} \ge 0$ và bằng $0$ khi $q(z) = p_{\theta^{(t)}}(z \mid x)$, bước E làm chặt chặn dưới ELBO bằng đúng $\log p_{\theta^{(t)}}(x)$.
> * **B đúng:** Khai triển $\mathcal{L}(q^{(t)}, \theta) = \mathbb{E}_{q^{(t)}}[\log p_\theta(x, z)] - \mathbb{E}_{q^{(t)}}[\log q^{(t)}(z)]$; số hạng thứ hai không phụ thuộc $\theta$.
> * **C sai:** EM đảm bảo $\log p_{\theta^{(t+1)}}(x) \ge \log p_{\theta^{(t)}}(x)$ nhưng chỉ hội tụ về cực đại địa phương (hoặc điểm yên ngựa), phụ thuộc khởi tạo.
> * **D sai:** Khi $\theta$ thay đổi, hậu nghiệm $p_\theta(z \mid x)$ dịch chuyển khỏi $q^{(t)}(z)$ nên $D_{\text{KL}} \ge 0$ tăng lên, giúp $\log p_\theta(x)$ tăng còn nhiều hơn mức tăng của ELBO.
> 
> 

---

### Câu 86 · Difficult *(Nguồn: MIT 6.036 / Stanford CS229)*

A zero-mean dataset $X \in \mathbb{R}^{100 \times 5}$ ($100$ samples in $\mathbb{R}^5$) has sample covariance matrix $S = \frac{1}{100} X^\top X$ with eigenvalues $\lambda_1 = 10$, $\lambda_2 = 6$, $\lambda_3 = 3$, $\lambda_4 = 0.8$, and $\lambda_5 = 0.2$. If we project all $100$ samples onto the top $k = 2$ principal components and reconstruct them back in $\mathbb{R}^5$, what is the **average squared Euclidean reconstruction error** $\frac{1}{100}\sum_{i=1}^{100} \Vert{}x_i - \hat{x}_i\Vert{}_2^2$?

* **A.** $1.0$
* **B.** $4.0$
* **C.** $16.0$
* **D.** $400.0$

> **Đáp án: B.**
> **Giải thích:** Sai số tái tạo bình phương trung bình trên mỗi điểm dữ liệu khi giữ lại $k$ thành phần chính đầu tiên bằng đúng tổng các trị riêng bị loại bỏ của ma trận hiệp phương sai mẫu $S = \frac{1}{n}X^\top X$: $\sum_{j=3}^5 \lambda_j = 3 + 0.8 + 0.2 = 4.0$.

---

## Computer Vision (Câu 87 – Câu 92)

### Câu 87 · Standard *(Nguồn: Stanford CS231n)*

Consider a `Conv2d` layer with $C_{\text{in}} = 32$ input channels, $C_{\text{out}} = 64$ output channels, kernel size $3 \times 3$, and `bias=False`, immediately followed by a `BatchNorm2d(64)` layer with learnable affine parameters $\gamma$ and $\beta$. What is the **exact total number of learnable parameters** across both layers combined?

* **A.** $18{,}432$
* **B.** $18{,}496$
* **C.** $18{,}560$
* **D.** $18{,}688$

> **Đáp án: C.**
> **Giải thích:**
> * Số tham số học được của `Conv2d` (không bias): $64 \times 32 \times 3 \times 3 = 18{,}432$.
> * Số tham số học được của `BatchNorm2d(64)`: gồm vector scale $\gamma \in \mathbb{R}^{64}$ và shift $\beta \in \mathbb{R}^{64}$, tổng cộng $2 \times 64 = 128$ (lưu ý `running_mean` và `running_var` là buffer thống kê cập nhật bằng trung bình trượt, không phải tham số học qua gradient).
> * Tổng cộng: $18{,}432 + 128 = 18{,}560$.
> 
> 

---

### Câu 88 · Standard *(Nguồn: Stanford CS231n)*

Which statement accurately contrasts **vanilla input-gradient saliency maps** (Simonyan et al.) and the **Fast Gradient Sign Method (FGSM)** for an image classifier with class score $S_c(I)$ and training loss $\mathcal{L}(\theta, I, y)$?

* **A.** Saliency maps compute $\nabla_\theta S_c(I)$ with respect to network weights, whereas FGSM computes $\nabla_I \mathcal{L}$ with respect to pixels.
* **B.** Saliency maps compute $\nabla_I S_c(I)$ with respect to input pixels via a single backward pass to highlight influential spatial regions; FGSM perturbs pixels by $+\epsilon \operatorname{sign}(\nabla_I \mathcal{L}(\theta, I, y))$ to maximize loss and craft adversarial examples.
* **C.** Both methods require modifying the network architecture to insert global average pooling before the final linear layer.
* **D.** FGSM perturbs the image by $-\epsilon \nabla_I S_c(I)$ to maximize the predicted probability of the ground-truth class $y$.

> **Đáp án: B.**
> **Giải thích:** Cả hai kỹ thuật đều lấy gradient theo ảnh đầu vào $I$: Saliency map đo độ nhạy $\vert{}\nabla_I S_c(I)\vert{}$ của điểm số lớp $c$ đối với từng pixel, còn FGSM dịch chuyển ảnh theo dấu của gradient hàm mất mát $+\epsilon \operatorname{sign}(\nabla_I \mathcal{L})$ để làm mô hình dự đoán sai.

---

### Câu 89 · Standard *(Nguồn: CMU 16-385 / Stanford CS131)*

In the Harris corner detector, the $2 \times 2$ structure tensor (second-moment matrix) over a local image window $W$ is

$$M = \sum_{(x, y) \in W} w(x, y) \begin{bmatrix} I_x^2 & I_x I_y \\ I_x I_y & I_y^2 \end{bmatrix}$$

with eigenvalues $\lambda_1 \ge \lambda_2 \ge 0$. Which eigenvalue profile characterizes a **corner** versus an **edge**?

* **A.** Corner: $\lambda_1 \gg \lambda_2 \approx 0$; Edge: $\lambda_1 \approx \lambda_2 \gg 0$.
* **B.** Corner: $\lambda_1 \approx \lambda_2 \gg 0$; Edge: $\lambda_1 \gg \lambda_2 \approx 0$.
* **C.** Corner: $\lambda_1 \approx \lambda_2 \approx 0$; Edge: $\lambda_1 < 0$ and $\lambda_2 > 0$.
* **D.** Corner: $\det(M) < 0$; Edge: $\operatorname{trace}(M) = 0$.

> **Đáp án: B.**
> **Giải thích:** Tại một góc (corner), cường độ ảnh biến thiên mạnh theo cả hai phương trực giao nên cả hai trị riêng $\lambda_1, \lambda_2$ đều lớn. Tại một cạnh (edge), cường độ chỉ biến thiên vuông góc với cạnh và không đổi dọc theo cạnh nên $\lambda_1 \gg \lambda_2 \approx 0$. Tại vùng phẳng (flat), $\lambda_1 \approx \lambda_2 \approx 0$.

---

### Câu 90 · Standard *(Nguồn: Stanford CS231n)*

During inference in a standard object detector, class-wise Non-Maximum Suppression (NMS) is applied with threshold $\tau_{\text{NMS}} = 0.5$. Suppose two distinct people stand closely side-by-side in the image, and the detector predicts two high-scoring `"person"` bounding boxes $B_1$ (score $0.95$) and $B_2$ (score $0.88$) with $\operatorname{IoU}(B_1, B_2) = 0.72$. What happens under standard hard NMS?

* **A.** Both $B_1$ and $B_2$ are retained because both scores exceed $0.5$.
* **B.** $B_2$ is completely discarded (producing a false negative) because it has the same class as $B_1$ and $\operatorname{IoU}(B_1, B_2) > 0.5$.
* **C.** $B_1$ and $B_2$ are averaged into a single wider bounding box with score $0.915$.
* **D.** Standard NMS only suppresses boxes whose $\operatorname{IoU}$ is strictly less than $\tau_{\text{NMS}}$.

> **Đáp án: B.**
> **Giải thích:** Hard NMS loại bỏ mọi hộp cùng lớp có $\operatorname{IoU} > \tau_{\text{NMS}}$ với hộp có điểm cao hơn ($B_1$), bất kể đó là dự đoán trùng lặp hay một đối tượng thật khác bị che khuất một phần (đây là hạn chế chính được khắc phục bởi Soft-NMS).

---

### Câu 91 · Difficult *(Nguồn: CMU 16-385)*

In a rectified stereo camera rig with focal length $f$ (in pixels) and baseline $B$ (in meters), a 3D point at depth $Z$ has horizontal disparity $d = u_L - u_R = \frac{fB}{Z}$. Suppose disparity estimation has a constant measurement uncertainty $\vert{}\Delta d\vert{}$ (in pixels). How does the resulting depth error $\vert{}\Delta Z\vert{}$ scale with true depth $Z$?

* **A.** $\vert{}\Delta Z\vert{}$ is independent of $Z$.
* **B.** $\vert{}\Delta Z\vert{}$ scales linearly with $Z$ ($\vert{}\Delta Z\vert{} \propto Z$).
* **C.** $\vert{}\Delta Z\vert{}$ scales quadratically with $Z$ ($\vert{}\Delta Z\vert{} \propto Z^2$).
* **D.** $\vert{}\Delta Z\vert{}$ scales inversely with $Z$ ($\vert{}\Delta Z\vert{} \propto 1/Z$).

> **Đáp án: C.**
> **Giải thích:** Từ $Z = \frac{fB}{d}$, lấy vi phân theo $d$ ta được $\left\vert{}\frac{dZ}{dd}\right\vert{} = \frac{fB}{d^2} = \frac{Z^2}{fB}$. Do đó $\vert{}\Delta Z\vert{} \approx \frac{Z^2}{fB}\vert{}\Delta d\vert{} \propto Z^2$: sai số độ sâu tăng theo bình phương khoảng cách.

---

### Câu 92 · Difficult *(Nguồn: Stanford CS231n)*

An input tensor of spatial resolution $7 \times 7$ is passed through a `ConvTranspose2d` layer with kernel size $K = 4$, stride $S = 2$, padding $P = 1$, and `output_padding = 0`. What is the exact output spatial resolution $H_{\text{out}} \times W_{\text{out}}$?

* **A.** $12 \times 12$
* **B.** $13 \times 13$
* **C.** $14 \times 14$
* **D.** $15 \times 15$

> **Đáp án: C.**
> **Giải thích:** Công thức tính kích thước đầu ra của `ConvTranspose2d` là:

$$> H_{\text{out}} = (H_{\text{in}} - 1) \times S - 2P + K + \text{output\_padding} = (7 - 1) \times 2 - 2(1) + 4 + 0 = 12 - 2 + 4 = 14 >$$

---

## Natural Language Processing (Câu 93 – Câu 98)

### Câu 93 · Standard *(Nguồn: Stanford CS224n)*

What computational bottleneck in standard Skip-Gram Word2Vec does **Negative Sampling (SGNS)** solve?

* **A.** It eliminates the need to store separate center-word and context-word embedding matrices.
* **B.** It replaces the expensive full-vocabulary softmax denominator $\sum_{w' \in V} \exp(u_{w'}^\top v_c)$ of cost $O(|V| \cdot d)$ per update with $k$ binary logistic classifications over sampled noise words, reducing per-step cost to $O(k \cdot d)$.
* **C.** It allows Word2Vec to produce contextualized token embeddings that change dynamically with sentence syntax.
* **D.** It guarantees that the learned word embedding matrix $W \in \mathbb{R}^{|V| \times d}$ has orthonormal columns.

> **Đáp án: B.**
> **Giải thích:** Tính mẫu số chuẩn hóa của softmax trên toàn bộ từ điển $|V|$ (thường hàng trăm nghìn từ) ở mỗi bước cập nhật tốn $O(|V\vert{} \cdot d)$. SGNS chuyển bài toán thành phân loại nhị phân phân biệt cặp từ thật với $k$ từ nhiễu ngẫu nhiên ($k \approx 5\text{–}20$), giảm độ phức tạp xuống $O(k \cdot d)$.

---

### Câu 94 · Standard *(Nguồn: Stanford CS224n)*

In sequence-to-sequence text generation, why does **unnormalized Beam Search** (scoring partial hypotheses by $\sum_{t=1}^T \log P(y_t \mid y_{<t}, x)$) systematically prefer overly short outputs, and how is this corrected?

* **A.** Because conditional probabilities satisfy $P(y_t \mid \cdot) \le 1$, each additional token adds a non-positive term $\log P(y_t \mid \cdot) \le 0$; dividing the cumulative log-probability by $T^\alpha$ (length normalization, e.g., $\alpha \approx 0.7$) removes this penalty.
* **B.** Because softmax temperature automatically decays to $0$ after $10$ decoding steps.
* **C.** Because the `` token is always assigned a prior probability of $0.5$ at every timestep.
* **D.** Because beam width $B$ shrinks by $1$ after every generated token.

> **Đáp án: A.**
> **Giải thích:** Vì $\log P(y_t \mid y_{<t}, x) \le 0$ tại mọi bước $t$, chuỗi càng dài thì tổng log-xác suất càng âm. Chia tổng điểm cho $T^\alpha$ ($\alpha \in [0.6, 0.7]$) giúp so sánh công bằng các giả thuyết có độ dài khác nhau.

---

### Câu 95 · Standard *(Nguồn: Stanford CS224n)*

Why does the **BLEU** machine translation metric include an explicit **Brevity Penalty (BP)** alongside modified $n$-gram precision?

* **A.** To penalize translations that contain out-of-vocabulary subword tokens.
* **B.** Because modified $n$-gram precision measures precision without recall; without BP, a degenerate system emitting a single frequent word (e.g., `"the"`) could achieve $100\%$ unigram precision.
* **C.** To ensure BLEU scores remain invariant to sentence-level word order permutations.
* **D.** To normalize BLEU scores across different target languages with different morphological complexity.

> **Đáp án: B.**
> **Giải thích:** Modified $n$-gram precision chỉ kiểm tra xem các $n$-gram sinh ra có xuất hiện trong bản dịch tham chiếu hay không (precision) mà không kiểm tra độ phủ (recall). Brevity Penalty phạt các bản dịch ngắn hơn độ dài tham chiếu để ngăn mô hình gian lận điểm bằng cách chỉ sinh 1–2 từ phổ biến.

---

### Câu 96 · Standard *(Nguồn: Stanford CS224n / MIT 6.864)*

Which statement accurately describes the attention masks in **BERT** (encoder-only), **GPT** (causal decoder-only), and **T5** (encoder–decoder)?

* **A.** BERT uses causal masking; GPT uses bidirectional masking; T5 uses causal masking in both encoder and decoder.
* **B.** BERT uses bidirectional self-attention; GPT uses lower-triangular causal self-attention; T5 uses bidirectional self-attention in the encoder, causal self-attention in the decoder, and unmasked cross-attention from decoder queries to all encoder outputs.
* **C.** All three architectures apply causal masking during pretraining and switch to bidirectional masking during fine-tuning.
* **D.** T5 applies causal masking in its cross-attention layer so decoder step $t$ can only attend to encoder positions $1 \dots t$.

> **Đáp án: B.**
> **Giải thích:** Encoder luôn nhìn toàn bộ chuỗi nguồn hai chiều (bidirectional); Decoder tự hồi quy phải che các token tương lai (causal mask); Cross-attention cho phép mọi vị trí decoder truy vấn toàn bộ biểu diễn của encoder.

---

### Câu 97 · Difficult *(Nguồn: Stanford CS224n)*

Consider a standard Transformer decoder block with hidden dimension $d_{\text{model}} = 1024$, multi-head self-attention projections $W_Q, W_K, W_V, W_O \in \mathbb{R}^{d_{\text{model}} \times d_{\text{model}}}$, and a standard two-layer FFN with inner dimension $d_{\text{ff}} = 4 d_{\text{model}} = 4096$. Ignoring biases and LayerNorm parameters, what is the **exact total number of trainable parameters** in one Transformer decoder block?

* **A.** $6{,}291{,}456$ ($6 d_{\text{model}}^2$)
* **B.** $8{,}388{,}608$ ($8 d_{\text{model}}^2$)
* **C.** $12{,}582{,}912$ ($12 d_{\text{model}}^2$)
* **D.** $16{,}777{,}216$ ($16 d_{\text{model}}^2$)

> **Đáp án: C.**
> **Giải thích:**
> * Khối Self-Attention ($W_Q, W_K, W_V, W_O$): $4 \times d_{\text{model}}^2$.
> * Khối FFN ($W_1 \in \mathbb{R}^{d_{\text{model}} \times 4d_{\text{model}}}$ và $W_2 \in \mathbb{R}^{4d_{\text{model}} \times d_{\text{model}}}$): $4d_{\text{model}}^2 + 4d_{\text{model}}^2 = 8d_{\text{model}}^2$.
> * Tổng tham số mỗi block: $12 d_{\text{model}}^2 = 12 \times 1024^2 = 12 \times 1{,}048{,}576 = 12{,}582{,}912$.
> 
> 

---

### Câu 98 · Difficult *(Nguồn: Stanford CS224n)*

**Chọn một hoặc nhiều phương án.**

During autoregressive language model training, **Teacher Forcing** feeds the ground-truth token $y_{t-1}^*$ at step $t$ rather than the model's own predicted token $\hat{y}_{t-1}$. Which statements about **exposure bias** and its mitigations are correct?

* **A.** Teacher forcing causes **exposure bias**: at inference time, the model conditions on its own imperfect generated prefix $\hat{y}_{<t}$, causing errors to compound along the sequence because self-generated prefixes were never seen during training.
* **B.** **Scheduled Sampling** mitigates exposure bias by gradually increasing the probability of feeding the model's own sampled/predicted token $\hat{y}_{t-1}$ instead of $y_{t-1}^*$ during training.
* **C.** In a Transformer decoder, teacher forcing prevents parallel computation across sequence positions during training, forcing sequential step-by-step forward passes.
* **D.** **Sequence-level RL / Minimum Risk Training** (optimizing sequence-level rewards over full model rollouts) directly mitigates exposure bias by training the policy on its own sampled trajectories.

> **Đáp án: A, B, D.**
> **Giải thích:**
> * **A đúng:** Đây là định nghĩa chuẩn của *exposure bias* (sự lệch phân phối đầu vào giữa lúc train dùng ground-truth và lúc inference dùng tự hồi quy).
> * **B đúng:** Scheduled Sampling (Bengio et al., 2015) trộn dần token tự sinh $\hat{y}_{t-1}$ vào quá trình huấn luyện.
> * **C sai:** Ngược lại hoàn toàn—chính nhờ Teacher Forcing kết hợp causal mask mà Transformer có thể tính song song toàn bộ $T$ vị trí cùng lúc khi train.
> * **D đúng:** Huấn luyện cấp độ chuỗi (sequence-level RL / MRT) cho phép mô hình tự sinh quỹ đạo (rollout) và nhận phản hồi trực tiếp trên phân phối sinh của chính nó.
> 
> 

---
