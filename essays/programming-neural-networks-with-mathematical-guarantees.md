# Programming neural networks with mathematical guarantees

*What would it mean to specify a neural component the way we specify a conventional program, and prove that its weights implement that specification?*

By Dana Edwards

A neural network can be excellent at recognizing a defect in a photograph and still be a poor way to implement an ordinary arithmetic rule. If the rule is known, I would rather write it down exactly than train a model to approximate it.

This is part of the motivation behind my research on weight-space synthesis. I want the ability to specify a function and obtain a neural implementation whose behavior is known in advance. In conventional programming, we take this for granted. We expect a correctly implemented integer addition to work for every input within its numerical limits. Why shouldn't we be able to demand that kind of guarantee from certain parts of a neural network?

The answer depends on what the neural component is intended to do, the architecture, and the arithmetic it uses. My research focuses on precisely defined numerical programs. It is possible to reason about such programs without making a claim about every behavior of a learned model.

## A practical example: the inspection camera

Consider a machine-vision system that helps detect manufacturing defects. Its camera produces quantized measurements. Before passing those measurements to a learned inspection model, an engineer may want to calibrate them, constrain their numerical range, and flag unexpected readings.

For illustration, suppose one sensor reports an integer between 0 and 4095. The engineer has independently established that readings from 400 to 3600 are within the operating range. A simple preprocessing contract is

$$
D=\{0,1,\ldots,4095\},
$$

$$
c(x)=\min(3200,\max(0,x-400)),
$$

$$
v(x)=
\begin{cases}
1,&400\leq x\leq3600,\\
0,&\text{otherwise}.
\end{cases}
$$

Here $D$ is the set of possible digital readings, $c$ is the calibrated value and $v$ is a validity flag. The number 1 means the reading lies within the declared interval; 0 means it does not.

Read the first formula for $c$ from the inside out. Subtract 400 from the reading. The maximum with zero prevents a negative result. The minimum with 3200 prevents a result above 3200. Think of a ruler with two physical stops: no matter how far you move the slider, the reported position cannot escape those stops.

| Raw input | Calibrated value | Range-valid flag |
|---:|---:|---:|
| 399 | 0 | 0 |
| 400 | 0 | 1 |
| 401 | 1 | 1 |
| 2000 | 1600 | 1 |
| 3600 | 3200 | 1 |
| 3601 | 3200 | 0 |

The boundary examples matter. A reading of 3601 produces the same clipped value as 3600, but the validity flag distinguishes them. Without the flag, a downstream system could mistake a clipped out-of-range measurement for a valid one.

This is a deliberately small example. The point is that the intended behavior is entirely specified, including the awkward cases at the boundaries. The thresholds are illustrative; in a real installation, the engineer must justify them using the sensor and application requirements.

<figure class="image"><img src="../assets/essays/neural-arithmetic/sensor-contract.svg" alt="Clipped numerical calibration and binary validity flag on the declared 12-bit digital input domain." loading="lazy"><figcaption>Two outputs, one contract. The value at the upper stop is identical for 3600 and 3601, while the separate validity flag changes. Try this exact example in the <a href="https://thedarklightx.github.io/Certified-Neural-Arithmetic/#lab">live lab</a>.</figcaption></figure>

## What it means to compile a contract into weights

A conventional compiler takes source code and generates instructions for a machine. A contract-to-weights compiler takes a mathematical specification for a supported numerical function and generates the weights and biases of a neural component.

Let the entire example contract be written as

$$
S(x)=(c(x),v(x)).
$$

Let $N_\theta$ be the neural network with parameter set $\theta$. The correctness claim is

$$
\forall x\in D,\qquad N_\theta(x)=S(x).
$$

The upside-down A means “for every.” The equation says that every digital reading in the declared domain produces exactly the contracted output. This includes both outputs, not just the calibration.

There is a major difference between this assertion and a claim of 100% accuracy on a test dataset. The latter describes the inputs tested. The former makes a statement about the entire specified domain. A proof must justify that statement, under explicit assumptions about the implemented network and its numerical semantics.

