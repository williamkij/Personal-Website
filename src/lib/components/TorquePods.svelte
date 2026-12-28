<script>
    import { onMount } from 'svelte';
  
    export let detailsHref;
    let root;
  
    const base = '/images/publications/torquepods';
  
    const items = [
      {
        id: 5,
        name: 'Hardware',
        position: '50% 78%'
      },
      {
        id: 6,
        name: 'V1 Patterns',
        position: '50% 50%'
      },
      {
        id: 3,
        name: 'Gamepad',
        position: '40% 50%'
      },
      {
        id: 1,
        name: 'Wheel',
        position: '41% 50%'
      },
      {
        id: 2,
        name: 'Sword',
        position: '50% 50%'
      },
      {
        id: 4,
        name: 'Whack-a-mole',
        position: '44% 50%'
      }
    ];
  
    const sources = items.map(
      item => `${base}/torquepods${item.id}.mp4`
    );

    onMount(() => {
    if (!root) return;

    const get = (selector) => root.querySelector(selector);

    const player = get('.tp-player');
    const mosaic = get('.tp-mosaic');
    const screen = get('.tp-screen');
    const film = get('.tp-film video');
    const toggle = get('.tp-play');
    const zoom = get('.tp-zoom');
    const close = get('.tp-close');
    const all = get('.tp-all');
    const title = get('.tp-wordmark');
    const message = get('.tp-status');

    const coverAudio = get('.tp-cover-audio');
    const barAudio = get('.tp-bar-audio');

    const tiles = [
      ...root.querySelectorAll('.tp-tile')
    ];

    const previews = [
      ...root.querySelectorAll('.tp-glimpse video')
    ];

    const chapters = [
      ...root.querySelectorAll('.tp-chapters button')
    ];

    const motion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    );

    const abort = new AbortController();

    const on = (element, event, callback) => {
      element.addEventListener(event, callback, {
        signal: abort.signal
      });
    };

    let current = -1;
    let mode = '';
    let sound = false;
    let restore;
    let errorTimer;
    let generation = 0;

    let pointed = -1;
    let visible = -1;
    let revision = 0;

    // 六个视频各自的展开起点
    const boxes = [
      'inset(0% 50% 50% 0%)',
      'inset(50% 50% 0% 0%)',
      'inset(0% 25% 50% 50%)',
      'inset(0% 0% 50% 75%)',
      'inset(50% 25% 0% 50%)',
      'inset(50% 0% 0% 75%)'
    ];

    previews.forEach((video, index) => {
      video.style.setProperty('--box', boxes[index]);
    });

    // 播放提示
    function showMessage(text) {
      clearTimeout(errorTimer);

      message.textContent = text;
      message.hidden = false;

      errorTimer = setTimeout(() => {
        message.hidden = true;
      }, 2800);
    }

    // 声音开关
    function audioState(value) {
      sound = value;

      for (const button of [coverAudio, barAudio]) {
        button.setAttribute(
          'aria-pressed',
          String(sound)
        );

        button.setAttribute(
          'title',
          sound ? 'Mute' : 'Turn sound on'
        );

        button.querySelector('.tp-mark').setAttribute(
          'd',
          sound
            ? 'M15 8Q19 12 15 16M18 5Q25 12 18 19'
            : 'M16 9L22 15M16 15L22 9'
        );
      }

      film.muted = !sound;

      previews.forEach((video, index) => {
        video.muted = !sound || index !== pointed;
      });
    }

    audioState(false);

    on(coverAudio, 'click', () => {
      audioState(!sound);
    });

    on(barAudio, 'click', () => {
      audioState(!sound);
    });

    // 自动播放及浏览器兼容
    async function playWithSound(video, valid) {
      video.muted = !sound;

      try {
        await video.play();
      } catch (error) {
        if (
          !valid() ||
          error.name !== 'NotAllowedError' ||
          video.muted
        ) {
          throw error;
        }

        audioState(false);

        await video.play();

        if (valid()) {
          showMessage('Tap the speaker to enable sound.');
        }
      }
    }

    // 视频预加载
    function prepare(index) {
      const video = previews[index];

      if (!video.hasAttribute('src')) {
        video.muted = true;
        video.defaultMuted = true;
        video.playsInline = true;
        video.loop = true;
        video.preload = 'metadata';
        video.src = sources[index];
      }

      return video;
    }

    // 视频平滑收回
    function fade(index) {
      if (index < 0) return;

      const video = previews[index];

      video.style.zIndex = '0';
      video.style.opacity = '0';
      video.style.clipPath = boxes[index];

      video.pause();
    }

    // 恢复六宫格封面
    function clearHover() {
      revision++;

      if (pointed >= 0 && visible !== pointed) {
        previews[pointed].pause();
      }

      fade(visible);

      pointed = -1;
      visible = -1;

      title.style.opacity = '';
      all.style.opacity = '';
    }

    // 鼠标悬浮自动展开
    function preview(index) {
      if (
        current >= 0 ||
        pointed === index ||
        motion.matches ||
        document.hidden
      ) return;

      const id = ++revision;

      if (pointed >= 0 && pointed !== visible) {
        previews[pointed].pause();
      }

      if (visible >= 0 && index !== visible) {
        previews[visible].pause();
      }

      pointed = index;

      const video = prepare(index);

      const reveal = () => {
        if (
          id !== revision ||
          index !== pointed ||
          current >= 0 ||
          video.paused
        ) return;

        if (visible !== index) {
          fade(visible);
        }

        visible = index;

        video.style.zIndex = '1';
        video.style.opacity = '1';
        video.style.clipPath = 'inset(0% 0% 0% 0%)';

        title.style.opacity = '0';
        all.style.opacity = '0';
      };

      playWithSound(video, () => id === revision)
        .then(() => {
          if (id !== revision) return;

          requestAnimationFrame(reveal);
        })
        .catch(() => {
          if (id === revision) clearHover();
        });
    }

    // 更新播放和暂停图标
    function sync() {
      toggle.setAttribute(
        'aria-label',
        film.paused ? 'Play' : 'Pause'
      );

      toggle.querySelector('path').setAttribute(
        'd',
        film.paused
          ? 'M5 2L22 12L5 22Z'
          : 'M5 3H10V21H5ZM14 3H19V21H14Z'
      );
    }

    // 恢复播放
    function resume() {
      const id = generation;

      playWithSound(film, () => id === generation)
        .catch((error) => {
          if (
            id !== generation ||
            error.name === 'AbortError'
          ) return;

          if (error.name === 'NotAllowedError') {
            mode = 'single';
            sync();
            showMessage('Press play to start.');
          } else {
            reset();
            showMessage('Video unavailable. Please try again.');
          }
        });
    }

    // 点击图片进入独立播放器
    function show(index, how, from) {
      clearHover();
      generation++;

      message.hidden = true;

      const moveFocus =
        from && document.activeElement === from;

      if (from) restore = from;

      mode = how;
      current = index;

      chapters.forEach((button, j) => {
        button.setAttribute(
          'aria-pressed',
          String(index === j)
        );
      });

      screen.hidden = false;
      mosaic.hidden = true;
      player.dataset.open = 'true';

      film.setAttribute(
        'aria-label',
        items[index].name + ' demonstration'
      );

      film.loop = how !== 'all';
      film.muted = !sound;
      film.playsInline = true;
      film.src = sources[index];

      sync();
      resume();

      if (moveFocus) {
        toggle.focus({ preventScroll: true });
      }
    }

    // 退出全屏
    function normalSize() {
      if (document.fullscreenElement === player) {
        document.exitFullscreen().catch(() => {});
      }
    }

    // 关闭播放器
    function reset() {
      clearHover();
      generation++;

      const focused = screen.contains(
        document.activeElement
      );

      normalSize();

      current = -1;
      mode = '';

      film.pause();
      film.removeAttribute('src');
      film.load();

      screen.hidden = true;
      mosaic.hidden = false;
      player.dataset.open = 'false';

      if (focused && restore) {
        restore.focus({ preventScroll: true });
      }
    }

    // 六张图片的悬浮和点击事件
    tiles.forEach((tile, index) => {
      on(tile, 'pointerenter', (event) => {
        if (event.pointerType === 'mouse') {
          preview(index);
        }
      });

      on(tile, 'click', () => {
        show(index, 'single', tile);
      });
    });

    on(all, 'pointerenter', clearHover);

    on(mosaic, 'focusin', (event) => {
      if (event.target !== coverAudio) {
        clearHover();
      }
    });

    on(player, 'pointerleave', clearHover);
    on(player, 'pointercancel', clearHover);
    on(motion, 'change', clearHover);

    // Play all 连续播放
    on(all, 'click', () => {
      show(0, 'all', all);
    });

    on(close, 'click', reset);

    on(toggle, 'click', () => {
      if (film.paused) {
        resume();
      } else {
        film.pause();
      }
    });

    on(film, 'playing', sync);
    on(film, 'pause', sync);

    on(film, 'ended', () => {
      if (mode !== 'all') return;

      if (current === sources.length - 1) {
        reset();
      } else {
        show(current + 1, 'all');
      }
    });

    // 切换不同的演示场景
    chapters.forEach((button, index) => {
      on(button, 'click', () => {
        show(index, 'single');
      });
    });

    // ESC 退出
    on(document, 'keydown', (event) => {
      if (event.key === 'Escape') {
        clearHover();

        if (
          current !== -1 &&
          !document.fullscreenElement
        ) {
          reset();
        }
      }
    });

    // 离开浏览器标签页时暂停
    on(document, 'visibilitychange', () => {
      if (document.hidden) {
        clearHover();
        film.pause();
      }
    });

    // 全屏播放
    if (
      !player.requestFullscreen &&
      !film.webkitEnterFullscreen
    ) {
      zoom.hidden = true;
    }

    on(zoom, 'click', async () => {
      try {
        if (document.fullscreenElement === player) {
          normalSize();
        } else if (player.requestFullscreen) {
          await player.requestFullscreen();
        } else {
          film.webkitEnterFullscreen();
        }
      } catch {
        showMessage('Full screen unavailable.');
      }
    });

    on(document, 'fullscreenchange', () => {
      zoom.setAttribute(
        'aria-label',
        document.fullscreenElement === player
          ? 'Exit full screen'
          : 'Full screen'
      );
    });

    // 滚动到 Publications 时准备视频
    let observer;

    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
          if (
            window.matchMedia('(hover: hover)').matches &&
            !motion.matches &&
            !navigator.connection?.saveData
          ) {
            previews.forEach((_, index) => {
              prepare(index);
            });
          }
        } else if (!document.fullscreenElement) {
          clearHover();

          if (current >= 0) {
            film.pause();
          }
        }
      });

      observer.observe(player);
    }

    // 组件销毁时清理事件
    return () => {
      abort.abort();
      observer?.disconnect();
      clearTimeout(errorTimer);
      clearHover();
      film.pause();
    };
  });
  </script>

