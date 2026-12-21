<script lang="ts">
    import { onMount } from "svelte";
  
    let canvas: HTMLCanvasElement;
  
    function smooth(x: number) {
      const t = Math.max(0, Math.min(1, x));
      return t * t * (3 - 2 * t);
    }
  
    // 水滴运动和形变
    function pose(from: number, to: number, t: number) {
      // 中段稍微减速
      const direction = Math.sign(to - from) || 1;
const span = Math.abs(to - from);

const p = t;
      const center = from + (to - from) * p;
  
      const speed = 4 * p * (1 - p);
      const flex = speed ** 0.72 * Math.min(1, span / 260);
  
      // 静止时直径 62px
      const bead = 10.8;
      const tail = 31 + 18 * flex;
      const tip = 31 - 3 * flex;
      const width = 31 - 9.3 * flex;
  
      // 液体融合距离
      const blend = 22;
  
      const weight =
        (1 + 0.48 * flex) * width / tail;
  
      const split =
        tail + bead + blend / (1 + weight);
  
      const gap =
        Math.min(85, span * 0.22) * speed ** 1.05;
  
      const delta = gap - split + 1.15;
  
      const lag =
        gap -
        0.89 *
        delta *
        Math.exp(-delta * delta / 118) *
        smooth(gap / 40);
  
      const behind = center - direction * lag;
  
      return {
        blend,
        center,
        direction,
        width,
        tail,
        tip,
        bead,
        behind,
        flex
      };
    }
  
    // 主水滴与尾珠的连续融合轮廓
    function contour(
      c: CanvasRenderingContext2D,
      s: ReturnType<typeof pose>
    ) {
      const {
        center,
        direction,
        width,
        tail,
        tip,
        bead,
        behind
      } = s;
  
      c.beginPath();
  
      // 静止时保持标准正圆
      if (center === behind) {
        c.arc(48, center, 31, 0, 2 * Math.PI);
        return;
      }
  
      const blend = s.blend;
      const edge: number[] = [];
  
      function close() {
        for (
          let j = edge.length - 2;
          j >= 0;
          j -= 2
        ) {
          c.lineTo(48 - edge[j], edge[j + 1]);
        }
  
        c.closePath();
        edge.length = 0;
      }
  
      const start =
        Math.floor(
          Math.min(center - tail, behind - bead)
        ) - 14;
  
      const end =
        Math.ceil(
          Math.max(center + tail, behind + bead)
        ) + 14;
  
      for (let y = start; y <= end; y += 0.35) {
        const v = (y - center) * direction;
  
        const q =
          (v * width / (v < 0 ? tail : tip)) ** 2;
  
        const u = (y - behind) ** 2;
  
        const field = (xx: number) => {
          const a =
            (Math.sqrt(xx + q) - width) *
            (v < 0 ? 1 + 0.48 * s.flex : 1);
  
          const b = Math.sqrt(xx + u) - bead;
  
          const h = Math.max(
            0,
            blend - Math.abs(a - b)
          );
  
          return (
            Math.min(a, b) -
            h * h / (4 * blend)
          );
        };
  
        if (field(0) >= 0) {
          if (edge.length) close();
          continue;
        }
  
        let lo = 0;
        let hi = 36;
  
        for (let i = 0; i < 11; i++) {
          const x = (lo + hi) / 2;
  
          if (field(x * x) < 0) {
            lo = x;
          } else {
            hi = x;
          }
        }
  
        if (edge.length) {
          c.lineTo(48 + lo, y);
        } else {
          c.moveTo(48 + lo, y);
        }
  
        edge.push(lo, y);
      }
  
      if (edge.length) close();
    }
  
    // 年份切换动画
    function motion() {
    return (
      stops: number[],
      focus: number,
      _time: number,
      reduced: boolean
    ) => {
      let i = 0;

      while (
        i < stops.length - 2 &&
        focus > stops[i + 1]
      ) {
        i++;
      }

      const from = stops[i];
      const to = stops[i + 1] ?? from;

      const distance = to - from;

      let progress =
        distance > 0
          ? (focus - from) / distance
          : 0;

      progress = Math.max(
        0,
        Math.min(1, progress)
      );

      // 减少动态效果的用户
      if (reduced) {
        progress = progress < 0.5 ? 0 : 1;
      }

      return {
        ...pose(from, to, progress),
        moving: false
      };
    };
  }
  
    // 绘制时间轴与玻璃材质
    function paint(
      c: CanvasRenderingContext2D,
      ys: number[],
      years: string[],
      shape: ReturnType<typeof pose>
    ) {
      const {
        center,
        direction,
        flex
      } = shape;
  
      c.clearRect(
        0,
        0,
        96,
        ys[ys.length - 1] + 48
      );
  
      // 时间轴连接杆
      c.fillStyle = "#dedee1";
  
      for (let i = 1; i < ys.length; i++) {
        const start =
          ys[i - 1] + (years[i - 1] ? 17 : 0);
  
        const end =
          ys[i] - (years[i] ? 17 : 0);
  
        c.fillRect(
          47.5,
          start,
          1,
          end - start
        );
      }
  
      c.save();
  
      contour(c, shape);
  
      const dpr = c.getTransform().a;
      const shine = 10 * direction * flex;
  
      // Liquid Glass 主体渐变
      const glass = c.createLinearGradient(
        18,
        center - 27 + shine,
        84,
        center + 15 + shine
      );
  
      glass.addColorStop(0, "#eceff4ef");
      glass.addColorStop(0.19, "#fffffff2");
      glass.addColorStop(0.54, "#f4f5f7de");
      glass.addColorStop(0.86, "#e4e7eceb");
      glass.addColorStop(1, "#ffffffef");
  
      c.fillStyle = glass;
  
      // 动态阴影
      c.shadowColor = "rgba(21,31,49,.15)";
      c.shadowBlur = (10 + 3 * flex) * dpr;
      c.shadowOffsetY = (3 + flex) * dpr;
  
      c.fill();
  
      c.shadowColor = "transparent";
  
      // 玻璃边缘
      c.strokeStyle = "rgba(126,139,155,.38)";
      c.lineWidth = 1.1;
      c.stroke();
  
      c.clip();
  
      // 动态高光
      const rim = c.createLinearGradient(
        19,
        center + shine,
        79,
        center - shine
      );
  
      rim.addColorStop(0, "#fff");
      rim.addColorStop(0.25, "#ffffffdf");
      rim.addColorStop(0.61, "#ffffff5c");
      rim.addColorStop(0.91, "#afbcca63");
      rim.addColorStop(1, "#fff");
  
      c.strokeStyle = rim;
      c.lineWidth = 3.5;
      c.stroke();
  
      c.lineWidth = 1.3;
      c.strokeStyle = "#ffffffdd";
      c.stroke();
  
      c.restore();
  
      // 年份文字
      c.textAlign = "center";
      c.textBaseline = "middle";
  
      const fontSize = Math.max(
      15,
      960 / canvas.getBoundingClientRect().width
    );

    c.font = `600 ${fontSize}px -apple-system, system-ui, Inter, sans-serif`;
  
      ys.forEach((v, i) => {
        if (!years[i]) {
          c.fillStyle = "#bcbcc0";
          c.beginPath();
          c.arc(48, v, 3.5, 0, 2 * Math.PI);
          c.fill();
          return;
        }
  
        const tone = Math.round(
          29 +
          95 * smooth(Math.abs(center - v) / 45)
        );
  
        c.fillStyle =
          `rgb(${tone},${tone},${tone + 3})`;
  
        c.fillText(years[i], 48, v + 1);
      });
    }
  
    onMount(() => {
      const section =
        canvas.closest<HTMLElement>("#publications") ??
        document.getElementById("publications");
  
      const ctx = canvas.getContext("2d");
  
      if (!section || !ctx) return;
  
      // TorquePods 视频封面
      const hero =
        section.querySelector<HTMLElement>(
          ".tp-feature .tp-player"
        ) ??
        section.querySelector<HTMLElement>(
          ".tp-feature"
        );
  
      if (!hero) return;
  
      const papers = Array.from(
        section.querySelectorAll<HTMLElement>(
          ".publication"
        )
      );
  
      // 按封面中心计算年份位置
      const covers = [
        hero,
        ...papers.map(
          el =>
            el.querySelector<HTMLElement>(".cover") ??
            el
        )
      ];
  
      const years = [
        "2027",
        ...papers.map(
          (el, j) =>
            el.dataset.year ??
            (j === 0 ? "2026" : "")
        )
      ];
  
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      );
  
      let ys: number[] = [];
      let stops: number[] = [];
  
      let frame = 0;
      let advance = motion();
  
      function draw(time: number) {
        frame = 0;
  
        if (!ys.length) return;
  
        const box = canvas.getBoundingClientRect();

const focus =
  (innerHeight / 2 - box.top) * 96 / box.width;
  
        const shape = advance(
          stops,
          focus,
          time,
          reduced.matches
        );
  
        paint(ctx!, ys, years, shape);
  
        if (shape.moving) {
          frame = requestAnimationFrame(draw);
        }
      }
  
      function scroll() {
        if (!frame && ys.length) {
          frame = requestAnimationFrame(draw);
        }
      }
  
      function measure() {
        if (!section || !ctx) return;
  
        cancelAnimationFrame(frame);
        frame = 0;
  
        const bounds = (
        canvas.offsetParent ?? section
      ).getBoundingClientRect();

      const rects = covers.map(
        el => el.getBoundingClientRect()
      );

      const width = canvas.getBoundingClientRect().width;

      if (!width) return;

      // 时间轴自适应缩放比例

      const scale = width / 96;

      // 获取每个项目封面的垂直中心

      const mid = rects.map(
        r => r.top + r.height / 2
      );

      const top = mid[0] - 48 * scale;

      ys = mid.map(
        y => (y - top) / scale
      );

      const height =
        (ys[ys.length - 1] + 48) * scale;

      // 防止时间轴超出屏幕左侧

      const left = Math.max(
        0,
        rects[0].left - bounds.left - 124
      );

      // 保持 Retina 屏幕显示清晰

      const dpr = Math.min(
        window.devicePixelRatio || 1,
        3
      );

      canvas.style.top =
        (top - bounds.top) + 'px';

      canvas.style.left =
        left + 'px';

      canvas.style.height =
        height + 'px';

      canvas.width =
        Math.round(width * dpr);

      canvas.height =
        Math.round(height * dpr);

      ctx.setTransform(
        canvas.width / 96,
        0,
        0,
        canvas.height * scale / height,
        0,
        0
      );
  
        stops = ys.filter(
          (_, i) => years[i]
        );
  
        advance = motion();
  
        scroll();
      }
  
      const observer = new ResizeObserver(measure);
  
      [section, ...covers].forEach(el => {
        observer.observe(el);
      });
  
      window.addEventListener(
        "scroll",
        scroll,
        { passive: true }
      );
  
      window.addEventListener(
        "resize",
        measure
      );
  
      reduced.addEventListener(
        "change",
        measure
      );
  
      measure();
  
      return () => {
        observer.disconnect();
  
        cancelAnimationFrame(frame);
  
        window.removeEventListener(
          "scroll",
          scroll
        );
  
        window.removeEventListener(
          "resize",
          measure
        );
  
        reduced.removeEventListener(
          "change",
          measure
        );
      };
    });
  </script>
  
  <canvas
    bind:this={canvas}
    aria-hidden="true"
  ></canvas>
  
  <style>
    canvas {
      position: absolute;
      display: block;
  
      width: var(--timeline-width, 96px);
      max-width: none;
  
      pointer-events: none;
      user-select: none;
  
      z-index: 3;
    }
  </style>