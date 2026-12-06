import { AlertTriangle, CheckCircle2, Cpu, Database, Layers, Sparkles } from 'lucide-react'
import { StatusBadge } from '../components/common/StatusBadge'

const APTOS_DISTRIBUTION = [
  { grade: 0, label: 'No DR', count: 1805, pct: '49.3%' },
  { grade: 1, label: 'Mild NPDR', count: 370, pct: '10.1%' },
  { grade: 2, label: 'Moderate NPDR', count: 999, pct: '27.3%' },
  { grade: 3, label: 'Severe NPDR', count: 193, pct: '5.3%' },
  { grade: 4, label: 'Proliferative DR (PDR)', count: 295, pct: '8.1%' },
]

export function ModelInfoPage() {
  return (
    <div className="space-y-6">
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#233149] bg-[#111B2D] p-5">
          <div className="flex items-center gap-2.5">
            <Cpu className="h-5 w-5 text-[#22D3EE]" />
            <h2 className="text-base font-semibold text-[#F8FAFC]">Model Architecture</h2>
          </div>
          <ul className="mt-4 space-y-2.5 text-xs leading-relaxed text-[#94A3B8]">
            <li>
              <strong className="text-[#F8FAFC]">Backbone:</strong>{' '}
              <code className="text-[#22D3EE]">efficientnet_b0</code> via <code>timm</code> wrapped
              in <code>FundusGrader</code> (<code>src/drdetect/grading/model.py</code>).
            </li>
            <li>
              <strong className="text-[#F8FAFC]">Output Head:</strong> 5-class classification logits
              for ICDR grades 0–4 (Cross-Entropy objective in the active local checkpoint{' '}
              <code>models/checkpoints/best.ckpt</code>).
            </li>
            <li>
              <strong className="text-[#F8FAFC]">Frozen BatchNorm:</strong> All BatchNorm layers are
              frozen in evaluation mode during fine-tuning and inference so batch-size-4 training
              does not corrupt running statistics.
            </li>
            <li>
              <strong className="text-[#F8FAFC]">Inference Runtime:</strong> CPU-only PyTorch
              execution via <code>load_grader()</code> and <code>run_pipeline()</code>.
            </li>
          </ul>
        </div>

        <div className="rounded-2xl border border-[#233149] bg-[#111B2D] p-5">
          <div className="flex items-center gap-2.5">
            <Layers className="h-5 w-5 text-[#3B82F6]" />
            <h2 className="text-base font-semibold text-[#F8FAFC]">Preprocessing Pipeline</h2>
          </div>
          <ol className="mt-4 list-decimal space-y-2 pl-4 text-xs leading-relaxed text-[#94A3B8]">
            <li>
              <strong className="text-[#F8FAFC]">Crop from Gray:</strong> Trims uninformative black
              camera borders (intensity threshold <code>tol=7</code>).
            </li>
            <li>
              <strong className="text-[#F8FAFC]">Circle Crop:</strong> Masks everything outside the
              inscribed circular retinal field of view.
            </li>
            <li>
              <strong className="text-[#F8FAFC]">Ben Graham Enhancement:</strong> Local colour
              subtraction (<code>4 * img - 4 * GaussianBlur(img, sigma=radius/30) + 128</code>) to
              normalise lighting and pigmentation across devices.
            </li>
            <li>
              <strong className="text-[#F8FAFC]">Resize to 512 × 512:</strong> Standardises input
              spatial resolution.
            </li>
            <li>
              <strong className="text-[#F8FAFC]">ImageNet Normalisation:</strong> Mean{' '}
              <code>(0.485, 0.456, 0.406)</code>, std <code>(0.229, 0.224, 0.225)</code>.
            </li>
          </ol>
        </div>
      </section>

      <section className="rounded-2xl border border-[#233149] bg-[#111B2D] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Database className="h-5 w-5 text-[#22D3EE]" />
            <h2 className="text-base font-semibold text-[#F8FAFC]">
              Training Dataset &amp; Class Imbalance (APTOS 2019)
            </h2>
          </div>
          <StatusBadge tone="cyan">3,662 Labelled Images</StatusBadge>
        </div>

        <p className="mt-2 text-xs leading-relaxed text-[#94A3B8]">
          The committed manifest (<code>data/manifests/aptos_512.csv</code>) records 3,662 labelled
          training images from APTOS 2019. Because APTOS does not distribute patient identifiers,
          cross-validation splits use 256-bit perceptual-hash grouping (
          <code>perceptual_hash_groups</code>) with <code>StratifiedGroupKFold</code> to prevent
          near-duplicate images from straddling train and validation folds.
        </p>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#233149] bg-[#0B1220] text-[#94A3B8]">
              <tr>
                <th className="px-4 py-2.5 font-medium">Grade</th>
                <th className="px-4 py-2.5 font-medium">Category</th>
                <th className="px-4 py-2.5 font-medium">Images</th>
                <th className="px-4 py-2.5 font-medium">Share</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#233149]/60">
              {APTOS_DISTRIBUTION.map((row) => (
                <tr key={row.grade}>
                  <td className="px-4 py-2.5 font-semibold text-[#F8FAFC]">{row.grade}</td>
                  <td className="px-4 py-2.5 text-[#F8FAFC]">{row.label}</td>
                  <td className="px-4 py-2.5 text-[#94A3B8]">{row.count}</td>
                  <td className="px-4 py-2.5 text-[#22D3EE]">{row.pct}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#233149] bg-[#111B2D] p-5">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-5 w-5 text-emerald-400" />
            <h2 className="text-base font-semibold text-[#F8FAFC]">
              Training Details &amp; Verified Metrics
            </h2>
          </div>

          <dl className="mt-4 space-y-2.5 text-xs">
            <div className="flex justify-between rounded-xl border border-[#233149] bg-[#0B1220] px-3.5 py-2.5">
              <dt className="text-[#94A3B8]">Active Checkpoint</dt>
              <dd className="font-medium text-[#F8FAFC]">models/checkpoints/best.ckpt</dd>
            </div>
            <div className="flex justify-between rounded-xl border border-[#233149] bg-[#0B1220] px-3.5 py-2.5">
              <dt className="text-[#94A3B8]">Optimizer &amp; LR</dt>
              <dd className="font-medium text-[#F8FAFC]">AdamW (lr=1e-4, wd=1e-4)</dd>
            </div>
            <div className="flex justify-between rounded-xl border border-[#233149] bg-[#0B1220] px-3.5 py-2.5">
              <dt className="text-[#94A3B8]">Schedule &amp; Saved Step</dt>
              <dd className="font-medium text-[#F8FAFC]">3-ep warmup + cosine (epoch 11, step 8,784)</dd>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5">
              <dt className="text-emerald-200">Validation QWK (Verified from Checkpoint)</dt>
              <dd className="font-bold text-emerald-300">0.9020</dd>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5">
              <dt className="text-amber-200">
                Historical Accuracy (Previously reported; not locally reverified)
              </dt>
              <dd className="font-semibold text-amber-300">83.77%</dd>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5">
              <dt className="text-amber-200">
                Historical ECE (Previously reported; not locally reverified)
              </dt>
              <dd className="font-semibold text-amber-300">0.0609</dd>
            </div>
          </dl>

          <p className="mt-3 text-[11px] leading-relaxed text-[#94A3B8]">
            Provenance note: <code>val/qwk = 0.9020</code> is verified directly in{' '}
            <code>best.ckpt</code> callback metadata. Local evaluation logs (<code>runs/</code>)
            and raw/processed APTOS images are not present on disk, so Accuracy and ECE could not
            be independently recomputed locally. No external clinical validation or regulatory
            approval is claimed.
          </p>
        </div>

        <div className="rounded-2xl border border-[#233149] bg-[#111B2D] p-5">
          <div className="flex items-center gap-2.5">
            <Sparkles className="h-5 w-5 text-[#8B5CF6]" />
            <h2 className="text-base font-semibold text-[#F8FAFC]">
              Explainability &amp; Documented Limitations
            </h2>
          </div>

          <div className="mt-4 space-y-3 text-xs leading-relaxed text-[#94A3B8]">
            <p>
              Grad-CAM is computed on <code>backbone.bn2</code> (the final fused BatchNorm+SiLU
              activation before global average pooling) and blended onto the 512 × 512 preprocessed
              image.
            </p>
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-amber-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <ul className="list-disc space-y-1.5 pl-4">
                <li>
                  Grad-CAM visualises regions influencing the model score and does not prove clinical
                  causality or replace lesion-level diagnosis.
                </li>
                <li>
                  At 512 × 512 resolution, tiny microaneurysms (defining Grade 1) span ~1–3 pixels
                  and are not reliably localised by Grad-CAM.
                </li>
                <li>
                  The active checkpoint has no fitted <code>temperature.json</code> sidecar, so
                  confidence scores represent uncalibrated softmax values.
                </li>
                <li>
                  Per <code>MODEL_CARD.md</code>, operating thresholds fit on APTOS do not transfer
                  directly across external hospital cameras/populations without local calibration.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
