<script lang="ts">
  import { personalInfo } from "@/data/site";
  import HoverPreviewLink from './HoverPreviewLink.svelte';
</script>

<section class="pt-44 pb-20 px-6">
  <div class="max-w-3xl mx-auto flex flex-col items-center text-center gap-10">
    <!-- Avatar -->
<!-- Avatar -->
<div
  class="w-48 h-48 shrink-0 rounded-full overflow-hidden bg-stone-200 border-2 border-stone-100 shadow-sm"
>
  <img
    src={personalInfo.avatar}
    alt={personalInfo.name}
    class="w-full h-full object-cover"
    style="transform: translate(1.5%, -3%) scale(1.87);"
  />
</div>

<!-- Social Links -->
<div class="social-glass">

  <!-- Google Scholar -->
  <a
    href="https://scholar.google.com/citations?user=YTyV5R4AAAAJ&hl=en"
    target="_blank"
    rel="me noopener noreferrer"
    aria-label="Google Scholar"
    title="Google Scholar"
    class="social-icon scholar"
  >
    <svg
      width="23"
      height="23"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 24a7 7 0 1 1 0-14 7 7 0 0 1 0 14zM12 0 0 9.5l4.838 3.94A8 8 0 0 1 12 9a8 8 0 0 1 7.162 4.44L24 9.5z"/>
    </svg>
  </a>

  <span class="social-divider" aria-hidden="true"></span>

  <!-- LinkedIn -->
  <a
    href="https://www.linkedin.com/in/yue-jin-106623250/"
    target="_blank"
    rel="me noopener noreferrer"
    aria-label="LinkedIn"
    title="LinkedIn"
    class="social-icon linkedin"
  >
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.063 2.063 0 1 1 0-4.126 2.063 2.063 0 0 1 0 4.126zM7.119 20.452H3.555V9H7.12v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
    </svg>
  </a>

  <span class="social-divider" aria-hidden="true"></span>

  <!-- GitHub -->
  <a
    href="https://github.com/williamkij"
    target="_blank"
    rel="me noopener noreferrer"
    aria-label="GitHub"
    title="GitHub"
    class="social-icon github"
  >
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.084-.729.084-.729 1.205.084 1.839 1.236 1.839 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.762-1.605-2.665-.305-5.466-1.334-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23A11.5 11.5 0 0 1 12 6.84c1.02.005 2.045.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12z"/>
    </svg>
  </a>

</div>

    <!-- Bio text -->

<!-- Bio text -->





<p class="font-sans text-base md:text-lg leading-[1.8] text-stone-600 text-left max-w-3xl mx-auto">
  I'm Memphis Yue Jin, a second-year M.A. student in Digital Studies at the

  <HoverPreviewLink
  label="University of Chicago"
  href="https://digitalstudies.uchicago.edu/"
  previewTitle="Digital Studies at UChicago"
  previewText="An interdisciplinary graduate program exploring digital media, computation, and technology in the humanities."
  previewImage="website"
/>
,
  conducting research in the

  <HoverPreviewLink
  label="Actuated Experience Lab (AxLab)"
  href="https://www.axlab.cs.uchicago.edu/"
  previewTitle="Actuated Experience Lab"
  previewText="Exploring new forms of physical interaction through actuation, tangible interfaces, and interactive systems."
  previewImage="/images/previews/axlab-preview.webp"
/>

  advised by



  <HoverPreviewLink
  label="Prof. Ken Nakagaki"
  href="https://www.ken-nakagaki.com/"
  previewTitle="Ken Nakagaki"
  previewText="Assistant Professor of Computer Science at the University of Chicago and Director of AxLab."
  previewType="image"
  previewImage="/images/previews/ken.png"
/>


,
  with additional guidance from my thesis counsellor,

  <HoverPreviewLink
  label="Prof. Jeffrey R. Tharsen"
  href="https://voices.uchicago.edu/corpus/people/jeffrey-tharsen/"
  previewTitle="Jeffrey R. Tharsen"
  previewText="University of Chicago scholar working across digital humanities, computational methods, and interdisciplinary research."
/>
.

  I received my B.IT. in User Experience Design from the
  <strong class="font-semibold text-stone-800">University of Queensland, Australia</strong>
  in 2024. My research focuses on
  <strong class="font-semibold text-stone-800">Human-Computer Interaction,
  Tangible Interaction, and Haptics</strong>,
  particularly exploring how
  <strong class="font-semibold text-stone-800">actuated and tangible interfaces</strong>
  can enable expressive physical interactions.

  More broadly, I'm interested in exploring how
  <strong class="font-semibold text-stone-800">intelligent physical interfaces</strong>
  and ubiquitous computing can enable more natural and intuitive interactions
  beyond traditional screens.
</p>





    <div class="mt-20">
      <svg width="18" height="30" viewBox="0 0 24 40" class="scroll-mouse">
        <rect
          x="1"
          y="1"
          width="22"
          height="38"
          rx="11"
          ry="11"
          fill="none"
          stroke-width="2"
          class="scroll-mouse-outline"
        />
        <circle cx="12" cy="12" r="2" class="scroll-mouse-dot" />
      </svg>
    </div>
  </div>
</section>

<style>
  .social-glass {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 7px;

    width: 170px;
    height: 48px;
    box-sizing: border-box;

    margin-top: -24px;
    margin-bottom: -16px;

    border-radius: 999px;

    background: linear-gradient(
      145deg,
      rgba(255, 255, 255, 0.88),
      rgba(245, 245, 247, 0.55)
    );

    backdrop-filter: blur(22px) saturate(180%);
    -webkit-backdrop-filter: blur(22px) saturate(180%);

    border: 1px solid rgba(255, 255, 255, 0.95);

    box-shadow:
      inset 0 1px 2px rgba(255, 255, 255, 1),
      inset 0 -1px 3px rgba(0, 0, 0, 0.035),
      0 4px 16px rgba(0, 0, 0, 0.055),
      0 1px 3px rgba(0, 0, 0, 0.025);
  }

  .social-icon {
    display: flex;
    align-items: center;
    justify-content: center;

    width: 44px;
    height: 44px;

    border-radius: 50%;
    color: #3a3a3c;
    text-decoration: none;

    transition:
      transform 0.4s cubic-bezier(0.22, 1, 0.36, 1),
      background 0.35s ease,
      color 0.3s ease,
      box-shadow 0.35s ease;
  }

  .social-divider {
    width: 1px;
    height: 18px;
    background: rgba(60, 60, 67, 0.15);
  }

  .social-icon:hover,
  .social-icon:focus-visible {
    background: rgba(255, 255, 255, 0.85);

    box-shadow:
      inset 0 1px 2px rgba(255, 255, 255, 1),
      0 3px 10px rgba(0, 0, 0, 0.08);

    transform: scale(1.06);
  }

  .scholar:hover,
  .scholar:focus-visible {
    color: #4285f4;
  }

  .linkedin:hover,
  .linkedin:focus-visible {
    color: #0a66c2;
  }

  .social-icon:active {
    transform: scale(0.92);
  }

  @media (prefers-reduced-motion: reduce) {
    .social-icon {
      transition: none;
    }

    .social-icon:hover,
    .social-icon:active,
    .social-icon:focus-visible {
      transform: none;
    }
  }

  .github:hover,
  .github:focus-visible {
    color: #000000;
  }
</style>