# Castling capture provenance

These images are Castling 0.1.0's real window, built from public source commit `f5447f2` and captured on 14 December 2026. The plan and the swap come from the test named `pictures` in `tests/window.rs`; the guide comes from a temporary copy of it, not committed, that leaves the phone unplugged. The test drives the app off-screen and saves the rendered frame at 2240 × 1400. Nothing was drawn or retouched.

The phone is **simulated**: the test suite's stand-in, which speaks the ADB protocol over a local connection and is limited to a fixed speed. The folders are pretend, made of files that have a size but no contents. The PC storage figures are the maker's laptop. No speed shown here is a measurement of a physical phone, and no page may present one that way.

| File | State shown | Edits |
| --- | --- | --- |
| `ca-plan-*.webp` | Two folders chosen to trade places, with the space afterwards and the estimates | 800 px copy; the phone image is the left half of the same frame |
| `ca-swap-*.webp` | The swap running, with the speed now, the average, the estimate, the graph and the time left | The same |
| `ca-guide-*.webp` | No phone connected, and the Samsung steps chosen | 800 px copy; the phone image is the right half of the same frame, above the dark strip |