<article
bind:this={root}
class="tp-feature"
aria-label="TorquePods publication"
>
<div class="tp-player">

  <!-- 六宫格封面 -->
  <div class="tp-mosaic">

    {#each items as item (item.id)}
      <button
        type="button"
        class="tp-tile"
        aria-label={'Play ' + item.name}
      >
        <img
          src={`${base}/torquepods${item.id}.webp`}
          alt=""
          loading="lazy"
          decoding="async"
          style:object-position={item.position}
        />
      </button>
    {/each}

    <!-- 悬浮视频层 -->
    <div class="tp-glimpse" aria-hidden="true">
      {#each items as item (item.id)}
        <video
          muted
          loop
          playsinline
          preload="none"
        ></video>
      {/each}
    </div>

    <!-- 左下角项目名称 -->
    <div class="tp-wordmark" aria-hidden="true">
        TorquePods
        <span style="
          color: #ffffff;
          transform: translateX(1.1cqw);
        ">
          Modular flywheel haptics
        </span>
      </div>

    <!-- 封面声音按钮 -->
    <button
      type="button"
      class="tp-cover-audio"
      aria-label="Sound"
      aria-pressed="false"
      title="Turn sound on"
    >
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          d="M2 8H7L13 3V21L7 16H2Z"
          fill="currentColor"
        />

        <path
          class="tp-mark"
          d="M16 9L22 15M16 15L22 9"
          fill="none"
          stroke="currentColor"
          stroke-linecap="round"
          stroke-width="2"
        />
      </svg>
    </button>

    <!-- Play all 按钮 -->
    <button
      type="button"
      class="tp-all"
    >
      <svg
        width="14"
        height="14"
        viewBox="0 0 16 16"
        aria-hidden="true"
      >
        <path
          fill="currentColor"
          d="M3 1L15 8L3 15Z"
        />
      </svg>

      Play all
    </button>

  </div>

  <!-- 完整视频播放器 -->
  <div class="tp-screen" hidden>

    <div class="tp-film">
      <video
        muted
        playsinline
        preload="none"
        aria-label="TorquePods demonstration"
      ></video>
    </div>

    <!-- 播放器控制栏 -->
    <div class="tp-bar">

      <!-- 暂停和播放 -->
      <button
        type="button"
        class="tp-play"
        aria-label="Pause"
      >
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            d="M5 3H10V21H5ZM14 3H19V21H14Z"
            fill="currentColor"
          />
        </svg>
      </button>

      <!-- 播放器声音控制 -->
      <button
        type="button"
        class="tp-bar-audio"
        aria-label="Sound"
        aria-pressed="false"
        title="Turn sound on"
      >
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            d="M2 8H7L13 3V21L7 16H2Z"
            fill="currentColor"
          />

          <path
            class="tp-mark"
            d="M16 9L22 15M16 15L22 9"
            fill="none"
            stroke="currentColor"
            stroke-linecap="round"
            stroke-width="2"
          />
        </svg>
      </button>

      <!-- 六个视频章节 -->
      <div
        class="tp-chapters"
        role="group"
        aria-label="Choose a demonstration"
      >
        {#each items as item (item.id)}
          <button
            type="button"
            aria-pressed="false"
          >
            {item.name}
          </button>
        {/each}
      </div>

      <!-- 全屏按钮 -->
      <button
        type="button"
        class="tp-zoom"
        aria-label="Full screen"
      >
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            d="M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </button>

      <!-- 关闭播放器 -->
      <button
        type="button"
        class="tp-close"
        aria-label="Back to cover"
      >
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            d="M5 5L19 19M5 19L19 5"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
          />
        </svg>
      </button>

    </div>
  </div>

  <!-- 播放状态提示 -->
  <p
    role="status"
    class="tp-status"
    hidden
  ></p>

</div>

<!-- 论文信息 -->
<div class="tp-info">

    <p class="tp-venue">
        <strong class="tp-conference">ACM CHI 2027</strong>
        <span>·</span>
        Full Paper accepted
      </p>
  <h3>
    <a class="tp-details-title" href={detailsHref} data-sveltekit-reload>
      TorquePods: Expanding the Expressive Range of
      Momentum-Based Flywheel Haptics via High-Fidelity
      Temporal Control and Multi-Module Coordination
    </a>
  </h3>

  <!-- 论文作者 -->
  <p class="tp-authors">
    <strong>Memphis Yue Jin<sup>*</sup></strong>,
    <span>Atiwit Miles Chanbai<sup>*</sup></span>,
    <span>Yifan Zou</span>,
    <span>Matthew Jeung</span>,
    <span>Zhenglang Weng</span>,
    <span>Willa Yunqi Yang</span>,
    <a
      href="https://www.ken-nakagaki.com/"
      target="_blank"
      rel="noopener noreferrer"
    >Ken Nakagaki</a>
  </p>

  <p class="tp-note">
    * Equal contribution
  </p>

  <slot />

</div>
</article>
<style>

.tp-details-title {
  color: inherit;
  text-decoration: underline;
  text-decoration-thickness: 0.05em;
  text-underline-offset: 0.13em;
  text-decoration-color: rgb(27 27 29 / 52%);
}

.tp-details-title:is(:hover, :focus-visible) {
  text-decoration-color: currentColor;
}

.tp-details-title:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 4px;
}


    /* TorquePods 整体布局 */
  
    .tp-feature {
      display: block;
      position: relative;
  
      --tp-w: min(95vw, 1680px);
  
      width: var(--tp-w);
      max-width: none;
      margin-inline: calc((100% - var(--tp-w)) / 2);
  
      min-width: 0;
      color: #1b1b1d;
    }
  
    .tp-feature * {
      box-sizing: border-box;
    }
  
    .tp-feature p,
    .tp-feature h3 {
      margin: 0;
    }
  
    /* Apple 风格大画面 */
  
    .tp-player {
      position: relative;
      width: 100%;
      aspect-ratio: 16 / 9;
  
      border-radius: clamp(14px, 1.5vw, 28px);
  
      overflow: hidden;
      background: #000;
      color: white;
  
      isolation: isolate;
      container-type: inline-size;
  
      font-family:
        -apple-system,
        BlinkMacSystemFont,
        "Helvetica Neue",
        Arial,
        sans-serif;
    }
  
    .tp-player :global([hidden]) {
      display: none !important;
    }
  
    .tp-player button {
      appearance: none;
      background: none;
      color: inherit;
      font: inherit;
  
      border: 0;
      padding: 0;
  
      cursor: pointer;
      touch-action: manipulation;
    }
  
    .tp-player button:focus-visible {
      outline: 3px solid #ffd738;
      outline-offset: -4px;
      z-index: 5;
    }
  
    /* 六宫格图片布局 */
  
    .tp-mosaic,
    .tp-screen {
      position: absolute;
      inset: 0;
    }
  
    .tp-mosaic {
      display: grid;
  
      grid-template-columns: 2fr 1fr 1fr;
      grid-template-rows: 1fr 1fr;
  
      gap: 0;
  
      --tp-control: clamp(34px, 3.8cqw, 54px);
    }
  
    .tp-mosaic .tp-tile {
      position: relative;
  
      min-width: 0;
      min-height: 0;
  
      overflow: hidden;
      background: #070707;
    }
  
    .tp-tile img {
      display: block;
      position: absolute;
      inset: 0;
  
      width: 100%;
      height: 100%;
  
      object-fit: cover;
  
      transition:
        transform 0.48s cubic-bezier(0.22, 1, 0.36, 1),
        filter 0.32s ease;
    }
  
    /* 左上角 V1 和 V2 硬件合照 */
  
    .tp-mosaic .tp-tile:nth-child(1) {
      grid-row: 1;
      grid-column: 1;
      background: #000;
    }
  
    .tp-mosaic .tp-tile:nth-child(1) img {
      width: 100%;
      height: 100%;
  
      object-fit: cover;
      image-rendering: auto;
    }
  
    /* 左下角 V1 三种触觉模式 */
  
    .tp-mosaic .tp-tile:nth-child(2) {
      grid-row: 2;
      grid-column: 1;
  
      background: #000;
    }
  
    .tp-mosaic .tp-tile:nth-child(2) img {
      width: min(58%, 360px);
      height: auto;
  
      inset: 3.4% 0 auto auto;
  
      -webkit-mask-image: linear-gradient(
        90deg,
        transparent,
        #000 54%
      );
  
      mask-image: linear-gradient(
        90deg,
        transparent,
        #000 54%
      );
    }
  
    /* 封面底部渐变 */
  
    .tp-mosaic::after {
      content: "";
  
      position: absolute;
      inset: 0;
  
      pointer-events: none;
  
      background: linear-gradient(
        0deg,
        rgba(0, 0, 0, 0.78) 0%,
        rgba(0, 0, 0, 0.35) 19%,
        transparent 43%
      );
    }
  
    /* TorquePods 标题 */
  
    .tp-wordmark {
      position: absolute;
  
      bottom: 6.5%;
      left: 4%;
  
      z-index: 1;
  
      color: #fff;
  
      font-size: 5.3cqw;
      font-weight: 600;
      line-height: 1.08;
  
      letter-spacing: -0.052em;
  
      pointer-events: none;
  
      text-shadow: 0 1px 12px #0004;
  
      transition: opacity 0.2s ease;
    }
  
    .tp-wordmark span {
        transform: translateX(3px);
      display: block;
  
      margin-top: 0.7cqw;
  
      font-size: clamp(12px, 1.72cqw, 31px);
      font-weight: 500;
  
      line-height: 1.3;
      letter-spacing: -0.02em;
    }
  
    /* 悬浮视频展开层 */
  
    .tp-glimpse {
      position: absolute;
      inset: 0;
  
      z-index: 1;
  
      overflow: hidden;
      pointer-events: none;
    }
  
    .tp-glimpse video {
      position: absolute;
      inset: 0;
  
      display: block;
  
      width: 100%;
      height: 100%;
  
      object-fit: contain;
      background: #000;
  
      pointer-events: none;
  
      opacity: 0;
  
      clip-path: var(
        --box,
        inset(0% 0% 0% 0%)
      );
  
      transition:
        clip-path 0.43s
          cubic-bezier(0.22, 1, 0.36, 1),
        opacity 0.23s ease;
    }
  
    /* Liquid Glass 播放按钮 */
  
    .tp-mosaic .tp-all {
      position: absolute;
  
      bottom: 6.6%;
      right: calc(4% + var(--tp-control) + 10px);
  
      z-index: 2;
  
      display: flex;
      align-items: center;
      justify-content: center;
  
      gap: 9px;
  
      height: var(--tp-control);
  
      padding: 0 1.4em;
  
      border-radius: 100px;
  
      color: #171718;
  
      background: rgba(255, 255, 255, 0.94);
  
      backdrop-filter: blur(18px);
      -webkit-backdrop-filter: blur(18px);
  
      box-shadow:
        inset 0 1px 2px rgba(255, 255, 255, 1),
        0 4px 16px rgba(0, 0, 0, 0.12);
  
      font-weight: 500;
      font-size: clamp(13px, 1.2cqw, 19px);
  
      white-space: nowrap;
  
      transition:
        opacity 0.19s ease,
        transform 0.18s ease,
        background 0.2s ease;
    }
  
    .tp-all svg {
      width: 0.82em;
      height: 0.82em;
    }
  
    /* 封面声音按钮 */
  
    .tp-mosaic .tp-cover-audio {
      position: absolute;
  
      right: 4%;
      bottom: 6.6%;
  
      z-index: 3;
  
      display: grid;
      place-items: center;
  
      width: var(--tp-control);
      height: var(--tp-control);
  
      color: #fff;
  
      border-radius: 50%;
  
      background: rgba(48, 48, 48, 0.72);
  
      border: 1px solid rgba(255, 255, 255, 0.46);
  
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
  
      box-shadow:
        inset 0 1px 1px rgba(255, 255, 255, 0.18),
        0 3px 12px rgba(0, 0, 0, 0.12);
  
      transition:
        background 0.2s ease,
        transform 0.2s ease;
    }
  
    .tp-cover-audio svg {
      width: 51%;
      height: 51%;
    }
  
    /* 完整视频播放器 */
  
    .tp-screen {
      display: flex;
      flex-direction: column;
  
      background: #000;
    }
  
    .tp-film {
      position: relative;
  
      flex: 1;
      min-height: 0;
    }
  
    .tp-film video {
      position: absolute;
      inset: 0;
  
      display: block;
  
      width: 100%;
      height: 100%;
  
      opacity: 1;
  
      object-fit: contain;
  
      background: #000;
    }
  
    /* 播放器底部控制栏 */
  
    .tp-bar {
      display: flex;
      align-items: center;
  
      gap: 6px;
  
      min-height: 58px;
      padding: 4px 12px;
  
      background: #101011;
    }
  
    .tp-bar button {
      display: grid;
      place-items: center;
  
      min-width: 42px;
      min-height: 42px;
  
      border-radius: 50%;
  
      color: #fff;
  
      transition:
        background 0.2s ease,
        color 0.2s ease,
        transform 0.2s ease;
    }
  
    .tp-bar svg {
      width: 20px;
      height: 20px;
    }
  
    .tp-bar .tp-bar-audio:global([aria-pressed="true"]) {
      color: #ffda37;
    }
  
    /* 视频章节切换 */
  
    .tp-chapters {
      flex: 1;
  
      display: flex;
      justify-content: center;
  
      gap: 4px;
  
      min-width: 0;
    }
  
    .tp-chapters button {
      font-size: clamp(13px, 1.2vw, 18px);
      font-weight: 500;
  
      white-space: nowrap;
  
      color: #ccc;
  
      border-radius: 50px;
  
      padding: 0 1.18em;
  
      min-height: 38px;
    }
  
    .tp-chapters button:global([aria-pressed="true"]) {
      background: #ffda37;
      color: #191919;
    }
  
    /* 播放提示信息 */
  
    .tp-status {
      position: absolute;
  
      top: 10px;
      left: 50%;
  
      transform: translateX(-50%);
  
      font-size: 14px;
  
      padding: 8px 18px;
  
      background: rgba(34, 34, 34, 0.93);
  
      border-radius: 18px;
  
      z-index: 5;
  
      pointer-events: none;
    }
  
    /* 全屏模式 */
  
    .tp-player:fullscreen {
      width: 100%;
      height: 100%;
  
      border-radius: 0;
  
      background: #000;
    }
  
    /* 论文信息区域 */
  
    .tp-info {
      width: min(1160px, 94%);
  
      margin:
        clamp(24px, 2.7vw, 46px)
        auto
        0;
  
      text-align: left;
    }
  
    /* 会议和发表状态 */
  
    .tp-venue,
    .tp-note {
      color: #656568;
  
      font-size: clamp(14px, 1.15vw, 17px);
      line-height: 1.5;
    }
  
    .tp-venue span {
      margin: 0 0.25em;
    }
  
    /* 论文正式标题 */
  
    .tp-info h3 {
      font-size: clamp(24px, 2.5vw, 36px);
      font-weight: 650;
  
      letter-spacing: -0.035em;
      line-height: 1.19;
  
      text-wrap: balance;
  
      margin: 11px 0 18px;
  
      overflow-wrap: anywhere;
  
      color: #1b1b1d;
    }
  
    /* 作者列表 */
  
    .tp-authors {
      font-size: clamp(16px, 1.36vw, 20px);
  
      line-height: 1.65;
      letter-spacing: -0.012em;
  
      color: #505054;
    }
  
    .tp-authors span,
    .tp-authors strong,
    .tp-authors a {
      white-space: nowrap;
    }
  
    /* Memphis Yue Jin */
  
    .tp-authors strong {
      font-weight: 700;
  
      color: #171719;
  
      text-decoration: underline;
      text-underline-offset: 3px;
    }
  
    /* 作者个人网站链接 */
  
    .tp-authors a {
      color: inherit;
  
      text-decoration: underline;
      text-decoration-color: #aaa;
      text-underline-offset: 3px;
  
      transition:
        color 0.2s ease,
        text-decoration-color 0.2s ease;
    }
  
    .tp-authors a:hover {
      color: #000;
      text-decoration-color: currentColor;
    }
  
    /* 共同一作星号 */
  
    .tp-authors sup {
      font-size: 0.76em;
      line-height: 0;
      vertical-align: super;
    }
  
    .tp-info .tp-note {
      font-size: 14px;
      margin-top: 6px;
    }
  
    /* 桌面端悬浮效果 */
  
    @media (hover: hover) {
  
      .tp-tile:hover img {
        transform: scale(1.035);
        filter: brightness(1.09);
      }
  
      .tp-mosaic .tp-all:hover {
        transform: scale(1.05);
        background: #fff;
      }
  
      .tp-mosaic .tp-cover-audio:hover {
        transform: scale(1.07);
        background: rgba(82, 82, 82, 0.93);
      }
  
      .tp-bar button:hover:not([aria-pressed="true"]) {
        background: #333;
      }
    }
  
    /* 平板和较小电脑屏幕 */
  
    @media (max-width: 1010px) {
  
      .tp-bar {
        gap: 0;
        padding: 3px 5px;
      }
  
      .tp-chapters {
        gap: 1px;
      }
  
      .tp-chapters button {
        padding: 0 0.6em;
        font-size: 12px;
      }
    }
  
    @media (max-width: 840px) {
  
      .tp-feature {
        --tp-w: 94vw;
      }
  
      .tp-info {
        width: 97%;
      }
  
      .tp-bar {
        min-height: 46px;
      }
    }
  
    /* 手机端自适应 */
  
    @media (max-width: 690px) {
  
      .tp-player:global([data-open="true"]) {
        aspect-ratio: auto;
        height: calc(52.875vw + 88px);
      }
  
      .tp-player:global([data-open="true"]):fullscreen {
        height: 100%;
      }
  
      .tp-bar {
        display: grid;
  
        grid-template-columns: repeat(4, 1fr);
  
        justify-items: center;
        align-items: center;
  
        padding: 2px;
        min-height: 88px;
      }
  
      .tp-chapters {
        grid-row: 1;
        grid-column: 1 / 5;
  
        width: 100%;
  
        gap: 0;
  
        justify-content: space-evenly;
      }
  
      .tp-chapters button {
        font-size: clamp(10px, 2.65vw, 14px);
  
        padding: 0 0.3em;
  
        min-width: 0;
      }
  
      .tp-bar button {
        min-height: 40px;
      }
  
      .tp-mosaic .tp-all {
        font-size: 12px;
  
        gap: 5px;
        padding: 0 11px;
  
        right: calc(4% + var(--tp-control) + 6px);
      }
  
      .tp-wordmark {
        font-size: 5.7cqw;
      }
  
      .tp-wordmark span {
        font-size: 2.8cqw;
      }
  
      .tp-info h3 {
        font-size: clamp(21px, 5.6vw, 26px);
  
        text-wrap: pretty;
  
        margin-bottom: 14px;
      }
    }
  
    /* 小尺寸手机 */
  
    @media (max-width: 430px) {
  
      .tp-chapters {
        display: grid;
  
        grid-template-columns: repeat(3, 1fr);
  
        row-gap: 1px;
      }
  
      .tp-chapters button {
        font-size: 12px;
        min-height: 32px;
      }
  
      .tp-player:global([data-open="true"]) {
        height: calc(52.875vw + 110px);
      }
  
      .tp-player:global([data-open="true"]):fullscreen {
        height: 100%;
      }
    }
  
    /* 系统减少动态效果设置 */
  
    @media (prefers-reduced-motion: reduce) {
  
      .tp-tile img,
      .tp-glimpse video,
      .tp-wordmark,
      .tp-mosaic .tp-all,
      .tp-mosaic .tp-cover-audio {
        transition: none;
      }
    }
      /* Publications 桌面端视觉统一 */

  @media (min-width: 841px) {

.tp-feature {
  width: 100%;
  max-width: 1200px;
  margin-inline: auto;
}

.tp-player {
  border-radius: 18px;
}

.tp-info {
  width: 100%;
  max-width: 1200px;
  margin: 28px auto 0;
}

.tp-info h3 {
  font-size: clamp(25px, 2.2vw, 30px);
  font-weight: 600;
  line-height: 1.25;
  letter-spacing: -0.025em;
  margin: 10px 0 14px;
  text-wrap: balance;
}

.tp-authors {
  font-size: 16px;
  line-height: 1.75;
  letter-spacing: normal;
}

.tp-venue {
  font-size: 16px;
  line-height: 1.5;
}

.tp-info .tp-note {
  font-size: 13px;
  margin-top: 5px;
}

.tp-wordmark {
  font-size: 5.3cqw;
}

.tp-wordmark span {
  font-size: 1.65cqw;
}
}
  /* TorquePods 封面标题统一对齐 */

  .tp-wordmark {
    display: flex;
    flex-direction: column;
    align-items: flex-start;

    text-align: left;

    letter-spacing: -0.045em;
    line-height: 1.05;
  }

  .tp-wordmark span {
    display: block;

    margin: 0;
    margin-top: 0.85cqw;
    padding: 0;

    letter-spacing: -0.015em;
    line-height: 1.25;
  }

    /* TorquePods 封面文字微调 */

    @media (min-width: 841px) {

.tp-wordmark {
  left: 3%;
  bottom: 6.5%;

  font-size: 5.6cqw;
  font-weight: 600;

  letter-spacing: -0.045em;
  line-height: 1.05;
}

.tp-wordmark span {
  font-size: 1.85cqw;
  font-weight: 500;

  margin-top: 0.85cqw;

  letter-spacing: -0.015em;
  line-height: 1.25;
}
}

/* TorquePods Liquid Glass enhancement */

.tp-feature .tp-info :global(a[href*="drive.google.com"]) {
  position: relative;
  isolation: isolate;
  overflow: hidden;

  border: 1px solid rgba(255, 255, 255, 0.65);
  border-radius: 999px;

  backdrop-filter: blur(20px) saturate(175%);
  -webkit-backdrop-filter: blur(20px) saturate(175%);

  box-shadow:
    inset 0 1.5px 2px rgba(255, 255, 255, 0.95),
    inset 1px 0 2px rgba(255, 255, 255, 0.45),
    inset -1px 0 2px rgba(255, 255, 255, 0.35),
    inset 0 -2px 3px rgba(60, 60, 67, 0.09),
    0 2px 4px rgba(0, 0, 0, 0.04),
    0 5px 16px rgba(0, 0, 0, 0.065);

  transition:
    transform 0.4s cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 0.35s ease,
    filter 0.35s ease;
}

/* 表面玻璃反光 */

.tp-feature .tp-info :global(a[href*="drive.google.com"])::before {
  content: "";
  position: absolute;
  inset: 0;

  border-radius: inherit;
  pointer-events: none;

  background: linear-gradient(
    165deg,
    rgba(255, 255, 255, 0.38) 0%,
    rgba(255, 255, 255, 0.12) 25%,
    transparent 48%,
    transparent 75%,
    rgba(255, 255, 255, 0.16) 100%
  );
}

/* 内侧折射边缘 */

.tp-feature .tp-info :global(a[href*="drive.google.com"])::after {
  content: "";
  position: absolute;
  inset: 1.5px;

  border-radius: inherit;
  pointer-events: none;

  border-top: 1px solid rgba(255, 255, 255, 0.75);
  border-bottom: 1px solid rgba(255, 255, 255, 0.45);
}

/* 鼠标悬停 */

.tp-feature .tp-info :global(a[href*="drive.google.com"]:hover) {
  transform: translateY(-2px) scale(1.035);

  box-shadow:
    inset 0 2px 3px rgba(255, 255, 255, 1),
    inset 0 -2px 4px rgba(0, 0, 0, 0.08),
    0 6px 20px rgba(0, 0, 0, 0.10);
}

/* 点击反馈 */

.tp-feature .tp-info :global(a[href*="drive.google.com"]:active) {
  transform: scale(0.96);
}

/* Conference emphasis */

.tp-info .tp-conference {
  font-size: 1.1em;
  font-weight: 650;
  letter-spacing: -0.025em;
  color: #1d1d1f;
}
</style>