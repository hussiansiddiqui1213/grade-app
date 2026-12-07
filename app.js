const STORAGE_KEY = "grade-calculator-data";
const THEME_KEY = "grade-calculator-theme";

const categoryList = document.querySelector("#categoryList");
const categoryTemplate = document.querySelector("#categoryTemplate");
const weightedResult = document.querySelector("#weightedResult");
const totalWeight = document.querySelector("#totalWeight");
const finalResult = document.querySelector("#finalResult");

function parseNumber(input) {
  if (input.value.trim() === "") return null;
  const value = Number(input.value);
  return Number.isFinite(value) ? value : null;
}

function addCategory(category = {}) {
  const fragment = categoryTemplate.content.cloneNode(true);
  const row = fragment.querySelector(".category-row");
  row.querySelector(".category-name").value = category.name ?? "";
  row.querySelector(".category-grade").value = category.grade ?? "";
  row.querySelector(".category-weight").value = category.weight ?? "";

  row.querySelector(".remove-button").addEventListener("click", () => {
    row.remove();
    calculateWeightedGrade();
    saveData();
  });

  row.querySelectorAll("input").forEach((input) => {
    input.addEventListener("input", () => {
      calculateWeightedGrade();
      saveData();
    });
  });

  categoryList.appendChild(fragment);
}

function calculateWeightedGrade() {
  let earnedWeight = 0;
  let weightSum = 0;
  const rows = [...categoryList.querySelectorAll(".category-row")];

  rows.forEach((row) => {
    const grade = parseNumber(row.querySelector(".category-grade"));
    const weight = parseNumber(row.querySelector(".category-weight"));

    if (grade !== null && weight !== null && grade >= 0 && grade <= 100 && weight >= 0) {
      earnedWeight += grade * weight;
      weightSum += weight;
    }
  });

  totalWeight.textContent = `${formatNumber(weightSum)}%`;

  if (weightSum === 0) {
    weightedResult.textContent = "—";
    return null;
  }

  const result = earnedWeight / weightSum;
  weightedResult.textContent = `${formatNumber(result)}%`;
  return result;
}

function calculateRequiredFinal() {
  const currentGrade = parseNumber(document.querySelector("#currentGrade"));
  const finalWeight = parseNumber(document.querySelector("#finalWeight"));
  const targetGrade = parseNumber(document.querySelector("#targetGrade"));

  if (currentGrade === null || finalWeight === null || targetGrade === null) {
    finalResult.innerHTML = "<span>Enter your grades to calculate</span>";
    return;
  }

  if (currentGrade < 0 || currentGrade > 100 || targetGrade < 0 || targetGrade > 100 || finalWeight <= 0 || finalWeight > 100) {
    finalResult.innerHTML = "<span>Please enter values within 0–100%</span>";
    return;
  }

  const currentWeight = 1 - finalWeight / 100;
  const required = (targetGrade - currentGrade * currentWeight) / (finalWeight / 100);
  const formatted = formatNumber(required);

  if (required > 100) {
    finalResult.innerHTML = `You would need <strong>${formatted}%</strong> on the final. This target may not be achievable.`;
  } else if (required < 0) {
    finalResult.innerHTML = "You have already secured your target grade.";
  } else {
    finalResult.innerHTML = `You need <strong>${formatted}%</strong> on the final to achieve ${formatNumber(targetGrade)}%.`;
  }
}

function formatNumber(value) {
  return Number(value.toFixed(2)).toString();
}

function getCategoryData() {
  return [...categoryList.querySelectorAll(".category-row")].map((row) => ({
    name: row.querySelector(".category-name").value,
    grade: row.querySelector(".category-grade").value,
    weight: row.querySelector(".category-weight").value
  }));
}

function saveData() {
  const data = {
    categories: getCategoryData(),
    currentGrade: document.querySelector("#currentGrade").value,
    finalWeight: document.querySelector("#finalWeight").value,
    targetGrade: document.querySelector("#targetGrade").value
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function loadData() {
  let data = null;
  try {
    data = JSON.parse(localStorage.getItem(STORAGE_KEY));
  } catch {
    data = null;
  }

  if (!data) {
    addCategory({ name: "Exams", grade: "", weight: "" });
    addCategory({ name: "Assignments", grade: "", weight: "" });
    return;
  }

  if (Array.isArray(data.categories) && data.categories.length) {
    data.categories.forEach(addCategory);
  } else {
    addCategory();
  }

  document.querySelector("#currentGrade").value = data.currentGrade ?? "";
  document.querySelector("#finalWeight").value = data.finalWeight ?? "";
  document.querySelector("#targetGrade").value = data.targetGrade ?? "";
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const isDark = theme === "dark";
  const button = document.querySelector("#themeToggle");
  button.innerHTML = isDark ? "<span aria-hidden=\"true\">☀</span>" : "<span aria-hidden=\"true\">☾</span>";
  button.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
  localStorage.setItem(THEME_KEY, theme);
}

document.querySelector("#addCategory").addEventListener("click", () => {
  addCategory();
  saveData();
});

document.querySelector("#calculate").addEventListener("click", () => {
  calculateWeightedGrade();
  calculateRequiredFinal();
  saveData();
});

document.querySelector("#clearData").addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEY);
  categoryList.replaceChildren();
  addCategory({ name: "Exams", grade: "", weight: "" });
  addCategory({ name: "Assignments", grade: "", weight: "" });
  document.querySelector("#currentGrade").value = "";
  document.querySelector("#finalWeight").value = "";
  document.querySelector("#targetGrade").value = "";
  weightedResult.textContent = "—";
  totalWeight.textContent = "0%";
  finalResult.innerHTML = "<span>Enter your grades to calculate</span>";
});

document.querySelector("#themeToggle").addEventListener("click", () => {
  const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(nextTheme);
});

["currentGrade", "finalWeight", "targetGrade"].forEach((id) => {
  document.querySelector(`#${id}`).addEventListener("input", () => {
    calculateRequiredFinal();
    saveData();
  });
});

const savedTheme = localStorage.getItem(THEME_KEY);
const preferredTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
applyTheme(savedTheme || preferredTheme);
loadData();
calculateWeightedGrade();
