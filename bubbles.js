class Bubble {
  constructor(x, y, radius, scene, action, duration) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.scene = scene;
    this.action = action;
    this.duration = duration;
    this.dx = (Math.random() - 0.5) * 2;
    this.dy = (Math.random() - 0.5) * 2;
    this.merging = false;
    this.mergePairs = [];
  }

  getColor() {
    const colors = {
      1: "#ff6b6b", // Red
      2: "#4ecdc4", // Green
      3: "#45b7d1", // Blue
      4: "#f7d794", // Yellow
    };
    return colors[this.scene] || "#999999";
  }

  draw(ctx) {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = this.getColor();

    // Create gradient based on action
    const gradient = ctx.createRadialGradient(
      this.x,
      this.y,
      0,
      this.x,
      this.y,
      this.radius
    );
    gradient.addColorStop(0, this.getColor());
    gradient.addColorStop(1, this.getActionColor());

    ctx.fillStyle = gradient;
    ctx.fill();
    ctx.closePath();

    // Draw action text
    ctx.fillStyle = "#000";
    ctx.font = `${this.radius * 0.3}px Arial`;
    ctx.textAlign = "center";
    ctx.fillText(this.action, this.x, this.y);
  }

  getActionColor() {
    // Generate a color based on the action string
    let hash = 0;
    for (let i = 0; i < this.action.length; i++) {
      hash = this.action.charCodeAt(i) + ((hash << 5) - hash);
    }
    const c = (hash & 0x00ffffff).toString(16).toUpperCase();
    return "#" + "00000".substring(0, 6 - c.length) + c;
  }

  update(canvas) {
    // Bounce off walls
    if (this.x + this.radius > canvas.width || this.x - this.radius < 0) {
      this.dx = -this.dx;
    }
    if (this.y + this.radius > canvas.height || this.y - this.radius < 0) {
      this.dy = -this.dy;
    }

    this.x += this.dx;
    this.y += this.dy;
  }

  intersects(other) {
    const dx = this.x - other.x;
    const dy = this.y - other.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    return distance < this.radius + other.radius;
  }
}

let bubbles = [];
let canvas;
let ctx;

function initCanvas() {
  canvas = document.getElementById("bubbleCanvas");
  ctx = canvas.getContext("2d");
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);
}

function resizeCanvas() {
  canvas.width = canvas.parentElement.clientWidth;
  canvas.height = canvas.parentElement.clientHeight;
}

function addRow(button) {
  const table = document.getElementById("dataTable");
  const newRow = table.insertRow(-1);

  newRow.innerHTML = `
        <td><input type="number" min="1" max="4" class="scene-input"></td>
        <td><input type="number" min="1" class="duration-input"></td>
        <td><input type="text" class="action-input"></td>
        <td><button onclick="addRow(this)">+</button></td>
    `;
}

function visualizeData() {
  bubbles = [];
  const table = document.getElementById("dataTable");
  const rows = table.getElementsByTagName("tr");

  for (let i = 1; i < rows.length; i++) {
    const scene = parseInt(rows[i].querySelector(".scene-input").value);
    const duration = parseInt(rows[i].querySelector(".duration-input").value);
    const action = rows[i].querySelector(".action-input").value;

    if (scene && duration && action) {
      const radius = Math.sqrt(duration) * 5;
      const x = Math.random() * (canvas.width - 2 * radius) + radius;
      const y = Math.random() * (canvas.height - 2 * radius) + radius;

      bubbles.push(new Bubble(x, y, radius, scene, action, duration));
    }
  }

  animate();
}

function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Update and draw bubbles
  for (let i = 0; i < bubbles.length; i++) {
    bubbles[i].update(canvas);
    bubbles[i].draw(ctx);

    // Check for collisions
    for (let j = i + 1; j < bubbles.length; j++) {
      if (
        bubbles[i].intersects(bubbles[j]) &&
        bubbles[i].action === bubbles[j].action &&
        bubbles[i].scene === bubbles[j].scene &&
        !bubbles[i].merging &&
        !bubbles[j].merging
      ) {
        // Merge bubbles
        const newRadius = Math.sqrt(
          Math.pow(bubbles[i].radius, 2) + Math.pow(bubbles[j].radius, 2)
        );
        const newDuration = bubbles[i].duration + bubbles[j].duration;

        bubbles.splice(j, 1);
        bubbles[i].radius = newRadius;
        bubbles[i].duration = newDuration;
        break;
      }
    }
  }

  requestAnimationFrame(animate);
}

// Initialize when the page loads
window.onload = initCanvas;
