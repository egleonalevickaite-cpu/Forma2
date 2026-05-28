const form = document.getElementById("multiStepForm");
const steps = Array.from(document.querySelectorAll(".step"));
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const submitBtn = document.getElementById("submitBtn");
const errorMessage = document.getElementById("errorMessage");
const stepText = document.getElementById("stepText");
const progressPercent = document.getElementById("progressPercent");
const progressFill = document.getElementById("progressFill");
const summaryList = document.getElementById("summaryList");
const successMessage = document.getElementById("successMessage");
const N8N_WEBHOOK_URL = "https://egle666.app.n8n.cloud/webhook/9f268f3c-4002-42cc-9c89-560bee4c827c";

let currentStep = 0;

function showStep(index) {
  steps.forEach((step, stepIndex) => {
    step.classList.toggle("active", stepIndex === index);
  });

  const progress = Math.round(((index + 1) / steps.length) * 100);

  stepText.textContent = `${index + 1} žingsnis iš ${steps.length}`;
  progressPercent.textContent = `${progress}%`;
  progressFill.style.width = `${progress}%`;

  prevBtn.style.visibility = index === 0 ? "hidden" : "visible";
  nextBtn.style.display = index === steps.length - 1 ? "none" : "inline-block";
  submitBtn.style.display = index === steps.length - 1 ? "inline-block" : "none";

  errorMessage.classList.remove("show");

  if (index === steps.length - 1) {
    updateSummary();
  }
}

function getCurrentStepRadio() {
  const activeStep = steps[currentStep];
  return activeStep.querySelector("input[type='radio']:checked");
}

function validateStep() {
  const selectedOption = getCurrentStepRadio();

  if (!selectedOption) {
    errorMessage.classList.add("show");
    return false;
  }

  errorMessage.classList.remove("show");
  return true;
}

function updateSummary() {
  const formData = new FormData(form);

  const labels = {
    service: "Paslauga",
    goal: "Tikslas",
    size: "Projekto dydis",
    start: "Pradžia"
  };

  summaryList.innerHTML = "";

  for (const [key, value] of formData.entries()) {
    const item = document.createElement("li");
    item.innerHTML = `<strong>${labels[key]}:</strong> ${value}`;
    summaryList.appendChild(item);
  }
}

nextBtn.addEventListener("click", () => {
  if (!validateStep()) return;

  if (currentStep < steps.length - 1) {
    currentStep++;
    showStep(currentStep);
  }
});

prevBtn.addEventListener("click", () => {
  if (currentStep > 0) {
    currentStep--;
    showStep(currentStep);
  }
});

form.addEventListener("change", () => {
  errorMessage.classList.remove("show");

  if (currentStep === steps.length - 1) {
    updateSummary();
  }
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!validateStep()) return;

  const formData = Object.fromEntries(new FormData(form).entries());
  submitBtn.disabled = true;
  submitBtn.textContent = "Siunčiama...";
  errorMessage.classList.remove("show");

  try {
    const response = await fetch(N8N_WEBHOOK_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(formData)
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    form.style.display = "none";
    document.querySelector(".progress-wrapper").style.display = "none";
    successMessage.classList.add("show");
  } catch (error) {
    errorMessage.textContent = "Nepavyko išsiųsti formos. Patikrink webhook URL ir bandyk dar kartą.";
    errorMessage.classList.add("show");
    submitBtn.disabled = false;
    submitBtn.textContent = "Siųsti";
  }
});

showStep(currentStep);