A useful deliverable would have four parts: the original readable specification, the executable neural weights, a certificate connecting those weights to that specification, and an independent way to check the certificate. If a request is unsupported, the compiler should say so rather than silently approximate it.

## The functional point of view: a pure function implemented in weights

I tend to think about software in terms of pure functions and their contracts. A pure function returns the same result whenever it receives the same input. It does not change a database, send a message, read an external clock or alter hidden state. The function can be understood in isolation.

A fixed neural network with deterministic execution can be viewed the same way. In the camera example, the function takes a digital reading and returns a pair:

$$
S:D\longrightarrow\{0,\ldots,3200\}\times\{0,1\}.
$$

The arrow means “maps an input from the set on the left to an output in the set on the right.” The multiplication sign between the output sets describes a pair of values, rather than multiplication of numbers.

Once equivalence to the specification has been proved, the network is another implementation of that pure function. Its internal coefficients become an implementation detail. A developer can reason about the contract, replace the implementation with another certified one and reuse that reasoning, provided the new implementation satisfies the same numerical and interface assumptions.

This fits the functional core, imperative shell approach to software architecture. The core contains mathematical transformations; the shell deals with effects such as reading a sensor, logging a result or notifying an operator. A verified neural function can live inside the core. Learned functions can also occupy the core if they execute purely, though purity alone says nothing about whether their outputs meet a desired specification.

| Functional concept | Neural implementation |
|---|---|
| Function signature | Declared numerical input and output domains |
| Pure evaluation | Fixed weights and deterministic inference |
| Contract | Required mathematical input-output behavior |
| Composition | Connecting compatible neural interfaces |
| Correctness proof | Certificate establishing equivalence under stated assumptions |

The practical consequence is a library of verified neural functions. Imagine building a numerical pipeline from a few independently checked modules, just as a functional programmer composes ordinary functions. Instead of retraining the whole pipeline to make one small rule change, the engineer can revise the affected contract and check the replacement and its interfaces.

A pure function cannot control physical equipment merely by returning a number. An independently designed shell decides how to act on the result. This distinction keeps behavioral guarantees about numerical computation separate from claims about the safety of the overall system.

<figure class="image"><img src="../assets/essays/neural-arithmetic/functional-composition.svg" alt="Diagram of deterministic module A and B composed within a functional core with an interface proof." loading="lazy"><figcaption>Two pure functions compose through a checked interface. External effects remain the responsibility of the surrounding shell.</figcaption></figure>

## Why the proof is the harder part

For a single twelve-bit sensor, there are 4,096 possible digital readings. Exhaustive testing is conceivable. With eight independently varying twelve-bit readings, there are already

$$
4096^8=2^{96}
$$

input combinations. That is roughly $7.9\times10^{28}$ distinct tuples. Testing every tuple is no longer a plausible approach to practical engineering.

<figure class="image"><img src="../assets/essays/neural-arithmetic/input-explosion.svg" alt="Logarithmic bar chart showing 2^12, 2^24, 2^48, and 2^96 input combinations." loading="lazy"><figcaption>Each additional twelve-bit sensor adds twelve bits to the input count exponent. This is the complexity cliff that makes exhaustive tabulation impractical.</figcaption></figure>

This is why I search for underlying mathematical structure. If a function has a property that allows a smaller exact description of its behavior, verification can use that description instead of enumerating its input domain. The important distinction is whether the reduced evidence mathematically implies the full claim.

The same issue appears when numerical components are connected. Suppose $A$ transforms the input and $B$ processes its result. If the first component implements $A$ exactly, the second implements $B$ exactly on every reachable output of $A$, and their interface satisfies the stated assumptions, then their composition implements $B\circ A$. We can state this in ordinary mathematical notation:

$$
\begin{aligned}
N_A(x)&=A(x) && \text{for every }x\in D,\\
N_B(y)&=B(y) && \text{for every }y\in A(D),\\
N_B(N_A(x))&=B(A(x)) && \text{for every }x\in D.
\end{aligned}
$$

