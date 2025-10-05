class Bubble {
  constructor(x, y, radius, type) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.type = type;
    this.dx = (Math.random() - 0.5) * 2;
    this.dy = (Math.random() - 0.5) * 2;
  }

  draw(ctx) {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);

    // Set color based on type
    switch (this.type) {
      case "visual":
        ctx.fillStyle = "rgba(255, 0, 0, 0.7)"; // Red
        break;
      case "sound":
        ctx.fillStyle = "rgba(0, 0, 255, 0.7)"; // Blue
        break;
      case "smell":
        ctx.fillStyle = "rgba(0, 255, 0, 0.7)"; // Green
        break;
      case "tactile":
        ctx.fillStyle = "rgba(255, 255, 0, 0.7)"; // Yellow
        break;
    }

    ctx.fill();
    ctx.closePath();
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
}

// Initialize canvas
const canvas = document.getElementById("bubbleCanvas");
const ctx = canvas.getContext("2d");

// Set canvas size
function resizeCanvas() {
  canvas.width = canvas.offsetWidth;
  canvas.height = canvas.offsetHeight;
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

// Initialize bubbles array and input data array
let bubbles = [];
let inputData = [];

// Function to update input list display
function updateInputList() {
  const inputList = document.getElementById("inputList");
  inputList.innerHTML = "";

  inputData.forEach((item, index) => {
    const listItem = document.createElement("div");
    listItem.className = "list-item";
    listItem.innerHTML = `
        <span class="type">${item.type}</span>
        <span class="duration">${item.duration}s</span>
        <button class="remove-btn" data-index="${index}">×</button>
      `;
    inputList.appendChild(listItem);
  });

  // Add event listeners to remove buttons
  document.querySelectorAll(".remove-btn").forEach((button) => {
    button.addEventListener("click", function () {
      const index = parseInt(this.getAttribute("data-index"));
      inputData.splice(index, 1);
      bubbles.splice(index, 1);
      updateInputList();
    });
  });
}

// File input handling
document.getElementById("fileInput").addEventListener("change", function (e) {
  const file = e.target.files[0];
  const reader = new FileReader();

  reader.onload = function (e) {
    const data = new Uint8Array(e.target.result);
    const workbook = XLSX.read(data, { type: "array" });

    // Process the first sheet
    const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
    const jsonData = XLSX.utils.sheet_to_json(firstSheet);

    // Clear existing data
    inputData = [];
    bubbles = [];

    // Create bubbles based on data
    jsonData.forEach((row) => {
      const types = ["visual", "sound", "smell", "tactile"];
      const type = types[Math.floor(Math.random() * types.length)];
      const duration = 10; // Default duration for file input

      inputData.push({ type, duration });
      bubbles.push(
        new Bubble(
          Math.random() * canvas.width,
          Math.random() * canvas.height,
          duration * 2,
          type
        )
      );
    });

    updateInputList();
  };

  reader.readAsArrayBuffer(file);
});

// Manual input handling
document
  .getElementById("manualInputForm")
  .addEventListener("submit", function (e) {
    e.preventDefault();

    const type = document.getElementById("senseType").value;
    const duration = parseInt(document.getElementById("duration").value);

    // Add to input data array
    inputData.push({ type, duration });

    // Calculate radius based on duration (scale factor can be adjusted)
    const radius = Math.min(Math.max(duration * 2, 10), 50); // min 10, max 50

    // Add new bubble
    bubbles.push(
      new Bubble(
        Math.random() * canvas.width,
        Math.random() * canvas.height,
        radius,
        type
      )
    );

    // Update input list
    updateInputList();

    // Reset form
    e.target.reset();
  });

// Animation loop
function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  bubbles.forEach((bubble) => {
    bubble.update(canvas);
    bubble.draw(ctx);
  });

  // Check for collisions
  for (let i = 0; i < bubbles.length; i++) {
    for (let j = i + 1; j < bubbles.length; j++) {
      const dx = bubbles[i].x - bubbles[j].x;
      const dy = bubbles[i].y - bubbles[j].y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < bubbles[i].radius + bubbles[j].radius) {
        if (bubbles[i].type === bubbles[j].type) {
          // Merge bubbles of same type
          const newRadius = Math.sqrt(
            bubbles[i].radius * bubbles[i].radius +
              bubbles[j].radius * bubbles[j].radius
          );
          bubbles[i].radius = newRadius;
          bubbles.splice(j, 1);
          inputData.splice(j, 1);
          updateInputList();
        } else {
          // Bounce off each other
          const angle = Math.atan2(dy, dx);
          const sin = Math.sin(angle);
          const cos = Math.cos(angle);

          bubbles[i].dx = cos;
          bubbles[i].dy = sin;
          bubbles[j].dx = -cos;
          bubbles[j].dy = -sin;
        }
      }
    }
  }

  requestAnimationFrame(animate);
}

// Start animation
animate();
