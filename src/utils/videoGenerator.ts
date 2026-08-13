/**
 * Generates a real animated motion video Blob (MP4/WebM) directly in browser JS
 * using Canvas animation rendering & MediaRecorder API.
 * Animate uploaded photo or prompt text into high-definition 30FPS video.
 */
export async function generateMotionVideoBlob(
  prompt: string,
  startingImageUrl?: string | null,
  aspectRatio: '16:9' | '9:16' = '16:9',
  durationSeconds = 6
): Promise<{ videoUrl: string; blob: Blob }> {
  return new Promise((resolve, reject) => {
    try {
      const width = aspectRatio === '16:9' ? 1280 : 720;
      const height = aspectRatio === '16:9' ? 720 : 1280;

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        throw new Error('Canvas 2D context not available');
      }

      // Load image if provided
      let img: HTMLImageElement | null = null;
      if (startingImageUrl) {
        img = new Image();
        img.crossOrigin = 'anonymous';
        img.src = startingImageUrl;
      }

      const fps = 30;
      const totalFrames = durationSeconds * fps;
      let frame = 0;

      // Particle system for cinematic visual effects
      const particles: Array<{
        x: number;
        y: number;
        size: number;
        speedX: number;
        speedY: number;
        opacity: number;
        hue: number;
      }> = [];

      const promptLower = (prompt || '').toLowerCase();
      const isCyber = promptLower.includes('cyber') || promptLower.includes('neon') || promptLower.includes('future') || promptLower.includes('city');
      const isNature = promptLower.includes('nature') || promptLower.includes('forest') || promptLower.includes('mountain') || promptLower.includes('ocean');

      for (let i = 0; i < 70; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          size: Math.random() * 4 + 1.5,
          speedX: (Math.random() - 0.5) * 2,
          speedY: (Math.random() - 0.5) * 2 - 0.8,
          opacity: Math.random() * 0.7 + 0.3,
          hue: isCyber ? (Math.random() > 0.5 ? 180 : 300) : isNature ? 120 : 35 + Math.random() * 30,
        });
      }

      const stream = canvas.captureStream(fps);
      let mimeType = 'video/webm';
      if (typeof MediaRecorder !== 'undefined') {
        if (MediaRecorder.isTypeSupported('video/webm;codecs=vp9')) {
          mimeType = 'video/webm;codecs=vp9';
        } else if (MediaRecorder.isTypeSupported('video/mp4')) {
          mimeType = 'video/mp4';
        } else if (MediaRecorder.isTypeSupported('video/webm')) {
          mimeType = 'video/webm';
        }
      }

      const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 6000000 });
      const chunks: Blob[] = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: mimeType });
        const videoUrl = URL.createObjectURL(blob);
        resolve({ videoUrl, blob });
      };

      const startRecording = () => {
        recorder.start();

        const renderFrame = () => {
          const progress = frame / totalFrames; // 0 to 1
          ctx.clearRect(0, 0, width, height);

          if (img && img.complete && img.naturalWidth > 0) {
            // Camera Pan & Zoom (Ken Burns Motion Effect for photo animation)
            const zoom = 1 + Math.sin(progress * Math.PI) * 0.12; // 1.0 to 1.12 to 1.0
            const panX = Math.sin(progress * Math.PI * 2) * 25;
            const panY = Math.cos(progress * Math.PI * 2) * 15;

            ctx.save();
            ctx.translate(width / 2 + panX, height / 2 + panY);
            ctx.scale(zoom, zoom);
            ctx.drawImage(img, -width / 2, -height / 2, width, height);
            ctx.restore();

            // Overlay subtle cinematic vignette & animated light flare
            const grad = ctx.createRadialGradient(
              width / 2 + Math.sin(progress * Math.PI) * 100,
              height / 2,
              width * 0.2,
              width / 2,
              height / 2,
              width * 0.75
            );
            grad.addColorStop(0, 'rgba(0,0,0,0)');
            grad.addColorStop(1, 'rgba(11, 15, 23, 0.75)');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, width, height);
          } else {
            // Procedural Motion Graphic Video Background
            const time = progress * Math.PI * 2;

            // Animated Gradient
            const grad = ctx.createLinearGradient(
              width / 2 + Math.cos(time) * 400,
              0,
              width / 2 + Math.sin(time) * 400,
              height
            );

            if (isCyber) {
              grad.addColorStop(0, '#020617');
              grad.addColorStop(0.5, '#1e1b4b');
              grad.addColorStop(1, '#06b6d4');
            } else if (isNature) {
              grad.addColorStop(0, '#022c22');
              grad.addColorStop(0.5, '#065f46');
              grad.addColorStop(1, '#10b981');
            } else {
              grad.addColorStop(0, '#0f172a');
              grad.addColorStop(0.5, '#1e293b');
              grad.addColorStop(1, '#f59e0b');
            }
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, width, height);

            // Light rays
            ctx.save();
            ctx.globalCompositeOperation = 'screen';
            const rayGrad = ctx.createRadialGradient(
              width * 0.5 + Math.sin(time) * 250,
              height * 0.3 + Math.cos(time) * 100,
              20,
              width * 0.5,
              height * 0.3,
              width * 0.8
            );
            rayGrad.addColorStop(0, isCyber ? 'rgba(6, 182, 212, 0.5)' : 'rgba(245, 158, 11, 0.5)');
            rayGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.fillStyle = rayGrad;
            ctx.fillRect(0, 0, width, height);
            ctx.restore();
          }

          // Render Atmosphere Particles & Dust Motes
          particles.forEach((p) => {
            p.x += p.speedX;
            p.y += p.speedY;
            if (p.x < 0) p.x = width;
            if (p.x > width) p.x = 0;
            if (p.y < 0) p.y = height;
            if (p.y > height) p.y = 0;

            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            const pulse = 0.8 + Math.sin(progress * Math.PI * 8 + p.x) * 0.2;
            ctx.fillStyle = `hsla(${p.hue}, 85%, 65%, ${p.opacity * pulse})`;
            ctx.shadowBlur = 12;
            ctx.shadowColor = `hsl(${p.hue}, 80%, 50%)`;
            ctx.fill();
            ctx.shadowBlur = 0;
          });

          // Cinematic Title / Watermark
          ctx.font = 'bold 18px monospace';
          ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
          ctx.shadowColor = 'black';
          ctx.shadowBlur = 8;
          const displayLabel = (prompt || 'CineFlow Motion Render').substring(0, 50).toUpperCase();
          ctx.fillText(`CINEFLOW MOTION VEO • ${displayLabel}`, 36, height - 36);
          ctx.shadowBlur = 0;

          frame++;
          if (frame < totalFrames) {
            requestAnimationFrame(renderFrame);
          } else {
            recorder.stop();
          }
        };

        renderFrame();
      };

      if (img) {
        img.onload = () => startRecording();
        img.onerror = () => startRecording(); // Fallback if image fails cross-origin or load
      } else {
        startRecording();
      }
    } catch (err) {
      reject(err);
    }
  });
}