The notation $A(D)$ means the set of values the first component can actually produce. It can be much smaller or more structured than the set of all values allowed by its individual output ranges. A certificate must account for that distinction. This elementary composition argument explains the goal of my ongoing research: make large certified numerical programs feasible without checking a gigantic table or replaying every internal operation.

<figure class="image"><img src="../assets/essays/neural-arithmetic/reachable-image.svg" alt="Twenty-five points in a two-dimensional range box, only five diagonal points reachable by x mapped to (x,x)." loading="lazy"><figcaption>A simple illustrative image: both output ranges are [0,4], but the actual reachable set is the five diagonal pairs. Independent range checking misses this dependency.</figcaption></figure>

## What this could contribute to AI safety

AI safety is a broad problem. The behavior of a large learned model depends on its training, environment, inputs and integration with other systems. A proof about one arithmetic component does not settle those questions.

There is a more concrete engineering problem we can solve piece by piece. We can reduce the number of things a system designer has to accept on trust.

Consider the camera example. A range check should not be a probabilistic guess. A component that implements the declared rule with exact arithmetic can have a formal guarantee across every legal digital input. A separate verified interface can prevent an invalid reading from authorizing a downstream action. Merely emitting a flag is insufficient; the surrounding system must actually use it correctly.

The learned inspector remains a learned inspector. It can still misclassify a valid photograph. An in-range reading can still be physically inaccurate. A specification can itself be wrong. Formal verification exposes the exact assumptions we are making, which is particularly valuable when those assumptions are later reviewed or changed.

The safety claim is local, precise and useful:

> Within its declared numerical domain and execution semantics, this neural component satisfies its contract for every input.

That is one piece of a larger approach to AI engineering. I would like to be able to reason about the verified parts of a system independently of the learned parts.

### A familiar logical constraint

A simple example separates checking a solution from finding one. In a 4×4 Sudoku, the input is a completed board of sixteen integer digits from 1 to 4. Every pair of cells in the same row, column or 2×2 box must differ. A small exact neural graph can perform those checks. In the [companion lab](https://thedarklightx.github.io/Certified-Neural-Arithmetic/#sudoku-demo), changing a single digit exposes the conflicts directly from the fixed weights. This is an illustrative, separately constructed checker, not a general Sudoku solver and not a claim that the current arithmetic compiler handles arbitrary logic.

## Why use neural weights instead of ordinary code?

In many applications, an ordinary function in Rust or C is the sensible choice. There is no inherent advantage to expressing a clip function as a neural network. If a conventional implementation is cheaper to run and verify, use it.

The opportunity is in applications that already deploy neural computation. A company may have a model running in an inference graph or on a device that is organized around tensor operations. A certified neural component could let it execute a deterministic numerical function in that same graph, provided the target runtime supports the required operators and precision. It may avoid a separate data transfer or processing stage, or simplify the integration of numerical rules with learned inference. Those are benefits to measure rather than assume.

Other candidates include sensor normalization, bounded numerical filters, and exact mathematical transformations within learned numerical pipelines. I would start with these small, well-defined functions before trying to solve much larger problems.

A proof-carrying neural module kit would also make it possible for an engineer to review the intended behavior separately from the implementation. If the permitted range changes, for example, the original contract changes, the weights are regenerated, and a new certificate is checked. There is no need to train the numerical rule again.

## From research to an engineering tool

My goal is a compiler for a useful class of numerical specifications whose output is executable, compact and independently checkable. To establish that it is practical, the comparisons must account for the actual cost of the compiler and the verifier, the size of the weight artifact, and its behavior in the intended runtime. Comparisons with existing software matter along with comparisons against other neural constructions.

### A milestone in the compiler

The latest experiment tests a restricted but useful family of bounded integer arithmetic programs. The inputs specify two numerical sequences with capped updates and an output rule. The compiler produces an exact neural implementation of the final result, using a compact description of repeated arithmetic instead of unrolling the sequence.

On 36 fresh specifications drawn from twelve previously defined families, the latest experiment met the registered time and size targets in all twelve families in two separate timing processes. Compared with the binary compiler, the first-run median paired CPU cost fell by 35.7 percent and the serialized weight-file size by 15.1 percent. Against the stronger comparison, choosing the fastest of binary and the previous stride compiler separately for each specification, eleven of twelve families met both targets in both processes.

The first-run median paired CPU and weight-byte ratios against that stronger control were 0.7882 and 0.9300. CPU cost included compilation, certificate production and checking, loading, and 256 checked evaluations. These are reductions in the cost of producing and using a certified neural artifact, not claims about general-purpose neural inference. The two runs reuse the same withheld specifications; the generator families were already known.

<figure class="image"><img src="../assets/essays/neural-arithmetic/benchmark-comparison.svg" alt="Fresh first-run paired medians: CPU 0.6433 and weight bytes 0.8489 versus binary; CPU 0.7882 and weight bytes 0.9300 versus the faster of binary and stride." loading="lazy"><figcaption>Fresh first-run medians. The registered binary comparison passed 12 of 12 families; the stronger per-specification comparison passed 11 of 12 families in both processes. The dashed line is parity with the comparator.</figcaption></figure>

The [score-sharing ring demonstration](https://thedarklightx.github.io/Certified-Neural-Arithmetic/#ring-demo) provides a different kind of evidence. Eight fixed neural rectifiers compute the exact final state of a restricted capped arithmetic recurrence after 1,000,000,000,003 rounds. It works because of an exact synchronization invariant, so neither the neural graph nor its reference formula needs to replay every round. This is computational compression of a specified function, not a speed claim against conventional software.

Conventional direct arithmetic remained faster in most cases. If all you need is a numerical answer, it is generally the better choice on this workload. The motivation for the neural construction is to obtain a standalone neural artifact with a declared contract and independent admission evidence.

A separate decoder checked the emitted matrices in exact integer arithmetic. The underlying mathematical proof components have also been replayed in Lean. That does not mean the entire implementation is formally verified. The full guarantee depends on the stated contract, checked representation, and numerical semantics.

**Research paper:** [Read the published preprint on Zenodo](https://doi.org/10.5281/zenodo.25866407). The manuscript has been submitted to *Science of Computer Programming*; it has not been peer reviewed or accepted.

The [live browser demonstration](https://thedarklightx.github.io/Certified-Neural-Arithmetic/#lab) lets readers enter their own legal inputs, run four fixed neural artifacts using exact integer evaluation, and inspect the corresponding mathematical contracts or weights. The sensor and completed-board Sudoku checker are separately constructed examples; the arithmetic and score-sharing ring use fixed research artifacts. This is live evaluation, not a recording or a live compiler. The demonstration states what was checked, which arithmetic was used, and what falls outside the guarantee.

My earlier work on [certified weight-space synthesis](https://doi.org/10.5281/zenodo.25768475) and [compact neural programs](https://doi.org/10.5281/zenodo.25861723) investigates this direction. There is a distinction between a numerical neural program and an arbitrary trained language model. I want to make the former a reliable engineering tool and study exactly which guarantees survive when it is used as part of a larger system.

The long-term goal is to treat mathematically specified neural components as programs: describe their behavior, compile them, and prove the behavior before relying on them.

---

## Mental toolkit

| Concept | Mental shortcut | Boundary |
|---|---|---|
| Pure function | Same input, same output | Fixed weights and deterministic, specified arithmetic. Purity is not correctness. |
| Contract equivalence | $N_\theta(x)=S(x)$ for every $x\in D$ | Only the declared domain and numerical semantics. |
| Reachable image | Verify the states that can actually arrive | The upstream image must be established; marginal ranges alone can be misleading. |
| Composition | $B(A(x))$ | The downstream assumptions must hold on the upstream output; integration matters. |
